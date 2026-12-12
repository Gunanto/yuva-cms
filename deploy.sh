#!/usr/bin/env bash
#
# Deploy Yuva CMS ke VPS Debian/Ubuntu dengan Bun + MariaDB.
#
# Contoh:
#   sudo DOMAIN=site.smpn1punggur.web.id ./deploy.sh
#   sudo DOMAIN=site.smpn1punggur.web.id ENABLE_HTTPS=1 CERTBOT_EMAIL=gunanto1010@gmail.com ./deploy.sh
#
# Menjalankan ulang skrip ini aman untuk update: .env yang sudah ada tidak
# ditimpa dan seed hanya berjalan otomatis pada instalasi pertama.

set -Eeuo pipefail

APP_NAME="${APP_NAME:-yuva-cms}"
REPO_URL="${REPO_URL:-https://github.com/Gunanto/yuva-cms.git}"
BRANCH="${BRANCH:-main}"
APP_USER="${APP_USER:-yuva}"
PORT="${PORT:-3000}"
DOMAIN="${DOMAIN:-}"
DB_NAME="${DB_NAME:-yuva_cms}"
DB_USER="${DB_USER:-yuva}"
DB_PASSWORD="${DB_PASSWORD:-}"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@example.com}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-}"
RUN_SEED="${RUN_SEED:-auto}"          # auto | 1 | 0
ENABLE_HTTPS="${ENABLE_HTTPS:-0}"      # 1 untuk meminta sertifikat Let's Encrypt
CERTBOT_EMAIL="${CERTBOT_EMAIL:-}"
# SSO GezyLogin (guru/admin/superadmin saja). Bawaan kode sudah benar
# untuk produksi; secret hanya diisi bila klien gezyweb dijadikan
# confidential di Panel Admin GezyLogin.
GEZYLOGIN_BASE_URL="${GEZYLOGIN_BASE_URL:-https://sso.pakgun.web.id}"
GEZYLOGIN_CLIENT_ID="${GEZYLOGIN_CLIENT_ID:-gezyweb}"
GEZYLOGIN_CLIENT_SECRET="${GEZYLOGIN_CLIENT_SECRET:-}"
GEZYLOGIN_REDIRECT_URI="${GEZYLOGIN_REDIRECT_URI:-}"

SCRIPT_DIR="${YUVA_SCRIPT_DIR:-$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)}"
if [[ -z "${APP_DIR:-}" ]]; then
  if [[ -d "$SCRIPT_DIR/.git" ]]; then
    APP_DIR="$SCRIPT_DIR"
  else
    APP_DIR="/var/www/$APP_NAME"
  fi
fi

