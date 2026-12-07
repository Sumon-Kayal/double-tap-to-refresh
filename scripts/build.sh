#!/usr/bin/env bash
# Chromium: unpacked extension packaged as ZIP.
# Firefox: unsigned XPI; signed separately via GitHub Actions.
# Usage: scripts/build.sh [chromium|firefox|all] [--debug|--with-debug] (default: all, normal builds)
# The settings notice is in options.html; the complete license is bundled as LICENSE.txt.
# Documentation: docs/BUILDING.md
set -euo pipefail

cd "$(dirname "$0")/.."
# shellcheck source=scripts/lib.sh
. scripts/lib.sh

usage() {
  echo "usage: scripts/build.sh [chromium|firefox|all] [--debug|--with-debug]" >&2
  echo "  append --install-deps for optional tracked APT dependency installation" >&2
}

if [ "$#" -eq 1 ] && [ "$1" = --help ]; then
  usage 2>&1
  echo "  default: normal unsigned build; --debug: debug only; --with-debug: normal and debug"
  exit 0
fi

install_deps=false
if [ "$#" -gt 0 ] && [ "${!#}" = --install-deps ]; then
  install_deps=true
  set -- "${@:1:$#-1}"
fi

browser=all
case "${1:-}" in
  all | chromium | firefox) browser=$1; shift ;;
esac
[ "$#" -le 1 ] || { usage; exit 2; }
case "${1:-}" in
  "") mode=normal ;;
  --debug) mode=debug ;;
  --with-debug) mode=combined ;;
  *) usage; exit 2 ;;
esac
case "$browser" in
  all) targets=(chromium firefox) ;;
  *) targets=("$browser") ;;
esac

if [ "$install_deps" = true ]; then
  bash scripts/build-deps.sh install
fi

if [ "$mode" != normal ]; then
  command -v python3 >/dev/null || die "debug builds require python3"
fi

license=
for candidate in LICENSE.md LICENSE LICENSE.txt; do
  if [ -f "$candidate" ]; then
    license=$candidate
    break
  fi
done
if [ -z "$license" ]; then
  [ "${GITHUB_ACTIONS:-}" != true ] || die "the license is missing: restore the committed license for GitHub Actions"
  echo "warning: No local license found. Attempting to download the full GNU GPLv3 license." >&2
  url=https://www.gnu.org/licenses/gpl-3.0.txt
  # Match the original repository license exactly, not a partial download or HTML error page.
  expected=3972dc9744f6499f0f9b2dbf76696f2ae7ad8af9b23dde66d6af86c9dfb36986
  if command -v sha256sum >/dev/null 2>&1; then
    checksum=(sha256sum)
  elif command -v shasum >/dev/null 2>&1; then
    checksum=(shasum -a 256)
  else
    die "license recovery requires sha256sum or shasum; restore LICENSE.md manually"
  fi
  temp_license=$(mktemp .license-download.XXXXXX)
  trap 'rm -f -- "$temp_license"' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  if command -v curl >/dev/null 2>&1; then
    curl --fail --location --silent --show-error --proto '=https' --proto-redir '=https' \
      --connect-timeout 10 --max-time 30 --output "$temp_license" "$url" ||
      die "no local license and unable to download it: no internet or download failed. Restore LICENSE.md and retry; build aborted."
  elif command -v wget >/dev/null 2>&1; then
    wget --https-only --timeout=10 --tries=1 -O "$temp_license" "$url" ||
      die "no local license and unable to download it: no internet or download failed. Restore LICENSE.md and retry; build aborted."
  else
    die "no local license and no downloader: install curl or wget, or restore LICENSE.md; build aborted."
  fi
  actual=$("${checksum[@]}" < "$temp_license")
  [ "${actual%% *}" = "$expected" ] || die "downloaded license does not match the original GPLv3 text; build aborted. Restore LICENSE.md manually."
  chmod 644 "$temp_license"
  mv -- "$temp_license" LICENSE.md
  trap - EXIT INT TERM
  license=LICENSE.md
  echo "Recovered and verified LICENSE.md; continuing build."
fi

[ -s "$license" ] || die "the license is empty: $license"

epoch=$(source_epoch)
export TZ=UTC LC_ALL=C # zip stores local time and sorts by locale

build_debug() {
  SOURCE_DATE_EPOCH="$epoch" python3 debug/build.py . dist/debug --browser "$browser"
}

if [ "$mode" = debug ]; then
  build_debug
  exit 0
fi
mkdir -p dist

for target in "${targets[@]}"; do
  manifest="manifests/$target.json"
  [ -f "$manifest" ] || die "$manifest is missing"

  version=$(manifest_value "$manifest" version)
  [ -n "$version" ] || die "could not read \"version\" from $manifest"
  label=$(manifest_value "$manifest" version_name)
  label=$(printf '%s' "${label:-$version}" | sed 's/[^A-Za-z0-9._+-]/-/g')

  case $target in
    chromium) extension=zip ;;
    firefox) extension=xpi ;;
  esac
  package="dist/double-tap-to-refresh-$target-$label.$extension"

  rm -rf "$target"
  rm -f dist/double-tap-to-refresh-"$target"-* "dist/.build-epoch-$target"
  mkdir "$target"
  cp -R src/. "$target/"
  cp "$manifest" "$target/manifest.json"
  cp "$license" "$target/LICENSE.txt"
  find "$target" \( -name '.DS_Store' -o -name 'Thumbs.db' -o -name '*~' \) -delete

  # Fixed modes and dates, so rebuilding unchanged source gives an identical file.
  find "$target" -type d -exec chmod 755 {} +
  find "$target" -type f -exec chmod 644 {} +
  find "$target" -exec touch -d "@$epoch" {} +
  (cd "$target" && find . -type f | sed 's|^\./||' | sort | zip -q -X -D -9 "../$package" -@)

  [ "$(manifest_value "$target/manifest.json" version)" = "$version" ] || die "$target/manifest.json lost its version"
  printf '%s\n' "$epoch" > "dist/.build-epoch-$target"
  echo "Built $target $label (version $version): $target/ and $package ($(wc -c <"$package") bytes)"
done

if [ "$mode" = combined ]; then
  build_debug
fi
