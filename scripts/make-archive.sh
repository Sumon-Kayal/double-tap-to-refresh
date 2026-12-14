#!/usr/bin/env bash
# Pack a Chromium ZIP or Firefox XPI with its committed source.
# Usage: scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>
# Prints the archive path; needs Git, GNU tar, gzip and Python 3. See docs/BUILDING.md.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd -P)

usage() {
  echo "usage: scripts/make-archive.sh <chromium|firefox> <development|release> <branch> <package>" >&2
  exit 2
}

[ $# -eq 4 ] || usage
browser=$1 mode=$2 branch=$3 package=$4
case $package in /*) ;; *) package=$PWD/$package ;; esac

cd "$root"
# shellcheck source=scripts/lib.sh
. scripts/lib.sh

case $browser in
  chromium | firefox) ;;
  *) usage ;;
esac
case $mode in
  development | release) ;;
  *) usage ;;
esac

[ -f "$package" ] || die "package not found: $package"
version=$(manifest_value "manifests/$browser.json" version)
[ -n "$version" ] || die "could not read \"version\" from manifests/$browser.json"
safe_branch=$(printf '%s' "$branch" | LC_ALL=C sed 's/[^A-Za-z0-9._-]/-/g' | cut -c1-80)
[ -n "$safe_branch" ] || die "the branch name is empty"

out_dir=${OUT_DIR:-dist}
archive="$out_dir/$browser-$safe_branch-$mode-$version.tar.gz"
# Reuse the last successful build epoch, including a command-scoped override.
# For a package from another build, the caller can supply its original epoch.
if [ -z "${SOURCE_DATE_EPOCH:-}" ] && [ -f "dist/.build-epoch-$browser" ]; then
  epoch=$(cat "dist/.build-epoch-$browser")
else
  epoch=$(source_epoch)
fi
[[ "$epoch" =~ ^[0-9]+$ ]] || die "invalid build epoch"

stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
stage_source "$stage/source" "$epoch"
mkdir "$stage/extension"
cp "$package" "$stage/extension/package"
packaged_as=$(python3 scripts/verify-package.py "$browser" "$stage/source" "$stage/extension/package" --archive-name)
mv -- "$stage/extension/package" "$stage/extension/$packaged_as"

chmod -R u=rwX,go=rX "$stage" # modes must not depend on the umask of whoever runs this
mkdir -p "$out_dir"
LC_ALL=C tar --sort=name --mtime="@$epoch" --owner=0 --group=0 --numeric-owner \
  -C "$stage" -cf - extension source | gzip -n -9 >"$archive"

echo "Packed $archive ($(wc -c <"$archive") bytes)" >&2
printf '%s\n' "$archive"
