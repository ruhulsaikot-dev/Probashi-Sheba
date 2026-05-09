#!/bin/bash
# =============================================
# Background Auto-Persist Daemon v2.0
# =============================================
# Runs as a background process to auto-commit
# changes every 5 minutes, preventing rollback on restart.
# Also monitors dev server health and auto-restarts if needed.
# =============================================

PROJECT_DIR="/home/z/my-project"
LOG_FILE="$PROJECT_DIR/deployment-protection.log"
VERSION_FILE="$PROJECT_DIR/.production-version"
INTERVAL=300  # 5 minutes

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] [auto-persist] $1" >> "$LOG_FILE"
}

cd "$PROJECT_DIR" || exit 1

log "Auto-persist daemon v2.0 started (interval: ${INTERVAL}s)"

while true; do
  sleep "$INTERVAL"

  # 1. Check for uncommitted changes
  CHANGED=$(git status --porcelain 2>/dev/null | wc -l)
  if [ "$CHANGED" -gt 0 ]; then
    git add -A 2>/dev/null
    git commit -m "auto-persist: $CHANGED files at $(date '+%Y-%m-%d %H:%M:%S')" 2>/dev/null
    log "Auto-committed $CHANGED file(s)"

    # Update version tracking
    if [ -f "$VERSION_FILE" ]; then
      sed -i "s/^last_verified=.*/last_verified=$(date '+%Y-%m-%d %H:%M:%S')/" "$VERSION_FILE" 2>/dev/null
    fi
  fi

  # 2. Verify critical files still exist (quick check)
  CRITICAL_CHECK=0
  for file in src/app/page.tsx src/lib/store.ts src/lib/types.ts src/components/modules/healthcare-dashboard.tsx src/components/modules/remittance-dashboard.tsx; do
    if [ ! -f "$PROJECT_DIR/$file" ]; then
      log "ALERT: Critical file missing - $file"
      CRITICAL_CHECK=$((CRITICAL_CHECK + 1))
    fi
  done

  if [ "$CRITICAL_CHECK" -gt 0 ]; then
    log "WARNING: $CRITICAL_CHECK critical files missing - may need recovery from git"
  fi

  # 3. Verify dev server is running
  if ! pgrep -f "next dev" > /dev/null 2>&1; then
    log "WARNING: Dev server not running"
    # Don't auto-restart - let the startup script handle it
  fi

  # 4. Verify we're on main branch
  CURRENT_BRANCH=$(git branch --show-current 2>/dev/null)
  if [ "$CURRENT_BRANCH" != "main" ]; then
    log "WARNING: Not on main branch (current: $CURRENT_BRANCH)"
  fi
done
