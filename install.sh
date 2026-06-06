#!/usr/bin/env bash
# install.sh - Production-ready installer for HVM VPS Panel
# Compatible with Ubuntu 20.04+ and Debian 11+
# This script installs required dependencies, clones or updates the repository,
# creates a systemd service, and installs management commands.

set -euo pipefail
IFS=$'\n\t'

# Terminal color definitions
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

CONFIG_FILE="$HOME/.hvm-panel-install.conf"
SERVICE_NAME="hvm-panel"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"
MANAGEMENT_DIR="/usr/local/bin"
DEFAULT_PORT=7006
APT_UPDATED=false
SUDO_CMD=""

# Helpers for logging and progress
log_info() {
  printf "%b\n" "${BLUE}[INFO]${RESET} $1"
}

log_success() {
  printf "%b\n" "${GREEN}[OK]${RESET} $1"
}

log_warn() {
  printf "%b\n" "${YELLOW}[WARN]${RESET} $1"
}

log_error() {
  printf "%b\n" "${RED}[ERROR]${RESET} $1" >&2
}

die() {
  log_error "$1"
  exit 1
}

prompt() {
  local prompt_text="$1"
  local default_value="${2:-}"
  local value=""
  if [[ -n "$default_value" ]]; then
    printf "%b " "${CYAN}${prompt_text}${RESET} [${default_value}]:"
  else
    printf "%b " "${CYAN}${prompt_text}${RESET}:"
  fi
  read -r value
  if [[ -z "$value" && -n "$default_value" ]]; then
    value="$default_value"
  fi
  printf '%s' "$value"
}

confirm() {
  local answer
  while true; do
    printf "%b " "${CYAN}$1 [y/N]:${RESET}"
    read -r answer
    case "${answer,,}" in
      y|yes) return 0 ;;
      n|no|"") return 1 ;;
      *) log_warn "Please answer y or n." ;;
    esac
  done
}

run_command() {
  printf "%b" "${BLUE}→${RESET} $1 ... "
  if eval "$1" >/dev/null 2>&1; then
    printf "%b\n" "${GREEN}done${RESET}"
  else
    printf "%b\n" "${RED}failed${RESET}"
    return 1
  fi
}

require_sudo() {
  if [[ "$EUID" -ne 0 ]]; then
    if command -v sudo >/dev/null 2>&1; then
      SUDO_CMD="sudo"
    else
      die "Root privileges are required. Install sudo or run this script as root."
    fi
  fi
}

check_command() {
  command -v "$1" >/dev/null 2>&1
}

install_package() {
  local pkg="$1"
  if [[ "$APT_UPDATED" == false ]]; then
    log_info "Updating package cache"
    $SUDO_CMD apt-get update -y >/dev/null 2>&1
    APT_UPDATED=true
  fi
  log_info "Installing package: $pkg"
  $SUDO_CMD apt-get install -y "$pkg" >/dev/null 2>&1
}

ensure_git() {
  if check_command git; then
    log_success "Git is already installed"
    return
  fi
  log_warn "Git is not installed. Installing git."
  install_package git
  log_success "Git installed successfully"
}

