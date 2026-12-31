#!/usr/bin/env bash
# Reproduce the hosted launcher and reflection fixes from the frozen standalone release.
set -euo pipefail
if [[ $# != 2 ]]; then
  echo 'Usage: bash production-qa/rebuild-raincheck-floor-release.sh ORIGINAL_HTML NEW_OUTPUT_DIRECTORY' >&2
  exit 2
fi
here=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
original=$(realpath -- "$1")
target=$(realpath -m -- "$2")
[[ -f "$original" && ! -e "$target" ]]
replay=$(mktemp -d)
trap 'rm -rf -- "$replay"' EXIT
mkdir "$replay/production-qa" "$replay/production"
for script in package-raincheck-site.py host-input-patch.py pack-raincheck-boot.py assemble-host-launch-rc.py raincheck-bootstrap.js raincheck-bootstrap.css; do
  cp -- "$here/$script" "$replay/production-qa/$script"
done
cp -- "$here/../production/raincheck_front_ui.py" "$replay/production/"
stage="$replay/production-qa"
python3 -B "$stage/package-raincheck-site.py" "$original" "$stage/night-mart-site-dist" --sha256 0b04d207387b41f9e322e28066dc44ac8a3de662fe67b4152dd297ee48a539c7 >&2
python3 -B "$stage/host-input-patch.py" "$stage/night-mart-site-dist" "$stage/host-input-check"
python3 -B "$stage/pack-raincheck-boot.py" "$stage/host-input-check" "$stage/host-boot-check" >&2
python3 -B "$stage/assemble-host-launch-rc.py" >&2
python3 -B "$here/assemble-host-reflection-rc.py" "$stage/host-launch-rc" "$target"
