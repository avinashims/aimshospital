# AIMS Hospital Website

Full-stack hospital website inspired by [AIMS Multispeciality Hospital](https://www.aimshospital.co.in/), with a public React site and JWT-protected admin panel.

## Stack

| Layer    | Technology        |
| -------- | ----------------- |
| Frontend | React 18 + Vite   |
| Backend  | Express.js        |
| Database | MySQL             |

## Features

**Public site**

- Home, clinical departments, doctor panel
- Online appointment requests
- FAQ and contact content

**Admin panel** (`/admin/login`)

- Dashboard statistics
- Manage departments, doctors, FAQs, site copy
- Review and confirm/cancel appointments

## Prerequisites

- Node.js 18+
- MySQL 8 (or MariaDB with compatible SQL)

## Setup

### 1. Database and API

```bash
cd backend
copy .env.example .env
```

Edit `backend/.env` with your MySQL credentials and a strong `JWT_SECRET`.

```bash
npm install
npm run db:setup
npm run dev
```

API runs at **http://localhost:5000**.

Default admin (created by `db:setup` if no admin exists):

- Email: `admin@aimshospital.local`
- Password: `Admin@123`

Override with `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before running setup.

You can also apply `database/schema.sql` manually in MySQL Workbench or the CLI, then run `npm run db:setup` for seed data.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Site runs at **http://localhost:5173**. Vite proxies `/api` to the backend.

For production, set `VITE_API_URL` to your API origin (e.g. `https://api.yourdomain.com`).

## Project layout

```
aimshospital/
  backend/          Express API
  frontend/         React public + admin UI
  database/         MySQL schema
```

## API overview

| Route prefix      | Auth   | Purpose              |
| ----------------- | ------ | -------------------- |
| `/api/departments`, `/api/doctors`, … | Public | Website data |
| `/api/appointments` (POST) | Public | Book visit |
| `/api/auth/login` | Public | Admin login          |
| `/api/admin/*`    | Bearer JWT | CRUD & stats   |

## Production notes

- Use HTTPS and rotate `JWT_SECRET`.
- Restrict admin routes at the network layer if needed.
- Point MySQL at a managed instance and run `npm run build` for the frontend static assets behind nginx or similar.

## GitHub

Repository: [github.com/avinashims/aimshospital](https://github.com/avinashims/aimshospital.git)

## Deploy on AWS EC2

- **Docker + RDS (recommended):** **[deploy/DEPLOY-DOCKER-RDS.md](deploy/DEPLOY-DOCKER-RDS.md)**
- **Bare metal (nginx + PM2):** **[deploy/DEPLOY-EC2.md](deploy/DEPLOY-EC2.md)**

### Quick start (Docker + existing RDS)

```bash
cp .env.docker.example .env   # edit RDS + secrets
docker compose --profile setup run --rm db-setup
docker compose up -d --build
```