# Docker deploy with Amazon RDS (MySQL)

Two containers: **web** (React + nginx) and **api** (Express). MySQL runs on **RDS** — not in Docker.

## Default VPC (EC2 + RDS in the same VPC)

This is the usual AWS starter layout and works well for this app.

### What to configure in the console

| Resource | Setting |
| -------- | ------- |
| **EC2** | Same **default VPC** as RDS; subnet with route to **Internet Gateway**; **Auto-assign public IPv4** enabled so you can open the site on port 80 |
| **RDS** | **VPC = default**; **Publicly accessible = No** (recommended). EC2 still connects over the **private** endpoint inside the VPC |
| **RDS inbound SG** | Type **MySQL/Aurora**, port **3306**, source = **EC2 security group** (pick the SG attached to your instance, e.g. `sg-0abc…`) |
| **EC2 inbound SG** | **22** from your IP; **80** (and **443** later) from `0.0.0.0/0` |
| **Do not** | Open RDS **3306** to `0.0.0.0/0` — not required when EC2 and RDS share the VPC |

### `DB_HOST` in `.env`

Use the RDS **Endpoint** from the RDS console (looks like `mydb.xxxxx.ap-south-1.rds.amazonaws.com`).  
Even with **Publicly accessible = No**, that hostname resolves to a **private IP** from EC2 in the same VPC.

### Test connectivity from EC2 (before Docker)

```bash
sudo apt-get install -y netcat-openbsd   # or: nc on Amazon Linux
nc -zv YOUR_RDS_ENDPOINT 3306
```

`Connection ... succeeded` means security groups and VPC are correct.

### Docker note

Containers use the **EC2 host network path** to RDS. You only need **EC2 SG → RDS SG** on 3306, not per-container rules.

```mermaid
flowchart LR
  Internet --> EC2[EC2 default VPC public subnet]
  EC2 --> Web[Docker: web]
  Web --> API[Docker: api]
  API --> RDS[(RDS MySQL same VPC)]
```

---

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

- Confirm EC2 can reach RDS (`nc -zv RDS_ENDPOINT 3306`) — see **Default VPC** section above.
- RDS SG must allow **3306 from EC2 SG**, not only from the default “same SG” rule.
- Confirm user/password and `DB_NAME`.
- Ensure database `aims_hospital` exists (RDS Query Editor or MySQL client).
- Same VPC: EC2 and RDS **VPC id** must match in their respective detail pages.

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
| `HANDSHAKE_SSL_ERROR` / self-signed certificate | Rebuild API image (includes RDS CA), or set `DB_SSL_REJECT_UNAUTHORIZED=false` in `.env` and `docker compose up -d --force-recreate api` |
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