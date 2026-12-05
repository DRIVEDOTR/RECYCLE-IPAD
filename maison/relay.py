"""Private LAN relay. Sources, credentials and snapshots live outside the checkout."""
import hashlib
import hmac
import ipaddress
import json
import mimetypes
import os
import re
import secrets
import ssl
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parent
STATE = Path.home() / "Library/Application Support/RECYCLE IPAD Maison"
PORT = 8764


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f"Version incompatible : {old[:70]}")
    return text.replace(old, new)


def dashboard():
    html = (PROJECT / "ipad.html").read_text()
    html = replace_once(html, '<html lang="fr">', '<html lang="fr" manifest="/maison.appcache">')
    html = html.replace('content="RECYCLE IPAD"><title>RECYCLE IPAD</title>', 'content="RECYCLE Maison"><title>RECYCLE Maison</title>')
    html = replace_once(html, "var urls=[{url:city.file", "var mirror='https://drivedotr.github.io/RECYCLE-IPAD/'+city.file;var urls=[{url:mirror")
    html = replace_once(html, "{url:city.file,remote:false}", "{url:mirror,remote:false}")
    html = replace_once(html, 'read();update();setInterval(update,1000);',
                        (HERE / 'client.js').read_text() + '\nread();maisonBoot();update();setInterval(update,1000);')
    begin = html.index('function photoStandNext(')
    end = html.index('function photoStartStand()', begin)
    slideshow = html[begin:end].replace('photoRows', 'rows').replace(
        "if(standMode!=='photos'", "var rows=maisonRows();if(standMode!=='photos'")
    html = html[:begin] + slideshow + html[end:]
    html = replace_once(html, 'function photoGet(row,done){',
                        'function photoGet(row,done){if(row.hash){maisonLocalPhoto(row,done);return;}')
    html = replace_once(html, "var listed=agendaIcsOnDay(val('agendaIcsEvents',[]),selected);",
                        "var listed=maisonEvents(selected).concat(agendaIcsOnDay(val('agendaIcsEvents',[]),selected));")
    html = replace_once(html, 'draw();msg(p,\'Si tu souhaites', 'maisonRefreshDay=draw;draw();msg(p,\'Si tu souhaites')
    html = html.replace('Événements iCloud exportés', 'Rendez-vous du jour')
    html = replace_once(html, "function photoModule(p){var b=box(p);",
                        """function photoModule(p){if(maisonCopy){var header=box(p);add(header,'h2','Album du Mac');msg(header,maisonSummary());btn(header,'Lancer le diaporama du Mac',function(){startStand('photos');});}var b=box(p);""")
    # Keep refresh on the stable cached URL so it also works while disconnected.
    html = html.replace("location.replace(path+'?v='+Date.now());", "location.reload();")
    html = replace_once(html, 'photoResetAll();data={};', 'maisonForget();photoResetAll();data={};')
    return html.encode()


def resources():
    page = dashboard()
    files = {'/ipad.html': page}
    for path in sorted((PROJECT / 'assets').rglob('*')):
        if path.suffix in ('.jpg', '.png'):
            files['/' + str(path.relative_to(PROJECT))] = path.read_bytes()
    if (PROJECT / 'icon.png').exists():
        files['/icon.png'] = (PROJECT / 'icon.png').read_bytes()
    else:
        page = files['/ipad.html'].replace(b'href="icon.png"', b'href="/assets/wallpapers/cozy-thumb-v09.jpg"')
        files['/ipad.html'] = page
    stamp = hashlib.sha256(b''.join(files.values())).hexdigest()
    paths = sorted(files)
    files['/maison.appcache'] = ('CACHE MANIFEST\n# ' + stamp + '\nCACHE:\n' + '\n'.join(paths) + '\nNETWORK:\n*\n').encode()
    sw = """var name='maison-STAMP', paths=PATHS;
self.addEventListener('install', e=>e.waitUntil(caches.open(name).then(c=>c.addAll(paths)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('maison-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(u.origin===location.origin&&paths.includes(u.pathname))e.respondWith(caches.open(name).then(c=>c.match(u.pathname)).then(r=>r||fetch(e.request)));});"""
    files['/maison-sw.js'] = sw.replace('STAMP', stamp).replace('PATHS', json.dumps(paths)).encode()
    return files


def private_write(path, data):
    tmp = path.with_suffix('.tmp')
    tmp.write_bytes(data)
    tmp.replace(path)


