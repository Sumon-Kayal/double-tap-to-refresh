#!/usr/bin/env bash
# Optional APT dependency transaction ledger; never used by ordinary builds.
set -euo pipefail
cd "$(dirname "$0")/.."
. scripts/lib.sh
export LC_ALL=C
umask 077
[ "$#" -eq 1 ] || die "use install, preview or cleanup"
[ "${GITHUB_ACTIONS:-}" != true ] || die "dependency management is local only"
case "$1" in install|preview|cleanup) action=$1 ;; *) die "use install, preview or cleanup" ;; esac
if [ -n "${TERMUX_VERSION:-}" ] && [ -n "${PREFIX:-}" ]; then
  db="$PREFIX/var/lib/dpkg"
  required=(git zip unzip nodejs python coreutils findutils sed tar gzip)
  apt=(apt-get)
elif [ -d /var/lib/dpkg ] && command -v apt-get >/dev/null; then
  db=/var/lib/dpkg
  required=(git zip unzip nodejs python3 coreutils findutils sed tar gzip)
  apt=(apt-get)
  if [ "$(id -u)" != 0 ]; then apt=(sudo apt-get); fi
else
  die "tracked dependency management supports Termux and Debian-based APT systems only"
fi
command -v dpkg-query >/dev/null || die "dpkg-query is required"
identity="$(id -u):$(stat -c '%d:%i' "$db")"
log=.build-deps
[ ! -L "$log" ] || die "refusing a symlinked dependency log"
snapshot() {
  dpkg-query -W -f='${db:Status-Status}\t${binary:Package}\t${Version}\n' |
    awk -F '\t' '$1 == "installed" { print $2 "\t" $3 }' | sort
}
# Use base package names for conservative matching across apt/dpkg architecture spellings.
base_names() { cut -f1 "$1" | sed 's/:.*//' | sort -u; }
plan_names() { awk -v action="$1" '$1 == action { print $2 }' "$2" | sed 's/:.*//' | sort -u; }
safe_names() { ! grep -Ev '^[a-z0-9][a-z0-9+.-]*(:[a-z0-9-]+)?$' "$1"; }
options=(-o APT::Get::AutomaticRemove=false -o APT::Get::Assume-Yes=false
  -o APT::Get::Purge=false -o APT::Get::allow-remove-essential=false
  -o APT::Get::allow-change-held-packages=false)
node_supported() {
  local version
  version=$(node --version 2>/dev/null) || return 1
  [[ "$version" =~ ^v([0-9]+)\. ]] && [ "${BASH_REMATCH[1]}" -ge 18 ]
}
# No package mutation has happened on these paths; retain the failed plan for inspection.
preflight_fail() {
  touch "$log/cleaned"
  die "$*"
}
if [ "$action" = install ]; then
  if [ -d "$log" ]; then
    [ -f "$log/cleaned" ] || die "an active dependency log exists; use cleanup first or build without --install-deps"
    history=$(mktemp -d .build-deps-history.XXXXXX)
    mv "$log" "$history/log"
  fi
  mkdir -m 700 "$log"
  printf '%s\n' "$identity" > "$log/system"
  snapshot > "$log/before.tsv"
  base_names "$log/before.tsv" > "$log/before.names"
  missing=()
  : > "$log/already-installed.tsv"
  # Termux provides a mutually exclusive Node.js LTS package too.
  if [ -n "${TERMUX_VERSION:-}" ] && grep -Fxq nodejs-lts "$log/before.names"; then
    for i in "${!required[@]}"; do
      if [ "${required[i]}" = nodejs ]; then required[i]=nodejs-lts; fi
    done
  fi
  for pkg in "${required[@]}"; do
    if grep -Fxq "$pkg" "$log/before.names"; then
      awk -F '\t' -v p="$pkg" '{ n=$1; sub(/:.*/, "", n); if(n==p) print }' "$log/before.tsv" >> "$log/already-installed.tsv"
    else
      missing+=("$pkg")
    fi
  done
  if grep -Eq '^nodejs(-lts)?
  cat "$log/already-installed.tsv"
  : > "$log/install.plan"
  : > "$log/planned.names"
  status=0
  if [ "${#missing[@]}" -gt 0 ]; then
    "${apt[@]}" -s "${options[@]}" --no-install-recommends --no-upgrade --no-remove install -- "${missing[@]}" > "$log/install.plan" ||
      preflight_fail "APT simulation failed; inspect $log before retrying"
    plan_names Inst "$log/install.plan" > "$log/planned.names"
    safe_names "$log/planned.names" || preflight_fail "invalid package name in installation plan"
    if grep -Eq '^(Remv|Purg) |^Inst [^ ]+ \[' "$log/install.plan" ||
      [ -n "$(comm -12 "$log/before.names" "$log/planned.names")" ]; then
      preflight_fail "installation would change an existing package; inspect $log/install.plan"
    fi
    printf 'New packages planned (including dependencies):\n'
    cat "$log/planned.names"
    # APT retains its own interactive confirmation; no unattended system mutation.
    "${apt[@]}" "${options[@]}" --no-install-recommends --no-upgrade --no-remove install -- "${missing[@]}" || status=$?
  fi
  snapshot > "$log/after.tsv"
  # Record only actually installed packages that were absent and in the simulated plan.
  awk -F '\t' 'FILENAME==ARGV[1] { before[$1]=1; next }
    FILENAME==ARGV[2] { planned[$1]=1; next }
    { n=$1; sub(/:.*/, "", n); if (!before[n] && planned[n]) print }' \
    "$log/before.names" "$log/planned.names" "$log/after.tsv" > "$log/installed.tsv"
  # A completed snapshot is required even when apt returned an error.
  touch "$log/complete"
  printf 'Actually installed by this transaction (package and version):\n'
  cat "$log/installed.tsv"
  printf 'Package ledger: %s/\n' "$log"
  [ "$status" -eq 0 ] || exit "$status"
  base_names "$log/after.tsv" > "$log/after.names"
  for pkg in "${required[@]}"; do
    grep -Fxq "$pkg" "$log/after.names" || die "required package still missing: $pkg"
  done
  node_supported || die "Node.js 18 or newer is required; update it manually (the completed ledger is retained)"
  exit 0
