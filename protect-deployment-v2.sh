#!/bin/bash
# =============================================
# Production Deployment Protection System v2.0
# =============================================
PROJECT_DIR="/home/z/my-project"
LOG_FILE="$PROJECT_DIR/deployment-protection.log"
FINGERPRINT_FILE="$PROJECT_DIR/.deployment-fingerprint"
VERSION_FILE="$PROJECT_DIR/.production-version"
AUTO_COMMIT_SCRIPT="$PROJECT_DIR/auto-commit.sh"
SNAPSHOT_DIR="$PROJECT_DIR/.production-snapshots"
PRODUCTION_VERSION="2.0.0"
PRODUCTION_TAG="v2.0.0-stable"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

CRITICAL_FILES=(
  "src/app/page.tsx"
  "src/app/layout.tsx"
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
  "package.json"
  "next.config.ts"
  "tsconfig.json"
  "tailwind.config.ts"
)

create_auto_commit_script() {
  cat > "$AUTO_COMMIT_SCRIPT" << 'AUTOCOMMIT'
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
AUTOCOMMIT
  chmod +x "$AUTO_COMMIT_SCRIPT"
}

create_fingerprint() {
  cd "$PROJECT_DIR" || return 1
  find src/ -type f \( -name "*.tsx" -o -name "*.ts" \) | sort | xargs md5sum 2>/dev/null > "$FINGERPRINT_FILE"
  md5sum package.json next.config.ts tsconfig.json tailwind.config.ts 2>/dev/null >> "$FINGERPRINT_FILE"
  echo "Fingerprint created with $(wc -l < "$FINGERPRINT_FILE") entries"
}

check_fingerprint() {
  cd "$PROJECT_DIR" || return 1
  if [ ! -f "$FINGERPRINT_FILE" ]; then
    create_fingerprint
    return 0
  fi
  CURRENT=$(mktemp)
  find src/ -type f \( -name "*.tsx" -o -name "*.ts" \) | sort | xargs md5sum 2>/dev/null > "$CURRENT"
  md5sum package.json next.config.ts tsconfig.json tailwind.config.ts 2>/dev/null >> "$CURRENT"
  DIFF=$(diff "$FINGERPRINT_FILE" "$CURRENT" | wc -l)
  rm -f "$CURRENT"
  if [ "$DIFF" -eq 0 ]; then
    echo "OK: No unexpected changes detected"
    return 0
  else
    echo "WARNING: $DIFF lines of difference detected in source fingerprint"
    return 1
  fi
}

create_version_file() {
  cat > "$VERSION_FILE" << EOF
# Production Version Tracking - DO NOT MODIFY
version=${PRODUCTION_VERSION}
tag=${PRODUCTION_TAG}
created=$(date '+%Y-%m-%d %H:%M:%S')
commit=$(git rev-parse HEAD 2>/dev/null || echo "unknown")
branch=main
total_commits=$(git log --oneline 2>/dev/null | wc -l)
source_files=$(find src/ -type f \( -name "*.tsx" -o -name "*.ts" \) 2>/dev/null | wc -l)
modules=candidate,recruiter,training,visa,ticketing,admin,doctor
features=healthcare,remittance,bmet,smart-card,returnee-registry
last_verified=$(date '+%Y-%m-%d %H:%M:%S')
EOF
}

create_git_hooks() {
  cat > "$PROJECT_DIR/.git/hooks/pre-rebase" << 'HOOK'
#!/bin/bash
BRANCH="$1"
if [ "$BRANCH" = "main" ]; then
  echo "ERROR: Rebasing on main branch is not allowed to protect production."
  exit 1
fi
HOOK
  chmod +x "$PROJECT_DIR/.git/hooks/pre-rebase"

  cat > "$PROJECT_DIR/.git/hooks/pre-commit" << 'HOOK'
#!/bin/bash
PROJECT_DIR="/home/z/my-project"
VERSION_FILE="$PROJECT_DIR/.production-version"
if [ -f "$VERSION_FILE" ]; then
  sed -i "s/^last_verified=.*/last_verified=$(date '+%Y-%m-%d %H:%M:%S')/" "$VERSION_FILE" 2>/dev/null
  git add "$VERSION_FILE" 2>/dev/null
fi
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Pre-commit hook: committing changes" >> "$PROJECT_DIR/deployment-protection.log"
HOOK
  chmod +x "$PROJECT_DIR/.git/hooks/pre-commit"

  cat > "$PROJECT_DIR/.git/hooks/post-checkout" << 'HOOK'
#!/bin/bash
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Git checkout: HEAD changed from $1 to $2 (branch: $3)" >> "/home/z/my-project/deployment-protection.log"
HOOK
  chmod +x "$PROJECT_DIR/.git/hooks/post-checkout"

  log "Git hooks installed (pre-rebase, pre-commit, post-checkout)"
}

