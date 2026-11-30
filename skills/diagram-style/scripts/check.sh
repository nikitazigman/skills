#!/bin/bash
# Check that every mermaid block in the given markdown files parses.
# Usage: check.sh file.md [more.md ...]   or   check.sh folder/   (all .md files, recursive)
here="$(cd "$(dirname "$0")" && pwd)"
out="$(mktemp -d)"
fail=0
files=()
for a in "$@"; do
  if [ -d "$a" ]; then while IFS= read -r f; do files+=("$f"); done < <(find "$a" -name '*.md'); else files+=("$a"); fi
done
for f in "${files[@]}"; do
  grep -q '^```mermaid' "$f" || continue
  if ! "$here/mmdc.sh" -q -i "$f" -o "$out/$(basename "$f")" -e svg >/dev/null 2>"$out/err"; then
    fail=1; echo "FAIL $f"; head -5 "$out/err"
  fi
done
echo "checked, $(ls "$out"/*.svg 2>/dev/null | wc -l | tr -d ' ') diagrams rendered, output in $out"
exit $fail
