# SDG Impact Measurement Dashboard

A full-stack analytics platform that tracks user contributions toward the **17 UN Sustainable Development Goals (SDGs)** through gamified challenges, social engagement, and data-driven impact measurement.

**Designed and Developed by: Nishitha Thatha Anil**

---

## Overview

The SDG Dashboard enables users to discover and join real-world sustainability challenges mapped to specific SDGs, track their personal impact, engage with a community, and visualize progress through rich analytics. An admin panel provides full oversight of users, challenges, and platform metrics.

---

## Features

- **Authentication** — JWT-based login/register with silent access-token refresh via rotating refresh tokens
- **SDG Explorer** — Browse all 17 SDGs, 169 targets, indicators, and linked challenges
- **Challenge System** — Join, complete, and verify SDG-aligned challenges with proof upload, blockchain anchoring (planned), and expert review
- **GRE / GLG** — Guardian Research Engine (research papers per SDG) + Lesson Generator (AI-produced lessons)
- **Social Feed** — Posts, likes, comments, follows, and user profiles
- **Analytics Dashboards** — Personal, SDG, challenge, geographic, temporal, and predictive analytics
- **Advanced Analytics** — Network graphs, cohort analysis, churn risk, SDG interconnections, forecasting models
- **Leaderboard** — Rankings by SDG impact and challenge completion
- **Admin Panel** — Manage users, challenges, analytics, audit log, and platform actions
- **Server-Driven UI** — `PageLayout` + `PageLayoutOverride` for per-user / per-role layout customisation
- **Dark / Light Mode** — Full theme support across the UI

---

## Live Deployment

**Frontend:** http://15.157.38.92

**API:** http://15.157.38.92/api

### Hosting Architecture

| Component      | Service          | Details                                 |
| -------------- | ---------------- | --------------------------------------- |
| Cloud Provider | AWS              | ca-central-1 (Canada)                   |
| Frontend       | AWS EC2 (Ubuntu) | Nginx, port 80                          |
| Backend        | AWS EC2 (Ubuntu) | Node.js v22 + PM2, port 3000 (internal) |
| Database       | AWS RDS          | PostgreSQL 14, private VPC              |

### Architecture Diagram

```
Browser
   │
   ▼
EC2 Ubuntu (15.157.38.92)
   ├── Nginx :80
   │     ├── /          → serves React build (static files)
   │     └── /api       → proxies to Node.js :3000
   │
   └── Node.js (PM2) :3000
         └── connects to RDS PostgreSQL (private VPC)
```

---

## Tech Stack

### Frontend

| Technology                 | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| React 19                   | UI framework                               |
| React Router v6            | Client-side routing                        |
| Tailwind CSS 3             | Utility-first styling                      |
| Chart.js + react-chartjs-2 | Bar, line, doughnut, radar, heatmap charts |
| Highcharts                 | Geographic / regional maps                 |
| react-force-graph-2d       | Network graph visualisation                |
| jsPDF + jsPDF-AutoTable    | PDF export                                 |
| react-ga4                  | Google Analytics integration               |

### Backend

| Technology          | Purpose                                   |
| ------------------- | ----------------------------------------- |
| Node.js + Express 5 | REST API server                           |
| TypeScript (strict) | Type-safe codebase                        |
| Prisma ORM v6       | Database access layer + schema management |
| PostgreSQL 14+      | Primary database                          |
| Zod v4              | Request body validation                   |
| JWT (jsonwebtoken)  | Authentication tokens                     |
| bcryptjs            | Password hashing                          |
| express-rate-limit  | API rate limiting                         |
| tsx                 | TypeScript execution (development)        |
| PM2                 | Process management on EC2                 |

### Database

| Technology     | Purpose                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------ |
| PostgreSQL 14+ | Relational database                                                                              |
| AWS RDS        | Managed cloud database (ca-central-1)                                                            |
| Prisma schema  | Single source of truth for all table definitions                                                 |
| apply.sql      | DB-only features: triggers, views, GIN indexes, CHECK constraints (orchestrates 01–06 SQL files) |

