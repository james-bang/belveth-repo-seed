#!/bin/sh

if [ "$#" -ne 4 ]; then
  echo 'merge-translation-pairing: expected <ancestor> <current> <other> <repository-path>' >&2
  exit 129
fi

if command -v repo-seed >/dev/null 2>&1 && repo-seed i18n merge -- "$@"; then
  exit 0
fi

ancestor_path=$1
current_path=$2
other_path=$3
meta_path=$4
printf 'merge-translation-pairing: unable to verify %s; leaving it unresolved for review\n' "$meta_path" >&2
git merge-file \
  -L "$meta_path:current" \
  -L "$meta_path:ancestor" \
  -L "$meta_path:other" \
  -- "$current_path" "$ancestor_path" "$other_path"
fallback_status=$?
echo 'merge-translation-pairing: check that repo-seed is on PATH, then run `repo-seed i18n merge --resolve`; use `git merge --abort` to cancel' >&2
if [ "$fallback_status" -gt 127 ]; then
  exit "$fallback_status"
fi
exit 1
