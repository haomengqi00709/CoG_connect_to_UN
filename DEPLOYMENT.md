# Deployment Guide

This document covers how to deploy the CoGs SDG Dashboard to EC2 — both **manually from your Mac** and **automatically via GitHub Actions**.

---

## Table of Contents

- [Infrastructure Overview](#infrastructure-overview)
- [Manual Deployment](#manual-deployment)
  - [Prerequisites](#prerequisites)
  - [Database Setup (Remote)](#database-setup-remote)
  - [Deploy Commands](#deploy-commands)
- [GitHub Actions (Auto-Deploy)](#github-actions-auto-deploy)
  - [Step 1 — Add GitHub Secrets](#step-1--add-github-secrets)
  - [Step 2 — Enable Auto-Deploy](#step-2--enable-auto-deploy)
  - [How It Works](#how-it-works)
- [Local Development Setup](#local-development-setup)

---

## Infrastructure Overview

```
Browser
  │
  ▼
http://<EC2_HOST>/          nginx :80
  │
  ├── /          → /var/www/sdg-analytics-frontend   (React SPA)
  └── /api/*     → http://localhost:3000              (Express API)
                        │
                        ▼
                   PM2: sdg-analytics-api  (port 3000)
                   dist/server.js  (compiled TypeScript)
                        │
                        ▼
                   AWS RDS PostgreSQL
                   <RDS_HOST>.rds.amazonaws.com
                   database: cog_analytics
```

**Other services on the same server** (not touched by these scripts):

- `cogs-backend` — runs on port 5000, served at `https://api.app.communityofguardians.com`

---

## Manual Deployment

### Prerequisites

**SSH key** — place your EC2 key at `keys/cogs-ec2.pem`:

```bash
cp /path/to/cogs-ec2.pem keys/cogs-ec2.pem
chmod 600 keys/cogs-ec2.pem
```

> Get the key from the [backend guide on Taiga](https://tree.taiga.io/project/mukund2114-community-of-guardians/wiki/backend-guide).

**Dependencies:**

```bash
pnpm install
```

---

### Database Setup (Remote)

The database script opens its own SSH tunnel — no separate terminal needed.

```bash
# Full reset: drop + recreate + schema + seed + mock data (~10 min)
pnpm db:remote:reset

# Partial options:
pnpm db:remote:schema   # schema only (prisma db push + apply.sql)
pnpm db:remote:seed     # foundation seed only (SDGs, Targets, Badges)
pnpm db:remote:mock     # mock data only
pnpm db:remote:dry      # test connection without making changes
```

Each command shows a **confirmation prompt** before making destructive changes.
Add `--yes` to skip the prompt in scripts: `pnpm db:remote:reset --yes`

---

### Deploy Commands

**Dry run first** (validates SSH, checks files, shows what will happen — no changes):

```bash
pnpm deploy:backend:dry
pnpm deploy:frontend:dry
```

**Deploy:**

```bash
pnpm deploy:backend    # build TS → rsync → pnpm install → PM2 restart
pnpm deploy:frontend   # build Vite → rsync → nginx reload
pnpm deploy            # both in sequence
```

Both scripts show a **confirmation prompt** before deploying.
No tunnel needed — they SSH directly to EC2.

**Recommended order for a fresh server:**

```bash
pnpm db:remote:reset    # 1. database first
pnpm deploy:backend     # 2. backend
pnpm deploy:frontend    # 3. frontend
```

---

## GitHub Actions (Auto-Deploy)

The workflow file is at `.github/workflows/deploy.yml`.
It is **disabled by default** — only runs manually from the Actions tab.

### Step 1 — Add GitHub Secrets

Go to your GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**

Add each of the following:

| Secret name          | Where to find the value                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `EC2_SSH_KEY`        | Full contents of `keys/cogs-ec2.pem` (copy the entire file including `-----BEGIN...` and `-----END...` lines) |
| `EC2_HOST`           | EC2 instance IP — see `backend/.env.remote`                                                                   |
| `RDS_HOST`           | RDS endpoint — see `backend/.env.remote`                                                                      |
| `DB_USER`            | Value of `DB_USER` in `backend/.env.remote`                                                                   |
| `DB_PASSWORD`        | Value of `DB_PASSWORD` in `backend/.env.remote`                                                               |
| `DB_NAME`            | `cog_analytics`                                                                                               |
| `JWT_SECRET`         | Value of `JWT_SECRET` in `backend/.env.remote`                                                                |
| `JWT_REFRESH_SECRET` | Value of `JWT_REFRESH_SECRET` in `backend/.env.remote`                                                        |
| `ADMIN_KEY`          | Value of `ADMIN_KEY` in `backend/.env.remote`                                                                 |
| `GOOGLE_CLIENT_ID`   | Value of `GOOGLE_CLIENT_ID` in `backend/.env.remote`                                                          |

> **Never commit `backend/.env.remote` or `keys/cogs-ec2.pem`** — both are gitignored.

---

### Step 2 — Enable Auto-Deploy

Open `.github/workflows/deploy.yml` and uncomment the `push` and `pull_request` trigger lines:

**Before (disabled):**

```yaml
on:
  workflow_dispatch: # manual trigger only
  # push:
  #   branches: [main]
  # pull_request:
  #   branches: [main]
```

**After (enabled):**

```yaml
on:
  workflow_dispatch:
  push:
    branches: [main]
  pull_request:
    branches: [main]
```

Commit and push the change — auto-deploy is now active.

---

### How It Works

```
push to main
     │
     ▼
┌─────────────────────────────────────────────┐
│  Job 1: verify                              │
│  • pnpm install                             │
│  • backend typecheck (tsc --noEmit)         │
│  • backend build (tsc → dist/)              │
│  • frontend build (vite)                    │
│  • cache frontend/build artifact            │
└──────────────┬──────────────────────────────┘
               │  (runs in parallel)
       ┌───────┴────────┐
       ▼                ▼
┌────────────┐    ┌─────────────────┐
│ Job 2      │    │ Job 3           │
│ deploy-    │    │ deploy-         │
│ backend    │    │ frontend        │
│            │    │                 │
│ rsync dist/│    │ restore cache   │
│ write .env │    │ rsync build/    │
│ pnpm       │    │ nginx reload    │
│ install    │    │ smoke test      │
│ prisma gen │    └─────────────────┘
│ PM2 restart│
│ health chk │
└────────────┘
```

**Pull requests** — only `verify` runs (no deploy).
**Push to main** — `verify` + `deploy-backend` + `deploy-frontend`.

---

## Local Development Setup

```bash
# Install dependencies
pnpm install

# Open SSH tunnel to RDS (keep this terminal open)
pnpm tunnel

# Start backend against remote DB
pnpm dev:remote

# Start frontend (separate terminal)
pnpm frontend
```

Or against local PostgreSQL:

```bash
# Start local DB (Docker)
pnpm dev:docker

# Fresh local setup
pnpm db:local:reset

# Start everything locally
pnpm start
```

**Useful local commands:**

```bash
pnpm db:local:mock     # re-run mock seed (keeps schema + foundation seed)
pnpm db:local:reset    # full local reset (drops + rebuilds everything)
pnpm deploy:backend:dry   # validate deploy config without deploying
```