---

## Project Structure

```
SDG-Final/
├── package.json                # Monorepo root — start, build, db commands
├── pnpm-workspace.yaml         # pnpm workspace config
│
├── backend/                    # TypeScript / Express API
│   ├── config/                 # Prisma client + legacy pg pool
│   ├── controllers/            # Route handler logic
│   ├── middleware/             # authenticate, validate (Zod), httpCache
│   ├── models/                 # Business logic / DB queries
│   ├── prisma/
│   │   ├── schema.prisma       # Canonical DB schema (Prisma)
│   │   ├── seed.ts             # Foundation seed (17 SDGs, 169 targets, AppConfigs)
│   │   ├── mock/               # Faker-based mock data generator
│   │   ├── data/               # sdgs.ts + targets.ts reference data
│   │   └── sql/
│   │       ├── apply.sql           # Entry point — runs 01–06 in order (use this)
│   │       ├── 01_indexes.sql      # GIN + partial + covering indexes
│   │       ├── 02_constraints.sql  # CHECK constraints
│   │       ├── 03_triggers.sql     # updated_at + business logic triggers
│   │       ├── 04_views.sql        # Materialized + regular views
│   │       ├── 05_analytics.sql    # Analytics views
│   │       └── 06_seed.sql         # CacheMetadata + SchemaMigration seed
│   ├── routes/                 # API route files
│   ├── schemas/                # Zod validation schemas
│   ├── types/                  # Shared TypeScript types
│   ├── server.ts               # App entry point
│   └── .env.local              # Local environment variables
│
├── frontend/                   # React application
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── context/            # Auth and Theme context providers
│   │   ├── hooks/              # Custom React hooks
│   │   ├── pages/              # Route-level page components
│   │   ├── services/           # API service layer (with camelCase normaliser)
│   │   └── utils/              # Constants, formatters, chart colours
│   └── .env.local              # Local environment variables
│
├── database/
│   └── _backup/                # Original SQL schema files (pre-Prisma)
│
└── Documentations/             # Project brief and reference materials
```

---

## Database Schema

Managed by **Prisma** (`backend/prisma/schema.prisma`). Table names are PascalCase, column names are camelCase — both match PostgreSQL exactly (no `@@map` needed).

### Core Models

| Model                  | Description                                                      |
| ---------------------- | ---------------------------------------------------------------- |
| `User`                 | Accounts, profiles, SDG points, user type, login lockout         |
| `Follow`               | User follow relationships                                        |
| `Post` / `PostImage`   | Social feed posts with images                                    |
| `Like` / `Comment`     | Engagement on posts                                              |
| `SDG`                  | 17 UN Sustainable Development Goals                              |
| `Target` / `Indicator` | SDG targets (169) and indicators                                 |
| `Challenge`            | SDG-aligned challenges with difficulty, verification type, steps |
| `ChallengeSdgMapping`  | Many-to-many: challenges ↔ SDGs with challenge codes             |
| `UserChallenge`        | Participation, completion, proof upload, blockchain fields       |

### GRE / GLG Models

| Model                 | Description                                                      |
| --------------------- | ---------------------------------------------------------------- |
| `ResearchPaper`       | Research articles linked to SDGs (expert upload or auto-harvest) |
| `Lesson`              | AI-generated lessons derived from research papers                |
| `ExpertSubmission`    | Expert paper upload workflow with review states                  |
| `FeedPublishEvent`    | Tracks when papers are pushed to the research feed               |
| `UserSdgSubscription` | Per-user SDG notification opt-in                                 |

### Platform Models

| Model                               | Description                                                 |
| ----------------------------------- | ----------------------------------------------------------- |
| `PageLayout` / `PageLayoutOverride` | Server-driven UI layouts with per-user / per-role overrides |
| `AppConfig`                         | Runtime feature flags and navigation config (JSON store)    |
| `AuditLog`                          | Immutable audit trail                                       |
| `CacheMetadata`                     | Cache TTL tracking                                          |
| `SchemaMigration`                   | Schema version history                                      |