def publish_once(helper, config, images):
    output = subprocess.run([helper, config['album'], config['calendar'], str(images)],
                            check=True, stdout=subprocess.PIPE, timeout=3600).stdout
    snapshot = json.loads(output)
    snapshot['version'] = hashlib.sha256(output).hexdigest()
    private_write(images.parent / 'manifest.json', json.dumps(snapshot).encode())
    # Keep in-flight immutable images for another hour.
    used = {p['hash'] for p in snapshot['photos']}
    for path in images.iterdir():
        if re.fullmatch('[a-f0-9]{64}', path.name) and path.name not in used and path.stat().st_mtime < time.time()-3600:
            path.unlink()


def exporter(helper, config, images):
    while True:
        try:
            publish_once(helper, config, images)
            print("Copie prête sur le Mac.", flush=True)
        except (OSError, ValueError, subprocess.SubprocessError) as err:
            print("Mise à jour différée ; dernière copie conservée.", type(err).__name__, flush=True)
        time.sleep(120)


def handler(files, images, token):
    class PrivateDashboard(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):
            pass

        def do_GET(self):
            path = urlsplit(self.path).path
            if path == '/':
                self.send_response(302)
                self.send_header('Location', '/ipad.html')
                self.end_headers()
                return
            if path.startswith('/sync/'):
                supplied = self.headers.get('Authorization', '').encode()
                if not hmac.compare_digest(supplied, ('Bearer ' + token).encode()):
                    self.send_error(401)
                    return
                if path == '/sync/manifest':
                    source, mime = images.parent / 'manifest.json', 'application/json'
                elif re.fullmatch('/sync/photo/[a-f0-9]{64}', path):
                    source, mime = images / path.rsplit('/',1)[1], 'image/jpeg'
                else:
                    self.send_error(404)
                    return
                try:
                    body = source.read_bytes()
                except FileNotFoundError:
                    self.send_error(503)
                    return
            elif path in files:
                mime = 'text/cache-manifest' if path.endswith('.appcache') else mimetypes.guess_type(path)[0] or 'application/octet-stream'
                body = files[path]
            else:
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header('Content-Type', mime)
            self.send_header('Cache-Control', 'no-store' if path.startswith('/sync/') else 'no-cache')
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
    return PrivateDashboard


class LocalServer(ThreadingHTTPServer):
    def verify_request(self, request, address):
        ip = ipaddress.ip_address(address[0])
        return ip.is_loopback or any(ip in net for net in map(ipaddress.ip_network, ['10.0.0.0/8','192.168.0.0/16','172.16.0.0/12']))


def main():
    os.umask(0o077)
    STATE.mkdir(parents=True, exist_ok=True)
    config_path = STATE / 'choix.json'
    if not config_path.exists() or '--choisir' in sys.argv:
        album = input("Nom exact de l’album dans Photos du Mac : ").strip()
        calendar = input("Nom exact du calendrier dans Calendrier du Mac : ").strip()
        if not album or not calendar:
            sys.exit("Deux noms sont nécessaires.")
        private_write(config_path, json.dumps(dict(album=album,calendar=calendar)).encode())
    config = json.loads(config_path.read_text())
    images = STATE / 'images'
    images.mkdir(exist_ok=True)
    pairing = STATE / 'jumelage'
    if not pairing.exists():
        private_write(pairing, secrets.token_hex(12).encode())
    host = subprocess.check_output(['scutil','--get','LocalHostName'],text=True).strip().lower() + '.local'
    if not re.fullmatch(r'[a-z0-9-]+\.local',host):
        sys.exit("Nom local du Mac incompatible.")
    subprocess.run(['/bin/bash', str(HERE / 'prepare.sh'), str(STATE), host], check=True)
    server = LocalServer(('', PORT), handler(resources(), images, pairing.read_text()))
    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.minimum_version = ssl.TLSVersion.TLSv1_2
    tls.load_cert_chain(STATE / 'server.pem', STATE / 'server.key')
    server.socket = tls.wrap_socket(server.socket,server_side=True)
    print(f"Adresse à conserver sur l’iPad : https://{host}:{PORT}/ipad.html", flush=True)
    print("Code de jumelage privé :", pairing.read_text(), flush=True)
    print("Certificat public pour l’iPad :", STATE / 'Maison.cer', flush=True)
    helper = STATE / 'Lecteur Maison.app/Contents/MacOS/Lecteur'
    threading.Thread(target=exporter,args=(str(helper),config,images),daemon=True).start()
    server.serve_forever()


if __name__ == '__main__':
    main()