create_snapshot() {
  mkdir -p "$SNAPSHOT_DIR"
  SNAPSHOT_NAME="snapshot-$(date '+%Y%m%d-%H%M%S')"
  SNAPSHOT_PATH="$SNAPSHOT_DIR/$SNAPSHOT_NAME"
  log "Creating production snapshot: $SNAPSHOT_NAME"
  git rev-parse HEAD > "$SNAPSHOT_PATH-commit" 2>/dev/null
  git log --oneline -20 > "$SNAPSHOT_PATH-log" 2>/dev/null
  find src/ -type f \( -name "*.tsx" -o -name "*.ts" \) | sort > "$SNAPSHOT_PATH-files"
  cp "$FINGERPRINT_FILE" "$SNAPSHOT_PATH-fingerprint" 2>/dev/null
  cp "$VERSION_FILE" "$SNAPSHOT_PATH-version" 2>/dev/null
  git tag -a "$PRODUCTION_TAG-$(date '+%Y%m%d%H%M%S')" -m "Production snapshot at $(date '+%Y-%m-%d %H:%M:%S')" 2>/dev/null
  log "Snapshot created: $SNAPSHOT_NAME"
  echo "Snapshot created: $SNAPSHOT_NAME"
}

verify_build() {
  log "Verifying build integrity..."
  cd "$PROJECT_DIR" || return 1
  local ERRORS=0
  local MISSING=0
  for file in "${CRITICAL_FILES[@]}"; do
    if [ ! -f "$PROJECT_DIR/$file" ]; then
      log "MISSING: $file"
      MISSING=$((MISSING + 1))
    fi
  done
  if [ "$MISSING" -eq 0 ]; then
    log "All ${#CRITICAL_FILES[@]} critical files verified"
    echo "  [OK] All ${#CRITICAL_FILES[@]} critical files present"
  else
    log "CRITICAL: $MISSING files missing!"
    echo "  [FAIL] $MISSING files missing!"
    ERRORS=$((ERRORS + 1))
  fi
  UNCOMMITTED=$(git status --porcelain | wc -l)
  if [ "$UNCOMMITTED" -gt 0 ]; then
    git add -A
    git commit -m "protection: auto-commit $UNCOMMITTED changes during verify"
    echo "  [FIXED] Committed $UNCOMMITTED uncommitted changes"
  else
    echo "  [OK] All changes are committed"
  fi
  CURRENT_BRANCH=$(git branch --show-current)
  if [ "$CURRENT_BRANCH" = "main" ]; then
    echo "  [OK] On main branch"
  else
    echo "  [WARN] Not on main branch (current: $CURRENT_BRANCH)"
    ERRORS=$((ERRORS + 1))
  fi
  check_fingerprint
  if pgrep -f "next dev" > /dev/null 2>&1; then
    echo "  [OK] Dev server is running"
  else
    echo "  [WARN] Dev server is not running"
  fi
  if pgrep -f "auto-persist-daemon" > /dev/null 2>&1; then
    echo "  [OK] Auto-persist daemon is running"
  else
    echo "  [WARN] Auto-persist daemon is not running"
  fi
  local REQUIRED_MODULES=("candidate" "recruiter" "training" "visa" "ticketing" "admin" "remittance" "healthcare")
  for module in "${REQUIRED_MODULES[@]}"; do
    if [ -f "src/components/modules/${module}-dashboard.tsx" ]; then
      echo "  [OK] Module: $module"
    else
      echo "  [FAIL] Module missing: $module"
      ERRORS=$((ERRORS + 1))
    fi
  done
  if [ -f "$VERSION_FILE" ]; then
    sed -i "s/^last_verified=.*/last_verified=$(date '+%Y-%m-%d %H:%M:%S')/" "$VERSION_FILE"
  fi
  log "Build verification complete (errors: $ERRORS)"
  if [ "$ERRORS" -eq 0 ]; then
    echo ""
    echo "  ========================================"
    echo "  ALL CHECKS PASSED - System is healthy"
    echo "  ========================================"
    return 0
  else
    echo ""
    echo "  ========================================"
    echo "  ISSUES DETECTED - Please review above"
    echo "  ========================================"
    return 1
  fi
}

