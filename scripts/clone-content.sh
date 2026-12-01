#!/bin/sh
# CI: shallow clone of Horus-Content into content/knowledge (locally it is a symlink to the vault).
set -eu
dest="$(dirname "$0")/../content/knowledge"
[ -e "$dest" ] && exit 0
git clone --depth 1 https://github.com/raulinns/Horus-Content.git "$dest"
