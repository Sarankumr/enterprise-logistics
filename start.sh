#!/usr/bin/env bash
# =============================================================================
# Enterprise Logistics Platform — Unified Dev Runner
# Starts Backend (port 5001) and Frontend (port 3000) together.
# Usage:
#   ./start.sh            # Run backend + frontend
#   ./start.sh --mobile   # Run backend + frontend + mobile app (Expo)
#   ./start.sh --all      # Alias for --mobile
# =============================================================================

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/logistics-backend"
FRONTEND_DIR="$ROOT_DIR/logistics-frontend"
CUSTOMER_DIR="$ROOT_DIR/logistics-customer-app"
VENDOR_DIR="$ROOT_DIR/logistics-vendor-app"
MOBILE_DIR="$ROOT_DIR/logistics-mobile"

RUN_MOBILE=false
RUN_ALL=false
for arg in "$@"; do
  case "$arg" in
    --all) RUN_ALL=true ;;
    --mobile) RUN_MOBILE=true ;;
    -h|--help)
      echo "Usage: ./start.sh [--all | --mobile]"
      echo "  (default)  Start backend (5001) and frontend (3000)"
      echo "  --all      Start backend (5001), frontend (3000), customer app (8089), and vendor app (8090)"
      echo "  --mobile   Start backend (5001), frontend (3000), and single white-label mobile app (8088)"
      exit 0
      ;;
  esac
done

# Prefer Node 22 from nvm if installed (required for Expo SDK 58)
NODE22_BIN="$(ls -d "$HOME/.nvm/versions/node"/v22.*/bin 2>/dev/null | sort -V | tail -n 1 || true)"
if [ -n "$NODE22_BIN" ]; then
  EXPO_PATH="$NODE22_BIN:$PATH"
else
  EXPO_PATH="$PATH"
fi

# Colors
BLUE="\033[0;34m"
GREEN="\033[0;32m"
MAGENTA="\033[0;35m"
YELLOW="\033[0;33m"
RED="\033[0;31m"
BOLD="\033[1m"
RESET="\033[0m"

PIDS=()

# Trap cleanup kills child process groups cleanly
cleanup() {
  echo ""
  echo -e "${YELLOW}Shutting down Enterprise Logistics services...${RESET}"
  for pid in "${PIDS[@]:-}"; do
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      kill -TERM "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    fi
  done
  # Also clean up direct child processes of this shell
  pkill -P $$ 2>/dev/null || true
  wait 2>/dev/null || true
  echo -e "${GREEN}All services stopped cleanly.${RESET}"
}

trap cleanup INT TERM EXIT

# Detect package manager helper
run_install() {
  local dir="$1"
  if [ -f "$dir/yarn.lock" ] && command -v yarn >/dev/null 2>&1 && yarn --version >/dev/null 2>&1; then
    (cd "$dir" && yarn install)
  else
    (cd "$dir" && npm install)
  fi
}

use_yarn_ok() {
  [ -f "$1/yarn.lock" ] && command -v yarn >/dev/null 2>&1 && [ -r "$HOME/.yarnrc" -o ! -e "$HOME/.yarnrc" ] && yarn --version >/dev/null 2>&1
}

# Read configured ports from env files
BACKEND_PORT=5001
if [ -f "$BACKEND_DIR/.env" ]; then
  env_port="$(grep -E '^PORT=' "$BACKEND_DIR/.env" | head -n1 | cut -d'=' -f2 | tr -d '"' | tr -d "'" | tr -d '[:space:]')"
  [ -n "$env_port" ] && BACKEND_PORT="$env_port"
fi
FRONTEND_PORT=3000

