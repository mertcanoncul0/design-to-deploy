#!/bin/sh
# Links this folder into the global skill folders of Claude Code, Codex and Antigravity.
# Existing files are never replaced. Run "git pull" here to update all three.
set -eu
src=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
status=0
for dir in "$HOME/.claude/skills" "$HOME/.codex/skills" "$HOME/.gemini/config/skills"; do
  link="$dir/design-to-deploy"
  if [ -L "$link" ] && [ "$(readlink "$link")" = "$src" ]; then
    echo "already linked: $link"
  elif [ -e "$link" ] || [ -L "$link" ]; then
    echo "skipped, something else is there: $link" >&2
    status=1
  else
    mkdir -p "$dir"
    ln -s "$src" "$link"
    echo "linked: $link"
  fi
done
exit $status