### DB-only features (`sql_features.sql`)

Applied once after `prisma db push` on any fresh database:

- FTS generated columns (`captionTsv`, `contentTsv`) + GIN indexes
- Partial and covering indexes
- CHECK constraints (coordinate ranges, date ordering, proof hash format, etc.)
- `updated_at` triggers (safety net for raw SQL writes)
- Business-logic triggers: `sync_sdg_points`, `check_max_completions_per_user`, `check_challenge_deadline`
- Materialized views: `vw_sdg_summary`, `vw_user_leaderboard`
- Regular views: `vw_challenge_performance`, `vw_challenge_multi_sdg`, `vw_user_feed`

---

## API Routes

| Prefix                                 | Description                                          |
| -------------------------------------- | ---------------------------------------------------- |
| `POST /api/auth/*`                     | Register, login, refresh token, logout, Google OAuth |
| `GET/PUT /api/users/*`                 | User profiles, follow/unfollow, SDG points           |
| `GET /api/sdgs/*`                      | SDG data, targets, indicators, stats                 |
| `GET /api/challenges/*`                | Challenge list, search, stats                        |
| `GET/POST /api/user-challenges/*`      | Join, complete, verify, reject challenges            |
| `GET/POST /api/posts/*`                | Post CRUD                                            |
| `POST/DELETE /api/social/*`            | Likes and comments                                   |
| `GET /api/feed/*`                      | Personalised and public feed                         |
| `GET /api/dashboard/*`                 | Dashboard summary and high-priority analytics        |
| `GET /api/analytics/*`                 | Extended and comprehensive analytics (50+ endpoints) |
| `GET/PUT /api/config/*`                | App config / feature flags (admin: PUT)              |
| `GET/POST/DELETE /api/subscriptions/*` | SDG notification subscriptions                       |
| `GET/POST/PUT/DELETE /api/research/*`  | GRE/GLG: papers, lessons, submissions                |
| `GET /api/audit/*`                     | Audit log (admin only)                               |
| `GET/POST/PUT/DELETE /api/layouts/*`   | Server-driven UI layouts and overrides               |
| `GET/POST/PUT/DELETE /api/admin/*`     | Admin: users, challenges, analytics, actions         |
| `GET /health`                          | Health check                                         |

Full interactive docs available at `http://localhost:3000/` when the server is running.

---

## Local Development

### Prerequisites

- Node.js 22+
- pnpm 9+
- PostgreSQL 14+ (local or AWS RDS via tunnel)

### 1. Install dependencies

```bash
# From the project root (SDG-Final/)
pnpm install
```

### 2. Configure environment

```bash
# Backend
cp backend/.env.example backend/.env.local
# Fill in: DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET, ADMIN_KEY

# Frontend
cp frontend/.env.example frontend/.env.local
# Fill in: REACT_APP_API_URL, REACT_APP_API_BASE (default: http://localhost:3000)
```

### 3. Set up the database

Choose one of the following:

```bash
# Option A — fresh database, seed only (17 SDGs + app configs, no mock users)
pnpm db:setup:fresh

# Option B — fresh database + full mock data (~100 users, challenges, posts)
pnpm db:setup:fresh:mock

# Option C — existing database, safe schema sync + seed (no data loss)
pnpm db:setup

# Option D — existing database, safe schema sync + seed + mock data
pnpm db:setup:mock
```

After any fresh setup, apply DB-only features (triggers, views, indexes):

```bash
psql $DATABASE_URL -f backend/prisma/sql/apply.sql
```

### 4. Start both servers

```bash
# From the project root — starts backend (port 3000) + frontend (port 3002)
pnpm start
```

Or run each separately:

```bash
pnpm backend    # backend only  (tsx watch + .env.local)
pnpm frontend   # frontend only (react-scripts + .env.local)
```

---

## Database Commands Reference