fi

[ -d "$log" ] && [ -f "$log/complete" ] && [ -f "$log/system" ] ||
  die "no completed dependency log; do not guess which packages to remove"
[ "$(cat "$log/system")" = "$identity" ] || die "dependency log belongs to a different package database or user"
if [ -f "$log/cleaned" ]; then echo "Dependency log already cleaned."; exit 0; fi
for file in before.tsv installed.tsv; do
  [ -f "$log/$file" ] && [ ! -L "$log/$file" ] || die "missing or invalid dependency log"
done
base_names "$log/before.tsv" > "$log/before.names"
cut -f1 "$log/installed.tsv" > "$log/installed.names"
safe_names "$log/installed.names" || die "invalid recorded package name"
snapshot > "$log/current.tsv"
# Do not remove packages that existed before, disappeared, or changed version later.
awk -F '\t' 'FILENAME==ARGV[1] { before[$1]=1; next }
  FILENAME==ARGV[2] { recorded[$1]=$2; next }
  { n=$1; sub(/:.*/, "", n); if (!before[n] && ($1 in recorded) && ("v" $2)==("v" recorded[$1])) print $1 }' \
  "$log/before.names" "$log/installed.tsv" "$log/current.tsv" > "$log/remove.names"
safe_names "$log/remove.names" || die "invalid removal candidate"
# An unqualified name is safe to compare only when exactly one installed architecture matches.
if ! awk -F '\t' 'FILENAME==ARGV[1] { n=$1; sub(/:.*/, "", n); count[n]++; next }
  { n=$1; sub(/:.*/, "", n); if (count[n]!=1) exit 1 }' "$log/current.tsv" "$log/remove.names"; then
  die "ambiguous installed architectures; inspect $log/current.tsv before manual cleanup"
fi
mapfile -t candidates < "$log/remove.names"
if [ "${#candidates[@]}" -eq 0 ]; then
  echo "No unchanged build-installed packages to remove."
  if [ "$action" = cleanup ]; then touch "$log/cleaned"; fi
  exit 0
fi
# Refuse if APT would remove any additional package (including reverse dependencies).
"${apt[@]}" -s "${options[@]}" remove -- "${candidates[@]}" > "$log/remove.plan" ||
  die "APT removal simulation failed"
sed 's/:.*//' "$log/remove.names" | sort -u > "$log/remove.base"
plan_names Remv "$log/remove.plan" > "$log/removal-plan.names"
if grep -Eq '^(Inst|Purg|Conf) ' "$log/remove.plan" ||
  ! cmp -s "$log/remove.base" "$log/removal-plan.names"; then
  die "cleanup would change other packages or cannot remove all candidates; inspect $log/remove.plan"
fi
printf 'Cleanup candidates (pre-existing and changed-version packages are kept):\n'
cat "$log/remove.names"
if [ "$action" = preview ]; then
  echo "Preview only. Run bash scripts/cleanup.sh --apply to remove these packages."
  exit 0
fi
# Never autoremove, purge, force, or automatically answer APT's confirmation.
"${apt[@]}" "${options[@]}" remove -- "${candidates[@]}"
snapshot > "$log/current.tsv"
base_names "$log/current.tsv" > "$log/current.names"
[ -z "$(comm -12 "$log/remove.base" "$log/current.names")" ] ||
  die "cleanup was incomplete; inspect the log and retry"
