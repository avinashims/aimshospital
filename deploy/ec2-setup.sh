#!/usr/bin/env bash
# Ubuntu 22.04+ on EC2 — run as ubuntu user with sudo.
# Usage: bash deploy/ec2-setup.sh
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/aimshospital}"
REPO_URL="${REPO_URL:-https://github.com/avinashims/aimshospital.git}"

echo "==> Installing system packages..."
sudo apt-get update -y
sudo apt-get install -y git curl nginx mysql-server

if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

sudo npm install -g pm2

echo "==> Cloning or updating application..."
sudo mkdir -p "$(dirname "$APP_DIR")"
if [ -d "$APP_DIR/.git" ]; then
  cd "$APP_DIR"
  git pull
else
  sudo git clone "$REPO_URL" "$APP_DIR"
  sudo chown -R "$USER:$USER" "$APP_DIR"
  cd "$APP_DIR"
fi

if [ ! -f backend/.env ]; then
  echo "Create backend/.env from backend/.env.example before continuing."
  cp backend/.env.example backend/.env
  echo "Edit backend/.env (DB_*, JWT_SECRET, CORS_ORIGIN), then re-run from npm install."
  exit 1
fi

echo "==> Installing dependencies..."
cd backend && npm ci --omit=dev
cd ../frontend && npm ci && npm run build
cd ..

echo "==> Database setup (needs MySQL running and .env configured)..."
cd backend && npm run db:setup
cd ..

echo "==> Starting API with PM2..."
pm2 delete aims-api 2>/dev/null || true
pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup | tail -1 | bash || true

echo "==> Nginx..."
sudo cp deploy/nginx-aimshospital.conf /etc/nginx/sites-available/aimshospital
sudo ln -sf /etc/nginx/sites-available/aimshospital /etc/nginx/sites-enabled/aimshospital
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo "Done. Point security group to TCP 80 (and 443 if you add TLS)."
echo "Set server_name in nginx config to your domain or Elastic IP."