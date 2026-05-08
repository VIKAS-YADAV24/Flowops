#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://localhost:8080}"
LOGIN_USER="${LOGIN_USER:-admin}"
LOGIN_PASS="${LOGIN_PASS:-admin123}"

if ! command -v curl >/dev/null 2>&1; then
  echo "ERROR: curl is required" >&2
  exit 1
fi

echo "[1/6] Checking backend reachability: ${BASE_URL}"
if ! curl -sS --max-time 10 "${BASE_URL}/api/auth/me" -o /tmp/ws_me_body.txt -w "%{http_code}" >/tmp/ws_me_code.txt; then
  echo "ERROR: backend is not reachable at ${BASE_URL}" >&2
  exit 1
fi
ME_CODE="$(cat /tmp/ws_me_code.txt)"
if [[ "${ME_CODE}" != "401" ]]; then
  echo "ERROR: expected 401 for unauthenticated /api/auth/me, got ${ME_CODE}" >&2
  exit 1
fi
echo "  OK: unauthenticated auth check returned 401"

echo "[2/6] Logging in with demo credentials (${LOGIN_USER})"
LOGIN_CODE="$(curl -sS --max-time 10 -o /tmp/ws_login_body.json -w "%{http_code}" \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"${LOGIN_USER}\",\"password\":\"${LOGIN_PASS}\"}" \
  "${BASE_URL}/api/auth/login")"
if [[ "${LOGIN_CODE}" != "200" ]]; then
  echo "ERROR: login failed with status ${LOGIN_CODE}" >&2
  head -c 400 /tmp/ws_login_body.json || true
  echo
  exit 1
fi
TOKEN="$(sed -n 's/.*"token":"\([^"]*\)".*/\1/p' /tmp/ws_login_body.json)"
if [[ -z "${TOKEN}" ]]; then
  echo "ERROR: login succeeded but token was not found" >&2
  head -c 400 /tmp/ws_login_body.json || true
  echo
  exit 1
fi
echo "  OK: login succeeded (token length: ${#TOKEN})"

echo "[3/6] Fetching current user profile"
ME_AUTH_CODE="$(curl -sS --max-time 10 -o /tmp/ws_me_auth_body.json -w "%{http_code}" \
  -H "Authorization: Bearer ${TOKEN}" \
  "${BASE_URL}/api/auth/me")"
if [[ "${ME_AUTH_CODE}" != "200" ]]; then
  echo "ERROR: /api/auth/me with token failed (${ME_AUTH_CODE})" >&2
  head -c 400 /tmp/ws_me_auth_body.json || true
  echo
  exit 1
fi
echo "  OK: authenticated /api/auth/me returned 200"

echo "[4/6] Fetching workflows"
WF_CODE="$(curl -sS --max-time 10 -o /tmp/ws_workflows_body.json -w "%{http_code}" \
  -H "Authorization: Bearer ${TOKEN}" \
  "${BASE_URL}/api/workflows")"
if [[ "${WF_CODE}" != "200" ]]; then
  echo "ERROR: /api/workflows failed (${WF_CODE})" >&2
  head -c 400 /tmp/ws_workflows_body.json || true
  echo
  exit 1
fi
echo "  OK: workflows endpoint returned 200"

echo "[5/6] Fetching tasks"
TASK_CODE="$(curl -sS --max-time 10 -o /tmp/ws_tasks_body.json -w "%{http_code}" \
  -H "Authorization: Bearer ${TOKEN}" \
  "${BASE_URL}/api/tasks")"
if [[ "${TASK_CODE}" != "200" ]]; then
  echo "ERROR: /api/tasks failed (${TASK_CODE})" >&2
  head -c 400 /tmp/ws_tasks_body.json || true
  echo
  exit 1
fi
echo "  OK: tasks endpoint returned 200"

echo "[6/6] Fetching notifications"
NOTIF_CODE="$(curl -sS --max-time 10 -o /tmp/ws_notifications_body.json -w "%{http_code}" \
  -H "Authorization: Bearer ${TOKEN}" \
  "${BASE_URL}/api/notifications")"
if [[ "${NOTIF_CODE}" != "200" ]]; then
  echo "ERROR: /api/notifications failed (${NOTIF_CODE})" >&2
  head -c 400 /tmp/ws_notifications_body.json || true
  echo
  exit 1
fi
echo "  OK: notifications endpoint returned 200"

echo
echo "Smoke test passed for ${BASE_URL}"
