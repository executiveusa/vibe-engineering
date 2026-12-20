#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -lt 2 ] || [ "$#" -gt 4 ]; then
  printf '%s\n' "error: usage: ken-burns.sh IMAGE OUT [SECONDS=6] [MODE=push-in]" >&2
  exit 1
fi
image=$1
out=$2
seconds=${3-6}
mode=${4-push-in}
if [ -z "$seconds" ]; then
  printf '%s\n' "error: SECONDS must not be empty" >&2
  exit 1
fi
if [ -z "$mode" ]; then
  printf '%s\n' "error: MODE must not be empty" >&2
  exit 1
fi
case "$mode" in
  push-in|pull-out|pan-left|pan-right|diagonal) ;;
  *)
    printf '%s\n' "error: MODE must be one of push-in pull-out pan-left pan-right diagonal" >&2
    exit 1
    ;;
esac
script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
exec env _STUDIO_KEN_BURNS_WRAPPER=1 bash "$script_dir/make-reel.sh" "$image" "$out" "$seconds" "$mode" "16:9"