| Command                    | Description                                       | Destructive? |
| -------------------------- | ------------------------------------------------- | ------------ |
| `pnpm db:setup`            | Push schema changes (safe) + seed                 | No           |
| `pnpm db:setup:mock`       | Push schema changes + seed + mock data            | No           |
| `pnpm db:setup:fresh`      | **Drop all tables** + recreate + seed             | ⚠️ Yes       |
| `pnpm db:setup:fresh:mock` | **Drop all tables** + recreate + seed + mock data | ⚠️ Yes       |
| `pnpm db:seed`             | Run seed only (17 SDGs, 169 targets, app configs) | No           |
| `pnpm db:mock`             | Run mock data generator (requires seed first)     | No           |
| `pnpm db:reset`            | Re-run mock with `--reset` flag                   | ⚠️ Yes       |

> **Note:** `db:setup:fresh` uses `prisma db push --force-reset` which drops all tables and sequences before recreating them from `schema.prisma`. Always run `apply.sql` afterwards to restore views, triggers, and indexes.

---

## Build

```bash
# Build both backend (tsc) and frontend (react-scripts)
pnpm build

# TypeScript check only (no emit)
pnpm typecheck
```

---

## Deployment

### Backend to EC2

```bash
cd backend
# Build TypeScript
npm run build
# Deploy dist/ to EC2 via your preferred method (rsync / scp)
# Restart PM2 on server:
pm2 restart sdg-backend
```

### Frontend to EC2 (Nginx)

```bash
cd frontend
npm run build
# Copy build/ to EC2 Nginx web root:
rsync -av build/ ubuntu@<EC2_IP>:/var/www/html/
```

---

## Environment Variables

### Backend (`.env.local`)

| Variable             | Description                      |
| -------------------- | -------------------------------- |
| `DATABASE_URL`       | PostgreSQL connection string     |
| `JWT_SECRET`         | Access token signing secret      |
| `JWT_REFRESH_SECRET` | Refresh token signing secret     |
| `ADMIN_KEY`          | Optional static admin key header |
| `PORT`               | Server port (default: 3000)      |
| `NODE_ENV`           | `development` or `production`    |
| `ALLOWED_ORIGINS`    | Comma-separated CORS origins     |

### Frontend (`.env.local`)

| Variable             | Description                                             |
| -------------------- | ------------------------------------------------------- |
| `REACT_APP_API_URL`  | Backend API base URL (e.g. `http://localhost:3000/api`) |
| `REACT_APP_API_BASE` | Backend root URL (e.g. `http://localhost:3000`)         |
| `PORT`               | Frontend dev server port (default: 3002)                |

---

## Blockchain Proof System — Proposal (Planned)

> **Status: Not yet implemented.** Schema fields are in place (`proofHash`, `blockchainTxId`, `blockchainBlock`, `verificationStatus`, etc.). Architecture designed, pending build decision on key choices below.

### Overview

Every challenge completion will be cryptographically hashed and written to a public blockchain (Polygon), creating a tamper-proof, publicly verifiable record tied directly to the SDG → Target → Indicator hierarchy embedded in each challenge code.

### Challenge Code → SDG Traceability

```
13.1.1.1005
 │  │ │  │
 │  │ │  └── Sequence number
 │  │ └───── Indicator
 │  └──────── Target
 └──────────── SDG number (1–17)
```

### The 4 Layers

```
Layer 1: File Storage    → Where proof files live (S3)
Layer 2: Proof Integrity → SHA-256 hash proves file hasn't changed
Layer 3: Blockchain      → Immutable public timestamp of the hash (Polygon)
Layer 4: Verification    → Human expert review + automatic chain confirmation
```

### Phased Build Plan

| Phase       | Scope                         | Outcome                          |
| ----------- | ----------------------------- | -------------------------------- |
| **Phase 1** | Fix file upload (multer + S3) | Proofs actually saved            |
| **Phase 2** | Add hashing                   | `proofHash` stored in DB         |
| **Phase 3** | Testnet (Polygon Amoy)        | End-to-end flow verified         |
| **Phase 4** | Mainnet (Polygon)             | Public Polygonscan links live    |
| **Phase 5** | NFT badges (optional)         | Users own proof as ERC-721 token |

---

## License

MIT