rollback_guard() {
  cd "$PROJECT_DIR" || return 1
  log "Running rollback guard check..."
  local CURRENT_HEAD=$(git rev-parse HEAD)
  if [ -f "$VERSION_FILE" ]; then
    local RECORDED_COMMIT=$(grep "^commit=" "$VERSION_FILE" | cut -d= -f2)
    if [ -n "$RECORDED_COMMIT" ] && [ "$CURRENT_HEAD" != "$RECORDED_COMMIT" ]; then
      local IS_ANCESTOR=$(git merge-base --is-ancestor "$CURRENT_HEAD" "$RECORDED_COMMIT" 2>/dev/null && echo "yes" || echo "no")
      if [ "$IS_ANCESTOR" = "yes" ]; then
        log "ROLLBACK DETECTED! Current HEAD ($CURRENT_HEAD) is behind recorded commit ($RECORDED_COMMIT)"
        echo "WARNING: Rollback detected!"
      fi
    fi
  fi
  create_version_file
  log "Rollback guard: version file updated to current HEAD ($CURRENT_HEAD)"
  echo "Rollback guard: OK (HEAD = $CURRENT_HEAD)"
}

install_cron() {
  if crontab -l 2>/dev/null | grep -q "auto-commit.sh"; then
    echo "Auto-commit cron job already installed"
    return 0
  fi
  (crontab -l 2>/dev/null; echo "*/5 * * * * $AUTO_COMMIT_SCRIPT") | crontab -
  log "Auto-commit cron job installed (every 5 minutes)"
  echo "Auto-commit cron job installed"
}

uninstall_cron() {
  crontab -l 2>/dev/null | grep -v "auto-commit.sh" | crontab -
  log "Auto-commit cron job removed"
  echo "Auto-commit cron job removed"
}

start_daemon() {
  pkill -f "auto-persist-daemon" 2>/dev/null
  sleep 1
  nohup bash "$PROJECT_DIR/auto-persist-daemon-v2.sh" > /dev/null 2>&1 &
  log "Auto-persist daemon started (PID: $!)"
  echo "Auto-persist daemon started (PID: $!)"
}

