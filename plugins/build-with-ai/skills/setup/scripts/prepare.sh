#!/bin/bash
# Run from the student's empty bwai project, before switching to its setup profile.
set -eu
stop() { echo "STOP $*" >&2; exit 1; }
case "$(uname -s)" in
  Darwin) platform=mac; source_file=$0; user_dir=~ ;;
  MINGW*|MSYS*) platform=windows; source_file=$(cygpath -u "$0"); user_dir=$(cygpath -u "$USERPROFILE") ;;
  *) stop "Use macOS or Git for Windows." ;;
esac
plugin=$(cd "$(dirname "$source_file")/../../.." && pwd -P)
root=$(pwd -P)
[ "$root" = "$(cd "$user_dir" && pwd -P)/bwai" ] || stop "Open the bwai folder directly inside your home folder."
for entry in * .[!.]* ..?*; do
  [ -e "$entry" ] || [ -L "$entry" ] || continue
  case "$entry" in .DS_Store|.git|desktop.ini) continue ;; esac
  stop "This bwai folder already contains files. Keep them. If preparation finished, open bwai/setup in a fresh Local chat."
done
umask 077
stage=.bwai-prepare
mkdir "$stage" || stop "Course folder preparation is already in progress."
trap 'rm -rf -- "$stage"' EXIT
mkdir -p "$stage/.toolchain/assets" "$stage/.toolchain/skills/resume"
cp -R "$plugin/scripts" "$stage/.toolchain/"
cp -R "$plugin/assets/starter" "$stage/.toolchain/assets/"
cp -R "$plugin/skills/resume/assets" "$stage/.toolchain/skills/resume/"
printf '%s\n' 'Course permission check only.' > "$stage/outside.txt"
while read -r workspace port; do
  dest=$stage/$workspace
  mkdir -p "$dest/.codex"
  access=read
  if [ "$workspace" = setup ]; then access=write; fi
  sed -e "s/^#$platform //" -e '/^#mac /d' -e '/^#windows /d' \
      -e "s/WORKSPACE/$workspace/g" -e "s/TOOL_ACCESS/$access/g" -e "s/PORT/$port/g" \
      "$plugin/skills/setup/assets/desktop-profile.toml" > "$dest/.codex/config.toml"
  cp "$plugin/course.sh" "$plugin/course.ps1" "$dest/"
  cp "$stage/outside.txt" "$dest/permission-marker.txt"
done < "$plugin/scripts/preview-ports.txt"
for entry in "$stage"/* "$stage/.toolchain"; do
  name=${entry##*/}
  [ ! -e "$name" ] && [ ! -L "$name" ] || stop "An item appeared during preparation. Keep the folder and contact your instructor."
  mv -- "$entry" "$name"
done
echo 'OK open bwai/setup in a fresh Local chat, confirm duke_bwai_setup, and run $setup there.'
