# Docker deploy with Amazon RDS (MySQL)

Two containers: **web** (React + nginx) and **api** (Express). MySQL runs on **RDS** — not in Docker.

## 1. RDS checklist (AWS)

1. Create or use an RDS MySQL instance (same VPC as EC2).
2. Create database `aims_hospital` in RDS (or let your user use an existing DB name).
3. Create a MySQL user with privileges on that database.
4. **Security group (RDS):** inbound **3306** from the **EC2 instance security group** (not `0.0.0.0/0`).
5. Note: **Endpoint**, **username**, **password**, **database name**.

## 2. EC2 for Docker

1. Ubuntu 22.04 (or Amazon Linux 2023).
2. Security group: **22** (your IP), **80** / **443** (public).
3. Install Docker:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker ubuntu
# log out and back in
```

Docker Compose plugin (Ubuntu):

```bash
sudo apt-get install -y docker-compose-v2
```

## 3. Deploy from GitHub

```bash
git clone https://github.com/avinashims/aimshospital.git
cd aimshospital
cp .env.docker.example .env
nano .env
```

Fill in RDS values and set:

- `DB_SKIP_CREATE=true`
- `DB_SSL=true`
- `CORS_ORIGIN=http://<EC2-public-IP>` (use `https://yourdomain.com` after TLS)
- Strong `JWT_SECRET` and `ADMIN_PASSWORD`

## 4. Initialize database (once)

Creates tables and seeds sample data + admin user:

```bash
docker compose --profile setup run --rm db-setup
```

If this fails:

- Confirm EC2 can reach RDS (telnet/nc to port 3306).
- Confirm user/password and `DB_NAME`.
- Ensure `aims_hospital` database exists on RDS.

## 5. Start the stack

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api
```

Open:

- Site: `http://EC2_PUBLIC_IP`
- Admin: `http://EC2_PUBLIC_IP/admin/login`

## 6. Updates

```bash
cd aimshospital
git pull
docker compose up -d --build
```

## 7. HTTPS (optional)

Put **Caddy** or **nginx** on the host in front of port 80, or map `443:443` with a reverse-proxy container. Update `CORS_ORIGIN` to `https://...` and recreate the api container:

```bash
docker compose up -d --force-recreate api
```

## Local test with RDS

From your laptop (only if RDS allows your IP temporarily):

```powershell
cd D:\aimshospital
copy .env.docker.example .env
# edit .env with RDS endpoint
docker compose --profile setup run --rm db-setup
docker compose up -d --build
```

## Troubleshooting

| Issue | What to check |
| ----- | ------------- |
| `ECONNREFUSED` to RDS | VPC/subnets, RDS SG allows EC2 SG on 3306 |
| SSL errors | `DB_SSL=true`; if custom CA needed, set env later |
| API 502 on `/api` | `docker compose logs api`, health check |
| CORS errors | `CORS_ORIGIN` matches browser URL exactly |

## Architecture

```text
Internet → EC2:80 → container web (nginx)
                         ↓ /api
                    container api (Express)
                         ↓ 3306 (private VPC)
                    Amazon RDS MySQL
```