touch "$log/cleaned"
echo "Cleanup complete. The dependency log is retained."
 "$log/before.names"; then
    node_supported || preflight_fail "Node.js 18 or newer is required; update it manually before retrying"
  fi
  printf 'Already installed build tools (package and version):\n'
  cat "$log/already-installed.tsv"
  : > "$log/install.plan"
  : > "$log/planned.names"
  status=0
  if [ "${#missing[@]}" -gt 0 ]; then
    "${apt[@]}" -s "${options[@]}" --no-install-recommends --no-upgrade --no-remove install -- "${missing[@]}" > "$log/install.plan" ||
      die "APT simulation failed; inspect $log before retrying"
    plan_names Inst "$log/install.plan" > "$log/planned.names"
    safe_names "$log/planned.names" || die "invalid package name in installation plan"
    if grep -Eq '^(Remv|Purg) |^Inst [^ ]+ \[' "$log/install.plan" ||
      [ -n "$(comm -12 "$log/before.names" "$log/planned.names")" ]; then
      die "installation would change an existing package; inspect $log/install.plan"
    fi
    printf 'New packages planned (including dependencies):\n'
    cat "$log/planned.names"
    # APT retains its own interactive confirmation; no unattended system mutation.
    "${apt[@]}" "${options[@]}" --no-install-recommends --no-upgrade --no-remove install -- "${missing[@]}" || status=$?
  fi
  snapshot > "$log/after.tsv"
  # Record only actually installed packages that were absent and in the simulated plan.
  awk -F '\t' 'FILENAME==ARGV[1] { before[$1]=1; next }
    FILENAME==ARGV[2] { planned[$1]=1; next }
    { n=$1; sub(/:.*/, "", n); if (!before[n] && planned[n]) print }' \
    "$log/before.names" "$log/planned.names" "$log/after.tsv" > "$log/installed.tsv"
  # A completed snapshot is required even when apt returned an error.
  touch "$log/complete"
  printf 'Actually installed by this transaction (package and version):\n'
  cat "$log/installed.tsv"
  printf 'Package ledger: %s/\n' "$log"
  [ "$status" -eq 0 ] || exit "$status"
  base_names "$log/after.tsv" > "$log/after.names"
  for pkg in "${required[@]}"; do
    grep -Fxq "$pkg" "$log/after.names" || die "required package still missing: $pkg"
  done
  exit 0
fi

[ -d "$log" ] && [ -f "$log/complete" ] && [ -f "$log/system" ] ||
  die "no completed dependency log; do not guess which packages to remove"
[ "$(cat "$log/system")" = "$identity" ] || die "dependency log belongs to a different package database or user"
if [ -f "$log/cleaned" ]; then echo "Dependency log already cleaned."; exit 0; fi
for file in before.tsv installed.tsv; do
  [ -f "$log/$file" ] && [ ! -L "$log/$file" ] || die "missing or invalid dependency log"
done
base_names "$log/before.tsv" > "$log/before.names"
cut -f1 "$log/installed.tsv" > "$log/installed.names"
safe_names "$log/installed.names" || die "invalid recorded package name"
snapshot > "$log/current.tsv"
# Do not remove packages that existed before, disappeared, or changed version later.
awk -F '\t' 'FILENAME==ARGV[1] { before[$1]=1; next }
  FILENAME==ARGV[2] { recorded[$1]=$2; next }
  { n=$1; sub(/:.*/, "", n); if (!before[n] && ($1 in recorded) && $2==recorded[$1]) print $1 }' \
  "$log/before.names" "$log/installed.tsv" "$log/current.tsv" > "$log/remove.names"
safe_names "$log/remove.names" || die "invalid removal candidate"
# An unqualified name is safe to compare only when exactly one installed architecture matches.
if ! awk -F '\t' 'FILENAME==ARGV[1] { n=$1; sub(/:.*/, "", n); count[n]++; next }
  { n=$1; sub(/:.*/, "", n); if (count[n]!=1) exit 1 }' "$log/current.tsv" "$log/remove.names"; then
  die "ambiguous installed architectures; inspect $log/current.tsv before manual cleanup"
fi
mapfile -t candidates < "$log/remove.names"
if [ "${#candidates[@]}" -eq 0 ]; then
  echo "No unchanged build-installed packages to remove."
  if [ "$action" = cleanup ]; then touch "$log/cleaned"; fi
  exit 0
fi
# Refuse if APT would remove any additional package (including reverse dependencies).
"${apt[@]}" -s "${options[@]}" remove -- "${candidates[@]}" > "$log/remove.plan" ||
  die "APT removal simulation failed"
sed 's/:.*//' "$log/remove.names" | sort -u > "$log/remove.base"
plan_names Remv "$log/remove.plan" > "$log/removal-plan.names"
if grep -Eq '^(Inst|Purg|Conf) ' "$log/remove.plan" ||
  ! cmp -s "$log/remove.base" "$log/removal-plan.names"; then
  die "cleanup would change other packages or cannot remove all candidates; inspect $log/remove.plan"
fi
printf 'Cleanup candidates (pre-existing and changed-version packages are kept):\n'
cat "$log/remove.names"
if [ "$action" = preview ]; then
  echo "Preview only. Run bash scripts/cleanup.sh --apply to remove these packages."
  exit 0
fi
# Never autoremove, purge, force, or automatically answer APT's confirmation.
"${apt[@]}" "${options[@]}" remove -- "${candidates[@]}"
snapshot > "$log/current.tsv"
base_names "$log/current.tsv" > "$log/current.names"
[ -z "$(comm -12 "$log/remove.base" "$log/current.names")" ] ||
  die "cleanup was incomplete; inspect the log and retry"
touch "$log/cleaned"
echo "Cleanup complete. The dependency log is retained."