echo -e "${BOLD}==========================================================${RESET}"
echo -e "${BOLD}  Enterprise Logistics Platform — Local Dev Launcher${RESET}"
echo -e "${BOLD}==========================================================${RESET}"
echo -e "  Backend API : ${BLUE}http://localhost:${BACKEND_PORT}/api/v1${RESET}"
echo -e "  Swagger Docs: ${BLUE}http://localhost:${BACKEND_PORT}/api/docs${RESET}"
echo -e "  Health Check: ${BLUE}http://localhost:${BACKEND_PORT}/health${RESET}"
echo -e "  Frontend Web: ${GREEN}http://localhost:${FRONTEND_PORT}${RESET}"
if [ "$RUN_ALL" = true ]; then
  echo -e "  Customer App: ${MAGENTA}exp://localhost:8089 (logistics-customer-app)${RESET}"
  echo -e "  Vendor App  : ${YELLOW}exp://localhost:8090 (logistics-vendor-app)${RESET}"
elif [ "$RUN_MOBILE" = true ]; then
  echo -e "  Mobile App  : ${MAGENTA}exp://localhost:8088 (logistics-mobile)${RESET}"
fi
echo -e "${BOLD}==========================================================${RESET}"

# Check PostgreSQL availability (non-fatal warning)
if command -v pg_isready >/dev/null 2>&1; then
  if ! pg_isready -q 2>/dev/null; then
    echo -e "${YELLOW}[WARN] PostgreSQL does not appear to be running on localhost:5432.${RESET}"
    echo -e "${YELLOW}       API routes requiring DB access will fail until PostgreSQL is started.${RESET}"
  fi
fi

# Warn if ports are already in use
for port_info in "$BACKEND_PORT:Backend" "$FRONTEND_PORT:Frontend"; do
  port="${port_info%%:*}"
  label="${port_info##*:}"
  if command -v lsof >/dev/null 2>&1 && lsof -iTCP:"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${RED}[WARN] Port ${port} (${label}) is already in use!${RESET}"
  fi
done

# Ensure dependencies exist
if [ ! -d "$BACKEND_DIR/node_modules" ]; then
  echo -e "${BLUE}[BACKEND] Installing dependencies...${RESET}"
  run_install "$BACKEND_DIR"
fi

if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  echo -e "${GREEN}[FRONTEND] Installing dependencies...${RESET}"
  run_install "$FRONTEND_DIR"
fi

if [ "$RUN_MOBILE" = true ] && [ ! -d "$MOBILE_DIR/node_modules" ]; then
  echo -e "${MAGENTA}[MOBILE] Installing dependencies...${RESET}"
  run_install "$MOBILE_DIR"
fi

# Start Backend
(
  cd "$BACKEND_DIR"
  if use_yarn_ok "$BACKEND_DIR"; then
    exec yarn dev
  else
    exec npm run dev
  fi
) > >(sed -u "s/^/$(printf "${BLUE}[BACKEND]${RESET} ")/") 2>&1 &
PIDS+=($!)

# Start Frontend
(
  cd "$FRONTEND_DIR"
  if use_yarn_ok "$FRONTEND_DIR"; then
    exec yarn dev
  else
    exec npm run dev
  fi
) > >(sed -u "s/^/$(printf "${GREEN}[FRONTEND]${RESET} ")/") 2>&1 &
PIDS+=($!)

# Optionally start Customer + Vendor Apps (--all) or single White-Label App (--mobile)
if [ "$RUN_ALL" = true ]; then
  (
    export PATH="$EXPO_PATH"
    cd "$CUSTOMER_DIR"
    exec npx expo start --port 8089
  ) > >(sed -u "s/^/$(printf "${MAGENTA}[CUSTOMER]${RESET} ")/") 2>&1 &
  PIDS+=($!)

  (
    export PATH="$EXPO_PATH"
    cd "$VENDOR_DIR"
    exec npx expo start --port 8090
  ) > >(sed -u "s/^/$(printf "${YELLOW}[VENDOR]${RESET} ")/") 2>&1 &
  PIDS+=($!)
elif [ "$RUN_MOBILE" = true ]; then
  (
    export PATH="$EXPO_PATH"
    cd "$MOBILE_DIR"
    exec npx expo start --port 8088
  ) > >(sed -u "s/^/$(printf "${MAGENTA}[MOBILE]${RESET} ")/") 2>&1 &
  PIDS+=($!)
fi

echo -e "${BOLD}Press Ctrl+C to stop all services.${RESET}"
wait
