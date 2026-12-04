# shellcheck shell=bash
# Shared build and archive helpers. Source from the project root.

die() {
  echo "error: $*" >&2
  exit 1
}

# manifest_value FILE KEY (one top-level string key per line)
manifest_value() {
  sed -n "s/^[[:space:]]*\"$2\":[[:space:]]*\"\\([^\"]*\\)\".*/\\1/p" "$1" | head -n 1
}

# Epoch precedence: environment, Git commit, archived epoch, tracked fallback, fixed fallback.
source_epoch() {
  if [ -n "${SOURCE_DATE_EPOCH:-}" ]; then
    printf '%s\n' "$SOURCE_DATE_EPOCH"
  elif [ "$(git rev-parse --show-toplevel 2>/dev/null)" = "$(pwd -P)" ] && git log -1 --format=%ct 2>/dev/null; then
    :
  elif [ -f .source-date-epoch ]; then
    local archived_epoch
    archived_epoch=$(cat .source-date-epoch)
    [[ "$archived_epoch" =~ ^[0-9]+$ ]] || die "invalid archived build epoch"
    printf '%s\n' "$archived_epoch"
  elif [ -f source-date-epoch ]; then
    local fallback_epoch
    fallback_epoch=$(cat source-date-epoch)
    [[ "$fallback_epoch" =~ ^[0-9]+$ ]] || die "invalid fallback build epoch in source-date-epoch"
    printf '%s\n' "$fallback_epoch"
  else
    printf '%s\n' 1767225600 # 2026-01-01 00:00:00 UTC
  fi
}

# Filename heuristic only; not a content-based secret scanner.
secret_like_files() {
  git ls-tree -r -z --name-only HEAD | while IFS= read -r -d '' file; do
    case "/${file,,}" in
      */.env | */.env.* | */.npmrc | */.web-extension-id | */web-ext-artifacts/* \
        | *.pem | *.key | *.p12 | *.pfx | *.jks | *.keystore | */id_rsa* | */id_ed25519* | *.xpi | *.crx \
        | *token* | *secret* | *credential*)
        printf '%s\n' "$file"
        ;;
    esac
  done
}

refuse_secret_like_files() {
  local found
  found=$(secret_like_files | LC_ALL=C sort)
  [ -z "$found" ] || die "these committed files look like secrets or build output; remove them from git first:
$found"
}

# Stage committed source and the epoch used by the build.
stage_source() {
  local destination=$1 epoch=$2
  git rev-parse --verify --quiet HEAD >/dev/null || die "run this inside a git checkout that has at least one commit"
  # Ignore mode-only changes on filesystems without executable bits.
  [ -z "$(git -c core.fileMode=false status --porcelain)" ] ||
    die "the working tree has uncommitted changes. Commit or stash them first, so the source in the archive is the source the package was built from."
  refuse_secret_like_files
  mkdir -p "$destination"
  git archive --format=tar HEAD | tar -x -C "$destination"
  printf '%s\n' "$epoch" > "$destination/.source-date-epoch"
}