ensure_node_npm() {
  local missing=()
  if ! check_command node; then
    missing+=("nodejs")
  fi
  if ! check_command npm; then
    missing+=("npm")
  fi
  if [[ ${#missing[@]} -gt 0 ]]; then
    log_warn "Node.js/npm is missing. Installing dependencies: ${missing[*]}"
    install_package "${missing[@]}"
    log_success "Node.js/npm installed successfully"
  else
    log_success "Node.js and npm are already installed"
  fi
}

create_package_json() {
  local dir="$1"
  if [[ -f "$dir/package.json" ]]; then
    log_info "package.json already exists"
    return
  fi
  log_info "Creating package.json for static panel dependencies"
  cat > "$dir/package.json" <<'EOF'
{
  "name": "hvm-vps-panel",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "serve -s . -l tcp://127.0.0.1:7006"
  },
  "dependencies": {
    "serve": "^14.2.1"
  }
}
EOF
  log_success "package.json created"
}

ensure_directory_structure() {
  local dir="$1"
  log_info "Creating required folder structure"
  mkdir -p "$dir/assets/css" "$dir/assets/js" "$dir/assets/images" "$dir/assets/icons"
  log_success "Required directories ensured"
}

check_port_in_use() {
  if ss -tunlp 2>/dev/null | grep -q ":${DEFAULT_PORT} \|:${DEFAULT_PORT}$"; then
    die "Port ${DEFAULT_PORT} is already in use. Please free the port and retry."
  fi
}

clone_or_update_repo() {
  local repo_url="$1"
  local install_dir="$2"
  if [[ -d "$install_dir/.git" ]]; then
    log_info "Repository already present. Pulling latest changes."
    git -C "$install_dir" pull --rebase --autostash
    return
  fi
  if [[ -d "$install_dir" && $(find "$install_dir" -mindepth 1 | wc -l) -gt 0 ]]; then
    die "Installation directory '$install_dir' exists and is not empty. Choose a different directory or remove conflicting files."
  fi
  log_info "Cloning repository from $repo_url"
  git clone "$repo_url" "$install_dir"
  log_success "Repository cloned to $install_dir"
}

install_node_dependencies() {
  local dir="$1"
  pushd "$dir" >/dev/null
  create_package_json "$dir"
  log_info "Installing Node.js dependencies in $dir"
  npm install --silent
  popd >/dev/null
  log_success "Node.js dependencies installed"
}

set_permissions() {
  local dir="$1"
  log_info "Setting permissions for $dir"
  find "$dir" -type d -exec chmod 755 {} +
  find "$dir" -type f -exec chmod 644 {} +
  chmod +x "$dir/assets/js" 2>/dev/null || true
  log_success "Permissions configured"
}

create_service_file() {
  local dir="$1"
  local service_path="$SERVICE_FILE"
  log_info "Creating systemd service: $SERVICE_NAME"
  $SUDO_CMD bash -c "cat > '$service_path' <<'SERVICE'
[Unit]
Description=HVM VPS Panel
After=network.target

[Service]
Type=simple
WorkingDirectory=$dir
ExecStart=/usr/bin/env npm start --prefix $dir
Restart=always
RestartSec=5
Environment=NODE_ENV=production
StandardOutput=journal
StandardError=journal
User=root
LimitNOFILE=4096

[Install]
WantedBy=multi-user.target
SERVICE"
  $SUDO_CMD systemctl daemon-reload
  $SUDO_CMD systemctl enable "$SERVICE_NAME"
  log_success "Systemd service created and enabled"
}

create_management_command() {
  local name="$1"
  local content="$2"
  local path="$MANAGEMENT_DIR/$name"
  log_info "Installing management command: $name"
  $SUDO_CMD bash -c "cat > '$path' <<'CMD'
#!/usr/bin/env bash
set -e
${content}
CMD"
  $SUDO_CMD chmod 755 "$path"
  log_success "$name installed"
}

install_management_commands() {
  create_management_command "hvm-start" "exec sudo systemctl start $SERVICE_NAME"
  create_management_command "hvm-stop" "exec sudo systemctl stop $SERVICE_NAME"
  create_management_command "hvm-restart" "exec sudo systemctl restart $SERVICE_NAME"
  create_management_command "hvm-status" "exec sudo systemctl status $SERVICE_NAME"
  create_management_command "hvm-logs" "exec sudo journalctl -u $SERVICE_NAME -f"
  create_management_command "hvm-update" "cd '$INSTALL_DIR' && git pull --rebase --autostash && npm install --silent && sudo systemctl restart $SERVICE_NAME"
}

save_configuration() {
  local repo_url="$1"
  local install_dir="$2"
  local panel_name="$3"
  log_info "Saving configuration to $CONFIG_FILE"
  cat > "$CONFIG_FILE" <<EOF
REPO_URL="$repo_url"
INSTALL_DIR="$install_dir"
PANEL_NAME="$panel_name"
PORT=$DEFAULT_PORT
SERVICE_NAME="$SERVICE_NAME"
EOF
  chmod 600 "$CONFIG_FILE"
  log_success "Configuration saved"
}

show_summary() {
  printf "%b\n" "\n${GREEN}===================================${RESET}"
  printf "%b\n" "${BOLD}${GREEN}HVM PANEL INSTALLED SUCCESSFULLY${RESET}"
  printf "%b\n" "${GREEN}===================================${RESET}"
  printf "%b\n" "Local URL: ${CYAN}http://localhost:${DEFAULT_PORT}${RESET}"
  printf "%b\n" "Service: ${CYAN}${SERVICE_NAME}${RESET}"
  printf "%b\n" "Auto Start: ${CYAN}Enabled${RESET}"
  printf "%b\n" "${GREEN}===================================${RESET}\n"
}

main() {
  require_sudo

  if [[ "$EUID" -eq 0 ]]; then
    log_warn "Running as root is not recommended."
    if ! confirm "Do you want to continue as root?"; then
      die "Installation cancelled by user."
    fi
  fi

  local repo_url
  local install_dir
  local panel_name

  if [[ -f "$CONFIG_FILE" ]]; then
    # shellcheck source=/dev/null
    source "$CONFIG_FILE"
    repo_url="${REPO_URL:-}"
    install_dir="${INSTALL_DIR:-/opt/hvm-panel}"
    panel_name="${PANEL_NAME:-HVM Panel}"
  fi

  repo_url=$(prompt "GitHub repository URL" "$repo_url")
  while [[ -z "$repo_url" || ! "$repo_url" =~ ^https?:// ]]; do
    log_warn "Please provide a valid GitHub repository URL."
    repo_url=$(prompt "GitHub repository URL" "$repo_url")
  done

  install_dir=$(prompt "Installation directory" "${install_dir:-/opt/hvm-panel}")
  install_dir="${install_dir/#\~/$HOME}"
  if [[ -z "$install_dir" ]]; then
    die "Installation directory cannot be empty."
  fi

  panel_name=$(prompt "Panel name" "${panel_name:-HVM Panel}")
  if [[ -z "$panel_name" ]]; then
    panel_name="HVM Panel"
  fi

  log_info "Preparing installation for $panel_name"
  ensure_git
  ensure_node_npm
  check_port_in_use
  clone_or_update_repo "$repo_url" "$install_dir"
  ensure_directory_structure "$install_dir"
  install_node_dependencies "$install_dir"
  set_permissions "$install_dir"
  create_service_file "$install_dir"
  INSTALL_DIR="$install_dir"
  install_management_commands
  save_configuration "$repo_url" "$install_dir" "$panel_name"
  $SUDO_CMD systemctl restart "$SERVICE_NAME"
  log_success "Installation completed successfully"
  show_summary
}

main "$@"