log() { printf '\n==> %s\n' "$*"; }
die() { printf '\nERROR: %s\n' "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
Deploy Yuva CMS (Bun + MariaDB) ke VPS Debian/Ubuntu.

Penggunaan:
  sudo ./deploy.sh
  sudo DOMAIN=site.smpn1punggur.web.id ./deploy.sh
  sudo DOMAIN=site.smpn1punggur.web.id ENABLE_HTTPS=1 CERTBOT_EMAIL=gunanto1010@gmail.com ./deploy.sh

Variabel opsional:
  APP_DIR         Direktori aplikasi (default: repo ini, atau /var/www/yuva-cms)
  APP_USER        Pengguna sistem untuk aplikasi (default: yuva)
  PORT            Port lokal Next.js (default: 3000)
  DOMAIN          Domain untuk konfigurasi Nginx reverse proxy
  DB_NAME         Nama database MariaDB (default: yuva_cms)
  DB_USER         Pengguna database MariaDB (default: yuva)
  DB_PASSWORD     Password database; dibuat acak bila instalasi pertama
  ADMIN_EMAIL     Email admin awal (default: admin@example.com)
  ADMIN_PASSWORD  Password admin awal; dibuat acak bila seed berjalan
  RUN_SEED        auto (default), 1, atau 0
  ENABLE_HTTPS    1 untuk memasang sertifikat Let's Encrypt via Certbot
  CERTBOT_EMAIL   Email untuk Let's Encrypt (wajib bila ENABLE_HTTPS=1)
  GEZYLOGIN_BASE_URL     URL GezyLogin (default: https://sso.pakgun.web.id)
  GEZYLOGIN_CLIENT_ID    Client ID GezyLogin (default: gezyweb)
  GEZYLOGIN_CLIENT_SECRET Secret klien confidential (kosong = klien public)
  GEZYLOGIN_REDIRECT_URI Redirect URI terdaftar (default: <situs>/auth/callback)
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

[[ "$APP_NAME" =~ ^[A-Za-z0-9._-]+$ ]] || die "APP_NAME tidak valid: $APP_NAME"
[[ "$PORT" =~ ^[0-9]+$ ]] || die "PORT harus berupa angka: $PORT"
[[ "$DB_NAME" =~ ^[A-Za-z0-9_]+$ ]] || die "DB_NAME hanya boleh berisi huruf, angka, dan underscore."
[[ "$DB_USER" =~ ^[A-Za-z0-9_]+$ ]] || die "DB_USER hanya boleh berisi huruf, angka, dan underscore."
if [[ -n "$DOMAIN" && ! "$DOMAIN" =~ ^[A-Za-z0-9.-]+$ ]]; then
  die "DOMAIN tidak valid: $DOMAIN"
fi
if [[ "$ENABLE_HTTPS" == "1" ]]; then
  [[ -n "$DOMAIN" ]] || die "DOMAIN wajib diisi bila ENABLE_HTTPS=1."
  [[ -n "$CERTBOT_EMAIL" ]] || die "CERTBOT_EMAIL wajib diisi bila ENABLE_HTTPS=1."
fi

if [[ "$EUID" -ne 0 ]]; then
  if command -v sudo >/dev/null 2>&1; then
    exec sudo -E bash "$0" "$@"
  fi
  die "Jalankan skrip ini sebagai root atau dengan sudo."
fi

command -v apt-get >/dev/null 2>&1 || die "Skrip ini ditujukan untuk VPS Debian/Ubuntu (apt-get tidak ditemukan)."

# Jalankan salinan skrip dari /tmp. Dengan begitu, git pull saat update tidak
# mengubah file yang sedang dibaca Bash di tengah jalan.
if [[ -z "${YUVA_DEPLOY_REEXEC:-}" ]]; then
  DEPLOY_TMP="$(mktemp /tmp/yuva-deploy.XXXXXX.sh)"
  cp -- "$0" "$DEPLOY_TMP"
  chmod 700 "$DEPLOY_TMP"
  YUVA_DEPLOY_REEXEC=1 YUVA_SCRIPT_DIR="$SCRIPT_DIR" exec bash "$DEPLOY_TMP" "$@"
fi

log "Memasang paket sistem (Git, MariaDB, dan kebutuhan dasar)"
export DEBIAN_FRONTEND=noninteractive
apt-get update
packages=(ca-certificates curl git unzip openssl mariadb-server)
if [[ -n "$DOMAIN" ]]; then
  packages+=(nginx)
fi
if [[ "$ENABLE_HTTPS" == "1" ]]; then
  packages+=(certbot python3-certbot-nginx)
fi
apt-get install -y "${packages[@]}"

if ! id "$APP_USER" >/dev/null 2>&1; then
  log "Membuat pengguna sistem $APP_USER"
  useradd --system --create-home --shell /bin/bash "$APP_USER"
fi
APP_HOME="$(getent passwd "$APP_USER" | cut -d: -f6)"
[[ -n "$APP_HOME" ]] || die "Tidak dapat menentukan home directory untuk $APP_USER."
mkdir -p "$APP_HOME"

run_as_app() {
  runuser -u "$APP_USER" -- env \
    HOME="$APP_HOME" \
    PATH="$APP_HOME/.bun/bin:/usr/local/bin:/usr/bin:/bin" \
    "$@"
}

log "Menyiapkan kode aplikasi di $APP_DIR"
mkdir -p "$(dirname -- "$APP_DIR")"
if [[ -d "$APP_DIR/.git" ]]; then
  chown -R "$APP_USER:$APP_USER" "$APP_DIR"
  run_as_app git -C "$APP_DIR" fetch origin "$BRANCH"
  run_as_app git -C "$APP_DIR" checkout "$BRANCH"
  run_as_app git -C "$APP_DIR" pull --ff-only origin "$BRANCH"
elif [[ -e "$APP_DIR" && -n "$(find "$APP_DIR" -mindepth 1 -maxdepth 1 -print -quit 2>/dev/null)" ]]; then
  die "$APP_DIR sudah ada dan bukan repo Git. Kosongkan direktori itu atau atur APP_DIR lain."
else
  mkdir -p "$APP_DIR"
  chown "$APP_USER:$APP_USER" "$APP_DIR"
  run_as_app git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
fi
chown -R "$APP_USER:$APP_USER" "$APP_DIR"

BUN_BIN="$APP_HOME/.bun/bin/bun"
if [[ ! -x "$BUN_BIN" ]]; then
  log "Memasang Bun untuk pengguna $APP_USER"
  case "$(uname -m)" in
    x86_64) BUN_ARCH="x64" ;;
    aarch64|arm64) BUN_ARCH="aarch64" ;;
    *) die "Arsitektur CPU belum didukung skrip ini: $(uname -m)" ;;
  esac
  BUN_TMP="$(mktemp -d)"
  trap 'rm -rf "$BUN_TMP"' EXIT
  curl -fsSL \
    "https://github.com/oven-sh/bun/releases/latest/download/bun-linux-$BUN_ARCH.zip" \
    -o "$BUN_TMP/bun.zip"
  unzip -q "$BUN_TMP/bun.zip" -d "$BUN_TMP"
  install -d -o "$APP_USER" -g "$APP_USER" "$APP_HOME/.bun/bin"
  install -o "$APP_USER" -g "$APP_USER" -m 0755 \
    "$BUN_TMP/bun-linux-$BUN_ARCH/bun" "$BUN_BIN"
  rm -rf "$BUN_TMP"
  trap - EXIT
