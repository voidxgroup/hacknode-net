#!/usr/bin/env bash
set -euo pipefail

# Periodically syncs HackNode's daily AI crawler Nginx map rules and safely reloads Nginx.
# Usage: sudo PRESET=training ./sync-ai-bots.sh

PRESET="${PRESET:-training}" # "training" (allows AI search) or "all"
TARGET="${TARGET:-/etc/nginx/conf.d/hacknode-ai-bots.conf}"
TMP_FILE="$(mktemp)"
BACKUP_FILE="${TARGET}.bak"

cleanup() {
  rm -f "${TMP_FILE}"
}
trap cleanup EXIT

curl -fsSL "https://hacknode.net/v1/ai-bots/rules?format=nginx&preset=${PRESET}" -o "${TMP_FILE}"

if ! grep -q "block_ai_bot" "${TMP_FILE}"; then
  echo "[hacknode] Downloaded payload did not contain expected map block; aborting." >&2
  exit 1
fi

if [ -f "${TARGET}" ]; then
  cp "${TARGET}" "${BACKUP_FILE}"
fi

install -m 0644 "${TMP_FILE}" "${TARGET}"

if nginx -t >/dev/null 2>&1; then
  nginx -s reload
  echo "[hacknode] Updated ${TARGET} (preset=${PRESET}) and reloaded Nginx."
else
  echo "[hacknode] nginx -t failed; restoring previous config." >&2
  if [ -f "${BACKUP_FILE}" ]; then
    mv "${BACKUP_FILE}" "${TARGET}"
  else
    rm -f "${TARGET}"
  fi
  exit 1
fi
