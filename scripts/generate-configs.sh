#!/usr/bin/env bash
#
# Generate nginx.conf and individual Surge scripts from shared/responses.json.
# Requires: jq
#
# Usage: ./scripts/generate-configs.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"
RESPONSES="$ROOT_DIR/shared/responses.json"

if ! command -v jq &>/dev/null; then
  echo "Error: jq is required but not installed." >&2
  exit 1
fi

# --- Generate individual Surge scripts ---

generate_surge_script() {
  local key="$1"
  local output="$2"
  local payload
  payload=$(jq -c ".${key}.response" "$RESPONSES")

  cat > "$output" <<'HEADER'
// Auto-generated from shared/responses.json — do not edit directly.
// Run ./scripts/generate-configs.sh to regenerate.

HEADER
  echo "var obj = ${payload};" >> "$output"
  echo "" >> "$output"
  # shellcheck disable=SC2016
  echo '$done({ body: JSON.stringify(obj), status: 200 });' >> "$output"
  echo "  Generated $output"
}

echo "Generating Surge scripts..."
generate_surge_script "validate" "$ROOT_DIR/Surge/emby-adr-v.js"
generate_surge_script "validateDevice" "$ROOT_DIR/Surge/emby-adr-vD.js"
generate_surge_script "getStatus" "$ROOT_DIR/Surge/emby-adr-gS.js"

# --- Generate nginx.conf ---

echo "Generating nginx.conf..."

VALIDATE_DEVICE=$(jq -c '.validateDevice.response' "$RESPONSES")
VALIDATE=$(jq -c '.validate.response' "$RESPONSES")
GET_STATUS=$(jq -c '.getStatus.response' "$RESPONSES")

cat > "$ROOT_DIR/nginx.conf" <<NGINX

server {

    listen 443 ssl;
    server_name mb3admin.com;

    ssl_certificate /cracks/ssl/root.crt;
    ssl_certificate_key /cracks/ssl/root.key;

    ssl_session_timeout 5m;
    ssl_protocols TLSv1 TLSv1.1 TLSv1.2;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:HIGH:!aNULL:!MD5:!RC4:!DHE;
    ssl_prefer_server_ciphers on;
    
    add_header Access-Control-Allow-Origin *;
    add_header Access-Control-Allow-Headers *;
    add_header Access-Control-Allow-Method *;
    add_header Access-Control-Allow-Credentials true;

    location /admin/service/registration/validateDevice {
        default_type application/json;
        return 200 '${VALIDATE_DEVICE}';
    }

    location /admin/service/registration/validate {
        default_type application/json;
        return 200 '${VALIDATE}';
    }
    location /admin/service/registration/getStatus {
        default_type application/json;
        return 200 '${GET_STATUS}';
    }

}
NGINX

echo "  Generated nginx.conf"
echo "Done."