fi
[[ -x "$BUN_BIN" ]] || die "Bun tidak ditemukan di $BUN_BIN setelah instalasi."
log "Versi Bun: $(run_as_app "$BUN_BIN" --version)"

ENV_FILE="$APP_DIR/.env"
FIRST_INSTALL=0
if [[ ! -f "$ENV_FILE" ]]; then
  FIRST_INSTALL=1
  DB_PASSWORD="${DB_PASSWORD:-$(openssl rand -hex 24)}"
  AUTH_SECRET="$(openssl rand -base64 32 | tr -d '\n')"
  if [[ -n "$DOMAIN" && "$ENABLE_HTTPS" == "1" ]]; then
    SITE_URL="https://$DOMAIN"
  elif [[ -n "$DOMAIN" ]]; then
    SITE_URL="http://$DOMAIN"
  else
    SITE_URL="http://localhost:$PORT"
  fi

  log "Membuat $ENV_FILE"
  umask 077
  cat >"$ENV_FILE" <<EOF
DATABASE_URL="mysql://$DB_USER:$DB_PASSWORD@localhost:3306/$DB_NAME"
AUTH_SECRET="$AUTH_SECRET"
AUTH_TRUST_HOST="true"
AUTH_URL="$SITE_URL"
NEXT_PUBLIC_SITE_URL="$SITE_URL"
NODE_ENV="production"
PORT="$PORT"
GEZYLOGIN_BASE_URL="$GEZYLOGIN_BASE_URL"
GEZYLOGIN_CLIENT_ID="$GEZYLOGIN_CLIENT_ID"
GEZYLOGIN_CLIENT_SECRET="$GEZYLOGIN_CLIENT_SECRET"
GEZYLOGIN_REDIRECT_URI="${GEZYLOGIN_REDIRECT_URI:-$SITE_URL/auth/callback}"
EOF
  chmod 600 "$ENV_FILE"
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
else
  log "Memakai .env yang sudah ada (tidak ditimpa)"
  # SSO GezyLogin: tambahkan kunci yang belum ada saja. Nilai lama
  # tidak diubah; secret yang sudah terisi tidak pernah ditimpa.
  SITE_URL_EXISTING="$(sed -n 's/^NEXT_PUBLIC_SITE_URL="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "$ENV_FILE" | head -n 1)"
  append_env_if_missing() {
    local key="$1" value="$2"
    if ! grep -q "^${key}=" "$ENV_FILE"; then
      printf '%s="%s"\n' "$key" "$value" >>"$ENV_FILE"
      log "Menambahkan $key ke $ENV_FILE"
    fi
  }
  # AUTH_URL: base URL publik Auth.js. Tanpa ini callback SSO di
  # belakang nginx terbaca http://localhost:3002 dan cookie state
  # __Secure-* dari signin tidak ditemukan (InvalidCheck).
  append_env_if_missing AUTH_URL \
    "${SITE_URL_EXISTING:-https://site.smpn1punggur.web.id}"
  append_env_if_missing AUTH_TRUST_HOST "true"
  append_env_if_missing GEZYLOGIN_BASE_URL "$GEZYLOGIN_BASE_URL"
  append_env_if_missing GEZYLOGIN_CLIENT_ID "$GEZYLOGIN_CLIENT_ID"
  append_env_if_missing GEZYLOGIN_CLIENT_SECRET "$GEZYLOGIN_CLIENT_SECRET"
  append_env_if_missing GEZYLOGIN_REDIRECT_URI \
    "${GEZYLOGIN_REDIRECT_URI:-${SITE_URL_EXISTING:-https://site.smpn1punggur.web.id}/auth/callback}"
  chown "$APP_USER:$APP_USER" "$ENV_FILE"
