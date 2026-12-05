#!/bin/bash
set -eu
umask 077
state=$1
host=$2
src="$(cd "$(dirname "$0")" && pwd)"
app="$state/Lecteur Maison.app/Contents"
mkdir -p "$app/MacOS"
cd "$state"
if [[ ! -s ca.pem ]]; then
    cat > ca.conf <<CONF
[req]
prompt=no
distinguished_name=subject
x509_extensions=ext
[subject]
CN=RECYCLE IPAD Maison local
[ext]
basicConstraints=critical,CA:TRUE,pathlen:0
keyUsage=critical,keyCertSign,cRLSign
nameConstraints=critical,permitted;DNS:$host
CONF
    openssl req -x509 -newkey rsa:3072 -nodes -days 3650 -sha256 -config ca.conf -keyout ca.key -out ca.pem
fi
openssl x509 -in ca.pem -outform DER -out Maison.cer
if [[ ! -s server.pem ]] || ! openssl x509 -in server.pem -checkend 604800 -noout; then
    openssl req -new -newkey rsa:2048 -nodes -subj "/CN=$host" -keyout server.key -out server.csr
    cat > leaf.conf <<CONF
subjectAltName=DNS:$host
basicConstraints=critical,CA:FALSE
extendedKeyUsage=serverAuth
keyUsage=critical,digitalSignature,keyEncipherment
CONF
    openssl x509 -req -in server.csr -CA ca.pem -CAkey ca.key -CAcreateserial -out server.pem -days 365 -sha256 -extfile leaf.conf
fi
if [[ ! -x "$app/MacOS/Lecteur" || "$src/Exporter.swift" -nt "$app/MacOS/Lecteur" || "$src/Info.plist" -nt "$app/Info.plist" ]]; then
    cp "$src/Info.plist" "$app/Info.plist"
    swiftc -swift-version 5 -module-cache-path "$state/SwiftCache" -target "$(uname -m)-apple-macos14.0" "$src/Exporter.swift" -o "$app/MacOS/Lecteur"
    codesign --force --sign - "$state/Lecteur Maison.app"
fi
