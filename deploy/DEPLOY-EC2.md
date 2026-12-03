# Deploy on AWS EC2

This guide assumes **Ubuntu 22.04 LTS** on EC2, app code from [GitHub](https://github.com/avinashims/aimshospital.git).

## 1. Push code to GitHub (local machine)

```powershell
cd D:\aimshospital
git init
git add .
git commit -m "Initial commit: AIMS hospital site with admin panel"
git branch -M main
git remote add origin https://github.com/avinashims/aimshospital.git
git push -u origin main
```

Use a [Personal Access Token](https://github.com/settings/tokens) as the password if GitHub prompts for credentials.

## 2. Create EC2 instance

1. AWS Console → **EC2** → **Launch instance**
2. **AMI:** Ubuntu Server 22.04 LTS
3. **Instance type:** `t3.small` (or `t3.micro` for light traffic)
4. **Key pair:** create or select one (`.pem`) for SSH
5. **Security group inbound:**
   - SSH `22` — your IP only
   - HTTP `80` — `0.0.0.0/0`
   - HTTPS `443` — optional, for TLS later
6. Launch and note the **public IPv4** address

## 3. Connect to the server

```bash
ssh -i your-key.pem ubuntu@EC2_PUBLIC_IP
```

## 4. MySQL on the same instance (simple setup)

```bash
sudo mysql
```

```sql
CREATE DATABASE aims_hospital CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'aims'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD_HERE';
GRANT ALL PRIVILEGES ON aims_hospital.* TO 'aims'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

For production at scale, use **Amazon RDS for MySQL** instead and point `DB_HOST` in `.env` to the RDS endpoint.

## 5. Clone and configure

```bash
sudo mkdir -p /var/www
sudo git clone https://github.com/avinashims/aimshospital.git /var/www/aimshospital
sudo chown -R ubuntu:ubuntu /var/www/aimshospital
cd /var/www/aimshospital
```

Edit `backend/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=aims
DB_PASSWORD=STRONG_PASSWORD_HERE
DB_NAME=aims_hospital
JWT_SECRET=generate-a-long-random-string-here
CORS_ORIGIN=http://EC2_PUBLIC_IP
```

After you attach a domain and HTTPS, set `CORS_ORIGIN=https://yourdomain.com`.

## 6. Automated setup script

```bash
chmod +x deploy/ec2-setup.sh
REPO_URL=https://github.com/avinashims/aimshospital.git bash deploy/ec2-setup.sh
```

Or follow manual steps:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git nginx mysql-server
sudo npm install -g pm2

cd /var/www/aimshospital/backend && npm ci --omit=dev
cd /var/www/aimshospital/frontend && npm ci && npm run build
cd /var/www/aimshospital/backend && npm run db:setup

pm2 start deploy/ecosystem.config.cjs
pm2 save
pm2 startup
```

## 7. Nginx

Edit `deploy/nginx-aimshospital.conf`: replace `YOUR_DOMAIN_OR_EC2_PUBLIC_IP` with your IP or domain.

```bash
sudo cp deploy/nginx-aimshospital.conf /etc/nginx/sites-available/aimshospital
sudo ln -s /etc/nginx/sites-available/aimshospital /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Open `http://EC2_PUBLIC_IP` — the React site should load; API calls use `/api` on the same host (no `VITE_API_URL` needed).

**Admin:** `http://EC2_PUBLIC_IP/admin/login`

## 8. HTTPS (recommended)

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

Update `CORS_ORIGIN` in `backend/.env` to `https://yourdomain.com`, then:

```bash
pm2 restart aims-api
```

## 9. Updates after code changes

On the server:

```bash
cd /var/www/aimshospital
git pull
cd backend && npm ci --omit=dev
cd ../frontend && npm ci && npm run build
pm2 restart aims-api
```

## Security checklist

- Change default admin password after first login
- Do not commit `backend/.env`
- Restrict SSH to your IP in the security group
- Use strong `JWT_SECRET` and MySQL password
- Enable HTTPS before going live