fi

# Ambil konfigurasi database dari .env agar update berikutnya tetap memakai
# database dan password yang sama.
DATABASE_URL_VALUE="$(grep -E '^DATABASE_URL=' "$ENV_FILE" | tail -n 1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//" || true)"
DB_HOST="localhost"
if [[ "$DATABASE_URL_VALUE" =~ ^mysql://([^:]+):([^@]+)@([^:/]+)(:([0-9]+))?/([^?]+) ]]; then
  DB_USER="${BASH_REMATCH[1]}"
  DB_PASSWORD="${DB_PASSWORD:-${BASH_REMATCH[2]}}"
  DB_HOST="${BASH_REMATCH[3]}"
  DB_NAME="${BASH_REMATCH[6]}"
fi

if [[ "$DB_HOST" == "localhost" || "$DB_HOST" == "127.0.0.1" ]]; then
  [[ -n "$DB_PASSWORD" ]] || die "DB_PASSWORD tidak ditemukan. Isi DB_PASSWORD atau perbaiki DATABASE_URL di $ENV_FILE."
  [[ "$DB_NAME" =~ ^[A-Za-z0-9_]+$ ]] || die "Nama database dari .env tidak valid: $DB_NAME"
  [[ "$DB_USER" =~ ^[A-Za-z0-9_]+$ ]] || die "Pengguna database dari .env tidak valid: $DB_USER"

  log "Menyiapkan MariaDB dan database $DB_NAME"
  systemctl enable --now mariadb
  for _ in {1..30}; do
    if mysqladmin ping --silent >/dev/null 2>&1; then
      break
    fi
    sleep 1
  done
  mysqladmin ping --silent >/dev/null 2>&1 || die "MariaDB tidak merespons."

  DB_PASSWORD_SQL="${DB_PASSWORD//\'/\'\'}"
  mysql -uroot <<SQL
CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASSWORD_SQL';
ALTER USER '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASSWORD_SQL';
GRANT ALL PRIVILEGES ON \`$DB_NAME\`.* TO '$DB_USER'@'localhost';
FLUSH PRIVILEGES;
SQL
else
  log "DATABASE_URL menunjuk ke host eksternal ($DB_HOST); pembuatan database lokal dilewati"
fi

log "Memasang dependensi dengan Bun"
run_as_app bash -lc "cd '$APP_DIR' && '$BUN_BIN' install --frozen-lockfile --ignore-scripts"

log "Membuat Prisma Client dan menerapkan skema ke MariaDB"
run_as_app bash -lc "cd '$APP_DIR' && '$BUN_BIN' --bun x prisma generate"
run_as_app bash -lc "cd '$APP_DIR' && '$BUN_BIN' --bun x prisma db push"

log "Menerjemahkan data awal bawaan lama ke Bahasa Indonesia (bila masih ada)"
run_as_app bash -lc "cd '$APP_DIR' && '$BUN_BIN' prisma/translate-defaults-id.ts"

log "Membangun aplikasi produksi dengan runtime Bun"
run_as_app bash -lc "cd '$APP_DIR' && '$BUN_BIN' --bun run build"

SHOULD_SEED=0
if [[ "$RUN_SEED" == "1" || ("$RUN_SEED" == "auto" && "$FIRST_INSTALL" == "1") ]]; then
  SHOULD_SEED=1
fi
if [[ "$SHOULD_SEED" == "1" ]]; then
  ADMIN_PASSWORD="${ADMIN_PASSWORD:-$(openssl rand -base64 18 | tr -d '\n')}"
  log "Membuat data awal dan akun admin"
  run_as_app env ADMIN_EMAIL="$ADMIN_EMAIL" ADMIN_PASSWORD="$ADMIN_PASSWORD" \
    bash -lc "cd '$APP_DIR' && '$BUN_BIN' prisma/seed.ts"
fi

log "Memasang layanan systemd $APP_NAME"
cat >"/etc/systemd/system/$APP_NAME.service" <<EOF
[Unit]
Description=Yuva CMS
After=network.target mariadb.service
Wants=mariadb.service

[Service]
Type=simple
User=$APP_USER
Group=$APP_USER
WorkingDirectory=$APP_DIR
Environment=NODE_ENV=production
Environment=PORT=$PORT
ExecStart=$BUN_BIN --bun run start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable "$APP_NAME"
systemctl restart "$APP_NAME"

log "Memeriksa aplikasi di http://127.0.0.1:$PORT"
healthy=0
for _ in {1..30}; do
  if curl -fsS --max-time 3 "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then
    healthy=1
    break
  fi
  sleep 2
done
if [[ "$healthy" != "1" ]]; then
  systemctl status "$APP_NAME" --no-pager || true
  journalctl -u "$APP_NAME" -n 80 --no-pager || true
  die "Aplikasi belum merespons. Periksa log di atas."
fi

if [[ -n "$DOMAIN" ]]; then
  log "Mengonfigurasi Nginx untuk $DOMAIN"
  cat >"/etc/nginx/sites-available/$APP_NAME" <<EOF
server {
    listen 80;
    server_name $DOMAIN;

    client_max_body_size 20m;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF
  ln -sfn "/etc/nginx/sites-available/$APP_NAME" "/etc/nginx/sites-enabled/$APP_NAME"
  nginx -t
  systemctl enable nginx
  systemctl reload nginx || systemctl restart nginx

  if [[ "$ENABLE_HTTPS" == "1" ]]; then
    log "Memasang sertifikat HTTPS Let's Encrypt untuk $DOMAIN"
    certbot --nginx \
      --domain "$DOMAIN" \
      --non-interactive \
      --agree-tos \
      --email "$CERTBOT_EMAIL" \
      --redirect
  fi
fi

log "Deploy selesai"
if [[ -n "$DOMAIN" && "$ENABLE_HTTPS" == "1" ]]; then
  echo "Website : https://$DOMAIN"
  echo "Login   : https://$DOMAIN/login"
elif [[ -n "$DOMAIN" ]]; then
  echo "Website : http://$DOMAIN"
  echo "Login   : http://$DOMAIN/login"
else
  echo "Website : http://127.0.0.1:$PORT"
  echo "Login   : http://127.0.0.1:$PORT/login"
fi
echo "Layanan : systemctl status $APP_NAME"
echo "Log     : journalctl -u $APP_NAME -f"

if [[ "$SHOULD_SEED" == "1" ]]; then
  echo
  echo "Akun admin awal:"
  echo "  Email    : $ADMIN_EMAIL"
  echo "  Password : $ADMIN_PASSWORD"
  echo "Simpan password ini sekarang, lalu ganti setelah login pertama."
fi
