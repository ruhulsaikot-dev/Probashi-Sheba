#!/bin/bash
PROJECT_DIR="/home/z/my-project"
LOG_FILE="$PROJECT_DIR/deployment-protection.log"
VERSION_FILE="$PROJECT_DIR/.production-version"
cd "$PROJECT_DIR" || exit 1
if [ -n "$(git status --porcelain)" ]; then
  CHANGED_FILES=$(git status --porcelain | wc -l)
  git add -A
  git commit -m "auto-persist: $CHANGED_FILES files changed at $(date '+%Y-%m-%d %H:%M:%S')"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] Auto-committed $CHANGED_FILES file(s)" >> "$LOG_FILE"
  echo "last_auto_commit=$(date '+%Y-%m-%d %H:%M:%S')" >> "$VERSION_FILE"
fi
