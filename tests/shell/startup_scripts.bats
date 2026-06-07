#!/usr/bin/env bats

# Tests for startup shell scripts
# These test the script logic without requiring root or container environment

REPO_ROOT="$(cd "$(dirname "$BATS_TEST_FILENAME")/../.." && pwd)"

# --- 30-config ---

@test "30-config: script exists and is executable-compatible" {
  [ -f "$REPO_ROOT/startup/30-config" ]
}

@test "30-config: creates /data and /transcode directories" {
  # Extract mkdir command and verify target directories
  grep -q "mkdir -p" "$REPO_ROOT/startup/30-config"
  grep -q "/data" "$REPO_ROOT/startup/30-config"
  grep -q "/transcode" "$REPO_ROOT/startup/30-config"
}

@test "30-config: sets ownership to abc:abc" {
  grep -q "chown abc:abc" "$REPO_ROOT/startup/30-config"
}

# --- 30-config-hosts ---

@test "30-config-hosts: script exists" {
  [ -f "$REPO_ROOT/startup/30-config-hosts" ]
}

@test "30-config-hosts: redirects mb3admin.com to localhost IPv4" {
  grep -q "127.0.0.1 mb3admin.com" "$REPO_ROOT/startup/30-config-hosts"
}

@test "30-config-hosts: redirects mb3admin.com to localhost IPv6" {
  grep -q "::1 mb3admin.com" "$REPO_ROOT/startup/30-config-hosts"
}

@test "30-config-hosts: appends to /etc/hosts (not overwrites)" {
  grep -q ">>" "$REPO_ROOT/startup/30-config-hosts"
  # Ensure it doesn't use > (overwrite) for hosts entries
  ! grep -E "echo.*mb3admin.*[^>]>[^>]" "$REPO_ROOT/startup/30-config-hosts"
}

# --- 30-update-certificates ---

@test "30-update-certificates: script exists" {
  [ -f "$REPO_ROOT/startup/30-update-certificates" ]
}

@test "30-update-certificates: references root.crt certificate" {
  grep -q "root.crt" "$REPO_ROOT/startup/30-update-certificates"
}

@test "30-update-certificates: copies cert to ca-certificates directory" {
  grep -q "/usr/share/ca-certificates" "$REPO_ROOT/startup/30-update-certificates"
}

@test "30-update-certificates: appends cert to emby's ca-certificates bundle" {
  grep -q "/app/emby/etc/ssl/certs/ca-certificates.crt" "$REPO_ROOT/startup/30-update-certificates"
}

@test "30-update-certificates: calls dpkg-reconfigure" {
  grep -q "dpkg-reconfigure ca-certificates" "$REPO_ROOT/startup/30-update-certificates"
}

# --- 40-gid-video ---

@test "40-gid-video: script exists" {
  [ -f "$REPO_ROOT/startup/40-gid-video" ]
}

@test "40-gid-video: searches for device files in /dev/dri /dev/dvb /dev/vchiq" {
  grep -q "/dev/dri" "$REPO_ROOT/startup/40-gid-video"
  grep -q "/dev/dvb" "$REPO_ROOT/startup/40-gid-video"
  grep -q "/dev/vchiq" "$REPO_ROOT/startup/40-gid-video"
}

@test "40-gid-video: uses stat to get group ID" {
  grep -q "stat -c '%g'" "$REPO_ROOT/startup/40-gid-video"
}

@test "40-gid-video: adds user abc to video group" {
  grep -q "usermod -a -G" "$REPO_ROOT/startup/40-gid-video"
  grep -q "abc" "$REPO_ROOT/startup/40-gid-video"
}

@test "40-gid-video: handles Pi libs (openmax)" {
  grep -q "/opt/vc/lib" "$REPO_ROOT/startup/40-gid-video"
  grep -q "00-vmcs.conf" "$REPO_ROOT/startup/40-gid-video"
}

@test "40-gid-video: runs ldconfig for Pi libs" {
  grep -q "ldconfig" "$REPO_ROOT/startup/40-gid-video"
}

# --- 50-nginx-start ---

@test "50-nginx-start: script exists" {
  [ -f "$REPO_ROOT/startup/50-nginx-start" ]
}

@test "50-nginx-start: starts nginx" {
  grep -q "^nginx$" "$REPO_ROOT/startup/50-nginx-start"
}

@test "50-nginx-start: tests validate endpoint" {
  grep -q "https://mb3admin.com/admin/service/registration/validate" "$REPO_ROOT/startup/50-nginx-start"
}

@test "50-nginx-start: tests validateDevice endpoint" {
  grep -q "https://mb3admin.com/admin/service/registration/validateDevice" "$REPO_ROOT/startup/50-nginx-start"
}

@test "50-nginx-start: tests getStatus endpoint" {
  grep -q "https://mb3admin.com/admin/service/registration/getStatus" "$REPO_ROOT/startup/50-nginx-start"
}

@test "50-nginx-start: uses POST method for endpoint tests" {
  # All curl calls should use POST
  local post_count=$(grep -c "\-X POST" "$REPO_ROOT/startup/50-nginx-start")
  [ "$post_count" -eq 3 ]
}

# --- emby/run ---

@test "emby/run: script exists" {
  [ -f "$REPO_ROOT/emby/run" ]
}

@test "emby/run: sets default UMASK to 022" {
  grep -q "UMASK_SET:-022" "$REPO_ROOT/emby/run"
}

@test "emby/run: sets LD_LIBRARY_PATH" {
  grep -q "LD_LIBRARY_PATH" "$REPO_ROOT/emby/run"
}

@test "emby/run: sets FONTCONFIG_PATH" {
  grep -q "FONTCONFIG_PATH" "$REPO_ROOT/emby/run"
}

@test "emby/run: sets SSL_CERT_FILE" {
  grep -q "SSL_CERT_FILE" "$REPO_ROOT/emby/run"
}

@test "emby/run: conditionally sets LIBVA_DRIVERS_PATH for x86_64" {
  grep -q "x86_64-linux-gnu" "$REPO_ROOT/emby/run"
  grep -q "LIBVA_DRIVERS_PATH" "$REPO_ROOT/emby/run"
}

@test "emby/run: executes EmbyServer with s6-setuidgid abc" {
  grep -q "s6-setuidgid abc /app/emby/EmbyServer" "$REPO_ROOT/emby/run"
}

@test "emby/run: configures programdata in /config" {
  grep -q "\-programdata /config" "$REPO_ROOT/emby/run"
}

@test "emby/run: sets restart exit code to 3" {
  grep -q "\-restartexitcode 3" "$REPO_ROOT/emby/run"
}
