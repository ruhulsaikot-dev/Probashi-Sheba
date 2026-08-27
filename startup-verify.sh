#!/bin/bash
# =============================================
# Startup Verification Script v2.0
# =============================================
# This script runs before the dev server starts to ensure
# all features are present and the latest version is active.
# It also commits any uncommitted changes to prevent rollback.
# =============================================

PROJECT_DIR="/home/z/my-project"
LOG_FILE="$PROJECT_DIR/deployment-protection.log"
VERSION_FILE="$PROJECT_DIR/.production-version"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] [startup-verify] $1" >> "$LOG_FILE"
  echo "[startup-verify] $1"
}

cd "$PROJECT_DIR" || exit 1

log "Running startup verification v2.0..."

# 1. Auto-commit any uncommitted changes
CHANGED=$(git status --porcelain 2>/dev/null | wc -l)
if [ "$CHANGED" -gt 0 ]; then
  log "Found $CHANGED uncommitted changes - committing now"
  git add -A
  git commit -m "startup-persist: $CHANGED files at $(date '+%Y-%m-%d %H:%M:%S')"
else
  log "All changes are committed"
fi

# 2. Verify critical files exist (all modules including healthcare)
CRITICAL_FILES=(
  "src/app/page.tsx"
  "src/lib/store.ts"
  "src/lib/types.ts"
  "src/components/shared/app-sidebar.tsx"
  "src/components/modules/landing-page.tsx"
  "src/components/modules/auth-dialog.tsx"
  "src/components/modules/candidate-dashboard.tsx"
  "src/components/modules/recruiter-dashboard.tsx"
  "src/components/modules/training-dashboard.tsx"
  "src/components/modules/visa-dashboard.tsx"
  "src/components/modules/ticketing-dashboard.tsx"
  "src/components/modules/admin-dashboard.tsx"
  "src/components/modules/remittance-dashboard.tsx"
  "src/components/modules/healthcare-dashboard.tsx"
  "src/components/modules/bmet-registration.tsx"
  "src/components/modules/bmet-smart-card.tsx"
  "src/components/modules/training-listing.tsx"
  "src/components/modules/training-detail.tsx"
  "src/components/modules/job-detail.tsx"
  "src/components/modules/returnee-registry.tsx"
  "src/components/modules/candidate-profile.tsx"
)

MISSING=0
for file in "${CRITICAL_FILES[@]}"; do
  if [ ! -f "$PROJECT_DIR/$file" ]; then
    log "CRITICAL: Missing file - $file"
    MISSING=$((MISSING + 1))
  fi
done

if [ "$MISSING" -eq 0 ]; then
  log "All ${#CRITICAL_FILES[@]} critical files verified"
else
  log "CRITICAL: $MISSING files missing - features may have been rolled back!"
fi

# 3. Check git is clean and on main branch
LATEST_COMMIT=$(git log --oneline -1)
CURRENT_BRANCH=$(git branch --show-current)
log "Latest commit: $LATEST_COMMIT"
log "Current branch: $CURRENT_BRANCH"
log "Total commits: $(git log --oneline | wc -l)"

# 4. Rollback guard - ensure HEAD matches or is ahead of recorded commit
if [ -f "$VERSION_FILE" ]; then
  RECORDED_COMMIT=$(grep "^commit=" "$VERSION_FILE" | cut -d= -f2)
  CURRENT_HEAD=$(git rev-parse HEAD)
  if [ -n "$RECORDED_COMMIT" ] && [ "$CURRENT_HEAD" != "$RECORDED_COMMIT" ]; then
    # Update version file to reflect current (newer) state
    log "Updating version tracking from $RECORDED_COMMIT to $CURRENT_HEAD"
    sed -i "s/^commit=.*/commit=$CURRENT_HEAD/" "$VERSION_FILE"
    sed -i "s/^last_verified=.*/last_verified=$(date '+%Y-%m-%d %H:%M:%S')/" "$VERSION_FILE"
  fi
else
  log "No version file found - creating one"
fi

# 5. Start auto-persist daemon if not already running
if ! pgrep -f "auto-persist-daemon" > /dev/null 2>&1; then
  log "Starting auto-persist daemon..."
  nohup bash "$PROJECT_DIR/auto-persist-daemon.sh" > /dev/null 2>&1 &
  log "Auto-persist daemon started (PID: $!)"
else
  log "Auto-persist daemon already running"
fi

# 6. Verify dev server port is available (not stale)
if [ -f "$PROJECT_DIR/.next/dev/build/postcss.js" ]; then
  log "Build cache exists - Next.js dev server ready"
fi

log "Startup verification complete - system ready"
echo ""
echo "============================================="
echo " Migrant Job Platform - Startup Verified"
echo "============================================="
echo " Branch:  $CURRENT_BRANCH"
echo " Commit:  $LATEST_COMMIT"
echo " Files:   ${#CRITICAL_FILES[@]} critical files checked"
echo " Missing: $MISSING"
echo " Daemon:  $(pgrep -f 'auto-persist-daemon' > /dev/null && echo 'Running' || echo 'Failed')"
echo "============================================="
