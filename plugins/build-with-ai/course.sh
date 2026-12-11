#!/bin/sh
# Run the course tool. The first run downloads a private, checksum-verified Node.
# Each starter workspace has this launcher and shares the tools installed in setup.
set -eu
cd "$(dirname -- "$0")"
tools="../.toolchain"
tool="$tools/scripts"
if [ "${1:-}" = setup ]; then
  [ "$(basename "$PWD")" = setup ] && grep -qx '# Build with AI desktop profile v2' .codex/config.toml || { echo 'STOP Open the supplied setup folder in a fresh Local chat.'; exit 1; }
  tool=../plugins/build-with-ai/scripts
elif [ ! -f "$tool/cli.mjs" ]; then
  echo 'STOP Complete Assignment 0 in the supplied setup folder first.'; exit 1
fi
arch=$(uname -m); [ "$arch" != x86_64 ] || arch=x64
url=$(/usr/bin/plutil -extract "darwin-$arch.node.url" raw -o - "$tool/toolchain.json")
sha=$(/usr/bin/plutil -extract "darwin-$arch.node.sha256" raw -o - "$tool/toolchain.json")
runtime="$PWD/../.toolchain/$(basename "$url" .tar.gz)"
if [ ! -x "$runtime/bin/node" ]; then
  [ "${1:-}" = setup ] || { echo "STOP Run setup in the setup folder first."; exit 1; }
  mkdir -p "$tools" || { echo 'STOP this folder cannot be written to: choose a folder inside your home folder'; exit 1; }
  stage=$(mktemp -d "$PWD/../.toolchain/download.XXXXXX")
  trap 'rm -rf "$stage"' EXIT
  /usr/bin/curl -fsSL --proto '=https' "$url" -o "$stage/node.tar.gz" || { echo 'STOP could not download Node: check the internet connection and run setup again'; exit 1; }
  [ "$(/usr/bin/shasum -a 256 "$stage/node.tar.gz" | cut -d' ' -f1)" = "$sha" ] || { echo 'STOP the Node download did not match its checksum'; exit 1; }
  /usr/bin/tar -xzf "$stage/node.tar.gz" -C "$stage"
  mv "$stage/$(basename "$runtime")" "$runtime"
fi
"$runtime/bin/node" "$tool/cli.mjs" "$@"
