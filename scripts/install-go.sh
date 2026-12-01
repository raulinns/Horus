#!/bin/sh
# CI: Vercel's build image has no Go. Install it once into .go-toolchain (ignored by git).
set -eu
dest="$(dirname "$0")/../.go-toolchain"
[ -x "$dest/go/bin/go" ] && exit 0
mkdir -p "$dest"
curl -fsSL https://go.dev/dl/go1.23.12.linux-amd64.tar.gz | tar -xz -C "$dest"
