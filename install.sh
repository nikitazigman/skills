#!/usr/bin/env bash
# Links every skill in skills/ into the personal skill folders of Claude Code and Codex.
set -euo pipefail

repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
target_dirs=("$HOME/.claude/skills" "$HOME/.agents/skills")

for target_dir in "${target_dirs[@]}"; do
  mkdir -p "$target_dir"
  for skill_dir in "$repo_dir"/skills/*/; do
    skill_name="$(basename "$skill_dir")"
    link_path="$target_dir/$skill_name"
    if [ -L "$link_path" ]; then
      ln -sfn "${skill_dir%/}" "$link_path"
      echo "updated  $link_path"
    elif [ -e "$link_path" ]; then
      echo "skipped  $link_path (a real folder is already there; move it away first)"
    else
      ln -s "${skill_dir%/}" "$link_path"
      echo "linked   $link_path"
    fi
  done
done