case "${1:-status}" in
  install)
    echo ""
    echo "============================================="
    echo " Installing Production Protection System v2.0"
    echo "============================================="
    echo ""
    CHANGED=$(git status --porcelain | wc -l)
    if [ "$CHANGED" -gt 0 ]; then
      git add -A
      git commit -m "pre-protection: commit $CHANGED changes before installing protection"
      log "Pre-install commit: $CHANGED files"
    fi
    create_auto_commit_script
    create_fingerprint
    create_version_file
    create_git_hooks
    install_cron
    start_daemon
    git tag -f -a "$PRODUCTION_TAG" -m "Production stable release $PRODUCTION_VERSION at $(date '+%Y-%m-%d %H:%M:%S')" 2>/dev/null
    log "Production tag created: $PRODUCTION_TAG"
    create_snapshot
    verify_build
    log "Production protection system v2.0 installed"
    echo ""
    echo "============================================="
    echo " Production Protection ACTIVE"
    echo "============================================="
    echo " Version:     $PRODUCTION_VERSION"
    echo " Tag:         $PRODUCTION_TAG"
    echo " Branch:      main"
    echo " Auto-commit: Every 5 minutes"
    echo " Daemon:      Running"
    echo " Hooks:       pre-rebase, pre-commit, post-checkout"
    echo " Fingerprint: $(wc -l < "$FINGERPRINT_FILE") files tracked"
    echo "============================================="
    ;;
  uninstall)
    uninstall_cron
    pkill -f "auto-persist-daemon" 2>/dev/null
    rm -f "$FINGERPRINT_FILE" "$VERSION_FILE"
    rm -rf "$SNAPSHOT_DIR"
    rm -f "$PROJECT_DIR/.git/hooks/pre-rebase" "$PROJECT_DIR/.git/hooks/pre-commit" "$PROJECT_DIR/.git/hooks/post-checkout"
    log "Deployment protection removed"
    echo "Deployment protection removed"
    ;;
  status)
    echo ""
    echo "============================================="
    echo " Production Protection Status"
    echo "============================================="
    echo " Project:       $PROJECT_DIR"
    echo " Version:       $PRODUCTION_VERSION"
    echo " Tag:           $PRODUCTION_TAG"
    echo " Git Branch:    $(git branch --show-current)"
    echo " Git Commits:   $(git log --oneline | wc -l)"
    echo " HEAD:          $(git rev-parse --short HEAD)"
    echo " Uncommitted:   $(git status --porcelain | wc -l) files"
    echo " Fingerprint:   $([ -f "$FINGERPRINT_FILE" ] && echo "Present ($(wc -l < "$FINGERPRINT_FILE") files)" || echo 'Missing')"
    echo " Version File:  $([ -f "$VERSION_FILE" ] && echo 'Present' || echo 'Missing')"
    echo " Auto-commit:   $([ -f "$AUTO_COMMIT_SCRIPT" ] && echo 'Present' || echo 'Missing')"
    echo " Cron Job:      $(crontab -l 2>/dev/null | grep -c 'auto-commit.sh' || echo '0') installed"
    echo " Daemon:        $(pgrep -f 'auto-persist-daemon' > /dev/null && echo 'Running' || echo 'Stopped')"
    echo " Dev Server:    $(pgrep -f 'next dev' > /dev/null && echo 'Running' || echo 'Stopped')"
    echo " Git Hooks:     $([ -f .git/hooks/pre-rebase ] && echo 'pre-rebase ' || echo '')$([ -f .git/hooks/pre-commit ] && echo 'pre-commit ' || echo '')$([ -f .git/hooks/post-checkout ] && echo 'post-checkout' || echo '')"
    echo " Log:           $([ -f "$LOG_FILE" ] && echo "Present ($(wc -l < "$LOG_FILE") entries)" || echo 'Missing')"
    echo " Source Files:  $(find src/ -type f \( -name '*.tsx' -o -name '*.ts' \) 2>/dev/null | wc -l)"
    echo " Modules:       $(ls -1 src/components/modules/*.tsx 2>/dev/null | wc -l)"
    if [ -f "$LOG_FILE" ]; then
      echo ""
      echo " Last 5 log entries:"
      tail -5 "$LOG_FILE" | sed 's/^/   /'
    fi
    echo "============================================="
    ;;
  verify)
    echo ""
    echo "Running full build verification..."
    echo ""
    verify_build
    ;;
  commit)
    cd "$PROJECT_DIR" || exit 1
    CHANGED=$(git status --porcelain | wc -l)
    if [ "$CHANGED" -gt 0 ]; then
      git add -A
      git commit -m "manual-persist: $CHANGED files at $(date '+%Y-%m-%d %H:%M:%S')"
      log "Manual commit: $CHANGED files"
      echo "Committed $CHANGED changes"
    else
      echo "No changes to commit"
    fi
    ;;
  log)
    if [ -f "$LOG_FILE" ]; then
      tail -30 "$LOG_FILE"
    else
      echo "No log entries yet"
    fi
    ;;
  fingerprint)
    create_fingerprint
    ;;
  snapshot)
    create_snapshot
    ;;
  rollback-guard)
    rollback_guard
    ;;
  daemon)
    start_daemon
    ;;
  *)
    echo "Usage: $0 {install|uninstall|status|verify|commit|log|fingerprint|snapshot|rollback-guard|daemon}"
    exit 1
    ;;
esac
