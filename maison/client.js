/* Included only in the private edition served by the Mac. All I/O uses its own origin. */
var maisonDB, maisonCopy, maisonBusy = false, maisonSecret = '', maisonRefreshDay;
var maisonStatus, maisonOffline, maisonPair, maisonTimer, maisonEpoch = 0;
function maisonForget() {
    maisonEpoch++;
    maisonSecret = '';
    maisonCopy = null;
    try { localStorage.removeItem('maison-pair'); } catch (ignore) {}
    maisonPair.style.display = 'block';
    if (maisonDB) {
        var tx = maisonDB.transaction(['state','images'], 'readwrite');
        tx.objectStore('state').clear();
        tx.objectStore('images').clear();
        tx.oncomplete = function () { maisonStatus.textContent = maisonSummary(); };
        tx.onabort = function () { maisonStatus.textContent = 'Effacement incomplet'; };
    }
}
function maisonRead(store, key, done) {
    var request = maisonDB.transaction([store]).objectStore(store).get(key);
    request.onerror = function () { done(request.error); };
    request.onsuccess = function () { done(null, request.result); };
}
function maisonWrite(store, key, value, done) {
    var tx = maisonDB.transaction([store], 'readwrite');
    tx.onabort = function () { done(tx.error || Error('Écriture interrompue')); };
    tx.oncomplete = function () { done(null); };
    try { tx.objectStore(store).put(value, key); } catch (e) { tx.abort(); }
}
function maisonLocalPhoto(row, done) {
    maisonRead('images', row.hash, function (err, bytes) {
        if (err || !bytes) { done(err || Error('Image absente')); return; }
        done(null, {buffer: bytes});
    });
}
function maisonRows() { return maisonCopy ? maisonCopy.photos : photoRows; }
function maisonEvents(day) {
    var date = day.replace(/-/g, '');
    return (maisonCopy ? maisonCopy.events : []).filter(function (e) {
        var start = e.start.slice(0,8), end = e.end;
        return start === date || (start < date && end > date && end !== date + 'T000000');
    });
}
function maisonRequest(path, binary, done) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', path, true);
    xhr.setRequestHeader('Authorization', 'Bearer ' + maisonSecret);
    if (binary) xhr.responseType = 'arraybuffer';
    xhr.timeout = 30000;
    xhr.onerror = xhr.ontimeout = function () { done(Error('Mac injoignable')); };
    xhr.onload = function () {
        if (xhr.status !== 200) { done(Error(xhr.status === 401 ? 'Code de jumelage incorrect' : 'Mac indisponible')); return; }
        var result;
        try { result = binary ? xhr.response : JSON.parse(xhr.responseText); }
        catch (err) { done(err); return; }
        done(null, result);
    };
    xhr.send();
}
function maisonSummary() {
    if (!maisonCopy) return 'Première copie en attente';
    var photos = maisonCopy.photos.length, events = maisonCopy.events.length;
    return photos + (photos > 1 ? ' photos et ' : ' photo et ') + events +
        (events > 1 ? ' événements' : ' événement') + ' en mémoire · copie du ' + new Date(maisonCopy.copied).toLocaleString();
}
function maisonSync() {
    if (maisonBusy || !maisonDB || !maisonSecret || D.hidden) return;
    maisonBusy = true;
    var epoch = maisonEpoch;
    function finish(err) {
        maisonBusy = false;
        var problem = err && (err.name === 'QuotaExceededError' ? 'Stockage Safari plein' : err.message || 'Écriture interrompue');
        maisonStatus.textContent = (problem ? problem + ' · ' : '') + maisonSummary();
        if (problem === 'Code de jumelage incorrect') maisonPair.style.display = 'block';
    }
    maisonRequest('/sync/manifest', false, function (err, manifest) {
        if (epoch !== maisonEpoch || err) { finish(err); return; }
        if (!manifest || !/^[0-9a-f]{64}$/.test(manifest.version) || !Array.isArray(manifest.photos) ||
            manifest.photos.length > 1000 || !Array.isArray(manifest.events) || manifest.photos.some(function (p) {
                return !p || !/^[0-9a-f]{64}$/.test(p.hash) || !(p.bytes > 0 && p.bytes <= 20971520);
            }) || manifest.events.some(function (e) { return !e || typeof e.title !== 'string' || typeof e.start !== 'string' || typeof e.end !== 'string'; })) {
            finish(Error('Copie du Mac illisible')); return;
        }
        try { localStorage.setItem('maison-pair', maisonSecret); } catch (ignore) {}
        maisonPair.style.display = 'none';
        if (maisonCopy && maisonCopy.version === manifest.version) { finish(); return; }
        var i = 0, baseVersion;
        function commit() {
            // Validate every referenced image in the same transaction that publishes both lists.
            // Another tab may have cleaned an unreferenced staged image.
            var tx = maisonDB.transaction(['images','state'], 'readwrite'), images = tx.objectStore('images');
            var keep = {}, pending = manifest.photos.length + 1, missing = false;
            manifest.copied = Date.now();
            var current = tx.objectStore('state').get('active');
            current.onsuccess = function () {
                if ((current.result && current.result.version) !== baseVersion) missing = true;
                if (!--pending) publish();
            };
            function publish() {
                if (missing) { tx.abort(); return; }
                tx.objectStore('state').put(manifest, 'active');
                var cursor = images.openKeyCursor ? images.openKeyCursor() : images.openCursor();
                cursor.onsuccess = function () {
                    var item = cursor.result;
                    if (item) { if (!keep[item.key]) images.delete(item.key); item.continue(); }
                };
            }
            manifest.photos.forEach(function (p) {
                keep[p.hash] = true;
                var count = images.count(p.hash);
                count.onsuccess = function () { if (!count.result) missing = true; if (!--pending) publish(); };
            });
            tx.onabort = function () { finish(tx.error || Error('Copie à reprendre')); };
            tx.oncomplete = function () {
                maisonCopy = manifest;
                if (active === 'agenda' && maisonRefreshDay) maisonRefreshDay();
                if (standMode === 'photos' && !photoTimer) photoStartStand();
                finish();
            };
        }
        function next() {
            if (epoch !== maisonEpoch) { finish(); return; }
            if (i === manifest.photos.length) { commit(); return; }
            var pic = manifest.photos[i++];
            maisonStatus.textContent = 'Copie du Mac · ' + i + ' / ' + manifest.photos.length;
            var count = maisonDB.transaction(['images']).objectStore('images').count(pic.hash);
            count.onerror = function () { finish(count.error); };
            count.onsuccess = function () {
                if (count.result) { next(); return; }
                maisonRequest('/sync/photo/' + pic.hash, true, function (err, bytes) {
                    if (epoch !== maisonEpoch) { finish(); return; }
                    if (err || !bytes || bytes.byteLength !== pic.bytes) { finish(err || Error('Transfert incomplet')); return; }
                    maisonWrite('images', pic.hash, bytes, function (err) { if (err) finish(err); else next(); });
                });
            };
        }
        var clean = maisonDB.transaction(['images','state'], 'readwrite');
        var activeRecord = clean.objectStore('state').get('active');
        activeRecord.onsuccess = function () {
            var protect = {};
            var previous = activeRecord.result;
            baseVersion = previous && previous.version;
            maisonCopy = previous;
            manifest.photos.concat(previous ? previous.photos : []).forEach(function (p) { protect[p.hash] = true; });
            var obj = clean.objectStore('images');
            var cursor = obj.openKeyCursor ? obj.openKeyCursor() : obj.openCursor();
            cursor.onsuccess = function () {
                var item = cursor.result;
                if (item) { if (!protect[item.key]) obj.delete(item.key); item.continue(); }
            };
        };
        clean.oncomplete = next;
        clean.onabort = function () { finish(clean.error || Error('Stockage indisponible')); };
    });
}
function maisonBoot() {
    var panel = box($('home'));
    add(panel, 'h2', 'Copie du Mac');
    maisonStatus = report(panel, 'Lecture de la copie locale…');
    maisonOffline = msg(panel, 'Préparation du démarrage hors ligne…');
    var appCache = window.applicationCache;
    if (appCache && !navigator.serviceWorker) {
        function cacheStatus() {
            if (appCache.status === 1 || appCache.status === 4) maisonOffline.textContent = 'Tableau de bord disponible hors ligne';
        }
        appCache.addEventListener('cached', cacheStatus);
        appCache.addEventListener('noupdate', cacheStatus);
        appCache.addEventListener('updateready', cacheStatus);
        appCache.addEventListener('error', function () {
            if (appCache.status === 1) cacheStatus();
            else maisonOffline.textContent = 'Démarrage hors ligne à vérifier avant de déconnecter le Mac';
        });
        cacheStatus();
    } else if (navigator.serviceWorker) {
        navigator.serviceWorker.register('/maison-sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function () {
            maisonOffline.textContent = 'Tableau de bord disponible hors ligne';
        }, function () { maisonOffline.textContent = 'Démarrage hors ligne indisponible'; });
    } else maisonOffline.textContent = 'Garde cette page ouverte : démarrage hors ligne indisponible';
    maisonPair = add(panel, 'div');
    var code = field(maisonPair, 'Code affiché sur le Mac', 'password', '');
    btn(maisonPair, 'Jumeler cet iPad', function () { maisonSecret = code.value.trim(); code.value = ''; maisonSync(); });
    btn(panel, 'Actualiser la copie', maisonSync, 'alt');
    try { maisonSecret = localStorage.getItem('maison-pair') || ''; } catch (ignore) {}
    if (maisonSecret) maisonPair.style.display = 'none';
    if (!window.indexedDB) { maisonStatus.textContent = 'Stockage local indisponible'; return; }
    var open = indexedDB.open('recycle-maison', 1);
    open.onupgradeneeded = function () {
        open.result.createObjectStore('images'); open.result.createObjectStore('state');
    };
    open.onerror = function () { maisonStatus.textContent = 'Impossible d’ouvrir la copie locale'; };
    open.onsuccess = function () {
        maisonDB = open.result;
        maisonRead('state', 'active', function (err, copy) {
            if (err) { maisonStatus.textContent = 'Lecture locale impossible'; return; }
            maisonCopy = copy;
            maisonStatus.textContent = maisonSummary();
            if (active === 'agenda' && maisonRefreshDay) maisonRefreshDay();
            if (standMode === 'photos') photoStartStand();
            maisonSync();
            maisonTimer = setInterval(maisonSync, 60000);
            window.addEventListener('online', maisonSync);
            window.addEventListener('pageshow', maisonSync);
            D.addEventListener('visibilitychange', maisonSync);
        });
    };
}
