#!/usr/bin/env bash
# Preview by default; require explicit --apply before APT can remove packages.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
  "") [ "$#" -eq 0 ] || exit 2; exec bash scripts/build-deps.sh preview ;;
  --apply) [ "$#" -eq 1 ] || exit 2; exec bash scripts/build-deps.sh cleanup ;;
  --help) echo "usage: bash scripts/cleanup.sh [--apply]"; exit 0 ;;
  *) echo "usage: bash scripts/cleanup.sh [--apply]" >&2; exit 2 ;;
esac
