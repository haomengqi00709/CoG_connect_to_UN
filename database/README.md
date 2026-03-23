# SDG Dashboard — Database

PostgreSQL database for the **SDG Impact Measurement Dashboard** — a platform that tracks user contributions toward the 17 UN Sustainable Development Goals through gamified challenges, social engagement, and expert verification.

---

## Table of Contents

1. [What This Database Does](#what-this-database-does)
2. [Prerequisites](#prerequisites)
3. [Local Development Setup](#local-development-setup)
4. [Remote / Production Setup](#remote--production-setup)
   - [Neon (Recommended)](#neon-recommended)
   - [Supabase](#supabase)
   - [Railway](#railway)
   - [AWS RDS / DigitalOcean](#aws-rds--digitalocean)
5. [Environment Variables](#environment-variables)
6. [File Structure](#file-structure)
7. [Schema Reference](#schema-reference)
8. [Common Operations](#common-operations)
9. [Development Workflow](#development-workflow)
10. [Backup and Restore](#backup-and-restore)
11. [Troubleshooting](#troubleshooting)
12. [References](#references)

---

## What This Database Does

This database stores everything for the SDG Dashboard:

- **Users** — accounts, authentication, OAuth (Google), expert roles
- **UN Framework** — all 17 SDGs, 169 official targets, 251 indicators
- **Challenges** — 497 action challenges mapped to UN targets with difficulty and points
- **Participation** — user completions with geographic data, impact quantities, and expert verification
- **Social** — posts, likes, comments (with threading), and follows
- **Analytics** — 5 pre-built views for leaderboards, SDG summaries, and social feeds
- **Audit** — audit log for sensitive operations; migration version tracking

---

## Prerequisites

### 1. Install PostgreSQL

You need **PostgreSQL 14 or later** installed locally.

**macOS (recommended — using Homebrew):**

```bash
# Install Homebrew first if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install PostgreSQL 14
brew install postgresql@14

# Add to your shell PATH (add this line to ~/.zshrc or ~/.bashrc)
export PATH="/opt/homebrew/opt/postgresql@14/bin:$PATH"

# Reload your shell config
source ~/.zshrc   # or source ~/.bashrc

# Start PostgreSQL and set it to auto-start on login
brew services start postgresql@14
```

**Ubuntu / Debian Linux:**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Windows:**

Download the installer from https://www.postgresql.org/download/windows/ and run it. Make sure to add PostgreSQL to your PATH during installation.

### 2. Verify PostgreSQL is Running

```bash
pg_isready
# Expected output: /tmp:5432 - accepting connections
```

```bash
psql --version
# Expected output: psql (PostgreSQL) 14.x
```

If `pg_isready` shows "no response" or "Connection refused", start the service:

```bash
# macOS
brew services start postgresql@14

# Linux
sudo systemctl start postgresql
```

### 3. Node.js (optional — only if regenerating challenges)

Only needed if you want to run `scripts/generateChallenges.js` to regenerate challenge data.

```bash
node --version   # v18 or later recommended
npm --version
```

---

## Local Development Setup

This sets up a complete local database called `sdg_dashboard` with all tables and ~1,300 seed records.

### Step 1 — Clone and navigate

```bash
cd /path/to/your/project/database
```

### Step 2 — Make the setup script executable

```bash
chmod +x setup.sh
chmod +x export_to_csv.sh
```

### Step 3 — Run setup

```bash
./setup.sh
```

This script will:
1. Check PostgreSQL is running
2. Create the `sdg_dashboard` database
3. Apply `schema.sql` — all tables, views, indexes, triggers, enums
4. Load all 18 seed files in the correct dependency order
5. Print a record-count summary

**Expected output at the end:**

```
Table                    | Records
-------------------------|--------
users                    | 30
sdgs                     | 17
targets                  | 169
indicators               | 251
challenges               | 497
challenge_sdg_mappings   | 497
user_challenges          | 35
follows                  | 81
posts                    | 45
post_images              | 30
likes                    | 120
comments                 | 60

✅ Database setup complete!
Connection: postgresql://youruser@localhost:5432/sdg_dashboard
```

### Step 4 — Verify it works

```bash
# Open the interactive PostgreSQL console
psql sdg_dashboard

# Inside the console, try these:
\dt                          -- list all tables
SELECT COUNT(*) FROM users;  -- should return 30
SELECT * FROM vw_user_leaderboard LIMIT 3;
\q                           -- quit
```

### Step 5 — Configure your backend

Add this to your backend `.env` file:

```env
DATABASE_URL=postgresql://localhost:5432/sdg_dashboard
```

---

## Remote / Production Setup

For production or shared environments, use a hosted PostgreSQL cloud service. Below are the most common options.

---

### Neon (Recommended)

**Neon** is a serverless PostgreSQL service with a generous free tier, branching (like git for databases), and autoscaling. It is the recommended production option for this project.

**Free tier:** 0.5 GB storage, 1 project, unlimited branches

#### Step 1 — Create an account and project

1. Go to https://neon.tech and sign up (free)
2. Click **"New Project"**
3. Choose a region close to your users (e.g., `us-east-1` for North America)
4. Name it `sdg-dashboard`
5. Click **Create Project**

#### Step 2 — Get your connection string

After creating the project, Neon shows you a connection string. It looks like:

```
postgresql://username:password@ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
```

Copy it. You will need it in the next steps.

#### Step 3 — Apply the schema

```bash
psql "postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require" \
  -f schema.sql
```

#### Step 4 — Load seed data (optional for production)

For production, you typically only load the UN framework data (SDGs, targets, indicators, challenges). Skip user/social seed data.

```bash
NEON_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"

psql "$NEON_URL" -f seeds/02_sdgs.sql
psql "$NEON_URL" -f seeds/03_targets.sql
psql "$NEON_URL" -f seeds/04_indicators.sql
psql "$NEON_URL" -f seeds/05_challenges.sql
psql "$NEON_URL" -f seeds/06_challenge_sdg_mappings.sql
```

#### Step 5 — Add to your backend `.env`

```env
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

#### Neon database branching (powerful feature)

Neon lets you create instant database branches — a full copy of your database for feature development or testing, without extra cost.

```bash
# Install Neon CLI
npm install -g neonctl

# Login
neonctl auth

# Create a branch for a feature
neonctl branches create --name feature/new-challenge-type

# Get the connection string for that branch
neonctl connection-string --branch feature/new-challenge-type
```

This is like `git checkout -b feature-branch` but for your database.

---

### Supabase

**Supabase** is an open-source Firebase alternative built on PostgreSQL. It includes a web-based SQL editor, auto-generated REST API, and auth.

**Free tier:** 500 MB storage, 2 projects

#### Step 1 — Create a project

1. Go to https://supabase.com and sign up
2. Click **"New project"**
3. Set a strong database password (save it — you'll need it)
4. Choose a region
5. Wait for the project to provision (~2 minutes)

#### Step 2 — Apply schema via SQL editor

1. In your project dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New query"**
3. Copy the full contents of `schema.sql` and paste it in
4. Click **Run**

#### Step 3 — Get your connection string

Go to **Settings → Database → Connection string → URI**. It looks like:

```
postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxx.supabase.co:5432/postgres
```

#### Step 4 — Add to `.env`

```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres
```

**Note:** Supabase enforces SSL. If you get SSL errors, append `?sslmode=require` to the URL.

---

### Railway

**Railway** is a simple deployment platform with a one-click PostgreSQL addon. Good for quick staging environments.

**Free trial:** $5 credit

#### Step 1 — Create a PostgreSQL service

1. Go to https://railway.app and log in
2. Click **"New Project" → "Provision PostgreSQL"**
3. Railway creates a PostgreSQL instance automatically

#### Step 2 — Get the connection string

In your Railway project, click the PostgreSQL service → **Connect** tab → copy the `DATABASE_URL`.

It looks like:

```
postgresql://postgres:password@monorail.proxy.rlwy.net:12345/railway
```

#### Step 3 — Apply schema

```bash
psql "postgresql://postgres:password@monorail.proxy.rlwy.net:12345/railway" -f schema.sql
```

#### Step 4 — Add to `.env`

```env
DATABASE_URL=postgresql://postgres:password@monorail.proxy.rlwy.net:12345/railway
```

---

### AWS RDS / DigitalOcean

For larger-scale or enterprise deployments.

**AWS RDS (PostgreSQL):**

1. Create an RDS instance in the AWS Console (choose PostgreSQL 14+)
2. Set the instance class (at minimum `db.t3.micro` for dev)
3. Enable public access and configure the security group to allow port 5432
4. Your connection string will be:
   ```
   postgresql://username:password@your-rds-endpoint.amazonaws.com:5432/sdg_dashboard
   ```

**DigitalOcean Managed Database:**

1. Create a managed PostgreSQL database from the DigitalOcean control panel
2. Add your IP or app to the trusted sources
3. Download the CA certificate if required (for SSL)
4. Connection string format:
   ```
   postgresql://username:password@your-do-db.db.ondigitalocean.com:25060/defaultdb?sslmode=require
   ```

For both: apply the schema with `psql "your-connection-string" -f schema.sql` after creating the instance.

---

## Environment Variables

Your backend needs one variable at minimum:

```env
# Local
DATABASE_URL=postgresql://localhost:5432/sdg_dashboard

# Neon (production)
DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require

# Supabase
DATABASE_URL=postgresql://postgres:pass@db.xxxx.supabase.co:5432/postgres?sslmode=require
```

The `setup.sh` and `export_to_csv.sh` scripts also accept these overrides via environment variables if you need to target a specific database:

```bash
DB_NAME=sdg_dashboard \
DB_USER=myuser \
DB_HOST=localhost \
DB_PORT=5432 \
./setup.sh
```

---

## File Structure

```
database/
├── schema.sql              # Complete schema — tables, views, indexes, triggers, enums
├── setup.sh                # One-command local database setup
├── export_to_csv.sh        # Export all tables and views to timestamped CSVs
├── README.md               # This file
│
├── seeds/                  # Seed data — load in numeric order
│   ├── 01_users.sql        # 30 users (regular + expert + OAuth/Google)
│   ├── 01b_users_extended.sql
│   ├── 01c_users_extended2.sql
│   ├── 02_sdgs.sql         # 17 UN Sustainable Development Goals
│   ├── 03_targets.sql      # 169 official UN 2030 Agenda targets
│   ├── 04_indicators.sql   # 251 UN Global Indicator Framework indicators
│   ├── 05_challenges.sql   # 497 action challenges (CoGs methodology)
│   ├── 06_challenge_sdg_mappings.sql  # Challenge → SDG/target/indicator links
│   ├── 07_user_challenges.sql         # 35 user participations and completions
│   ├── 07b_user_challenges_extended.sql
│   ├── 08_follows.sql      # 81 social follow relationships
│   ├── 08b_follows_extended.sql
│   ├── 09_posts.sql        # 45 user posts
│   ├── 09b_posts_extended.sql
│   ├── 10_post_images.sql  # 30 post images
│   ├── 11_likes.sql        # 120 post likes
│   ├── 11b_likes_extended.sql
│   └── 12_comments.sql     # 60 comments and threaded replies
│
├── migrations/             # Incremental schema changes (empty — framework ready)
│   └── .gitkeep
│
├── scripts/
│   ├── generateChallenges.js       # Regenerate challenges from UN targets using AI
│   ├── load_seeds.sh               # Bulk-load all seed files
│   ├── reload_challenges.sh        # Reload challenges table only
│   └── reload_user_challenges.sh   # Reload user_challenges table only
│
├── docs/
│   ├── SCHEMA_OVERVIEW.md              # Schema design, ERD, constraints
│   ├── SEEDS.md                        # Seed data details and loading guide
│   ├── ANALYTICS_COMPREHENSIVE.md      # 150+ analytics queries and metrics
│   ├── CHALLENGE_GENERATION_SUMMARY.md # Challenge generation methodology
│   ├── SETUP_BEST_PRACTICES.md         # Setup methodology and best practices
│   └── TROUBLESHOOTING.md              # PostgreSQL connection troubleshooting
│
└── exports/                # Generated CSV snapshots (gitignored)
    └── YYYYMMDD_HHMMSS/    # Timestamped export folders
```

---

## Schema Reference

### Tables

| Table | Rows | Description |
|-------|------|-------------|
| `users` | 30 | Accounts — regular, expert, and OAuth (Google) users |
| `sdgs` | 17 | All 17 UN Sustainable Development Goals |
| `targets` | 169 | Official UN 2030 Agenda targets |
| `indicators` | 251 | UN Global Indicator Framework (2025) |
| `challenges` | 497 | Action challenges generated from UN targets |
| `challenge_sdg_mappings` | 497 | Challenge → SDG/target/indicator links (many-to-many) |
| `user_challenges` | 35 | User participation, completions, impact data |
| `follows` | 81 | Social follow relationships |
| `posts` | 45 | User posts with visibility control |
| `post_images` | 30 | Images attached to posts |
| `likes` | 120 | Post likes |
| `comments` | 60 | Threaded post comments with soft-delete |
| `audit_log` | — | Sensitive operation history |
| `schema_migrations` | — | Applied migration version tracking |
| `cache_metadata` | 4 | TTL config for cacheable views |

### Views

| View | Description |
|------|-------------|
| `vw_sdg_summary` | Per-SDG challenge count, completions, impact, and posts |
| `vw_challenge_performance` | Challenge completion rates and impact totals |
| `vw_user_leaderboard` | Users ranked by SDG points with full stats |
| `vw_challenge_multi_sdg` | All SDG associations per challenge |
| `vw_user_feed` | Social feed with posts, like counts, and comment counts |

### Enums (constrained value types)

| Enum | Valid Values |
|------|-------------|
| `user_type` | `USER`, `EXPERT` |
| `post_visibility` | `PUBLIC`, `PRIVATE` |
| `difficulty` | `VERY_EASY`, `EASY`, `MEDIUM`, `HARD`, `VERY_HARD` |
| `age_group` | `ALL`, `YOUTH`, `ADULT`, `SENIOR`, `FAMILY` |
| `repetition_period` | `NONE`, `DAILY`, `WEEKLY`, `MONTHLY`, `QUARTERLY`, `YEARLY` |

### Entity Relationships

```
sdgs (17)
  └──< targets (169)
         └──< indicators (251)

challenges (497)
  └──< challenge_sdg_mappings >──── sdgs / targets / indicators
  └──< user_challenges >──────────── users

users (30)
  ├──< user_challenges
  ├──< posts
  │      ├──< post_images
  │      ├──< likes
  │      └──< comments (self-referencing parent_id for replies)
  └──< follows >── users (follower ↔ following)
```

### Triggers

| Trigger | Table | What it does |
|---------|-------|--------------|
| `trigger_users_updated_at` | `users` | Auto-sets `updated_at` on every update |
| `trigger_sdgs_updated_at` | `sdgs` | Auto-sets `updated_at` |
| `trigger_challenges_updated_at` | `challenges` | Auto-sets `updated_at` |
| `trigger_posts_updated_at` | `posts` | Auto-sets `updated_at` |
| `trigger_comments_updated_at` | `comments` | Auto-sets `updated_at` |
| `trigger_check_max_completions` | `user_challenges` | Blocks a user from completing a challenge more than `max_completions_per_user` times |
| `trigger_check_challenge_deadline` | `user_challenges` | Blocks joining or completing a challenge after its deadline |

---

## Common Operations

### Connect to local database

```bash
psql sdg_dashboard
```

### Useful psql commands (inside the console)

```sql
\dt                    -- list all tables
\dv                    -- list all views
\d users               -- show columns of the users table
\q                     -- quit
```

### Key queries

```sql
-- SDG overview: completions and impact per goal
SELECT * FROM vw_sdg_summary ORDER BY total_completions DESC;

-- Top 10 users on the leaderboard
SELECT username, total_points, total_completions, sdgs_contributed_to
FROM vw_user_leaderboard LIMIT 10;

-- Challenge performance
SELECT title, difficulty, completion_count, total_impact
FROM vw_challenge_performance LIMIT 10;

-- Social feed
SELECT username, caption, like_count, comment_count
FROM vw_user_feed LIMIT 10;

-- Record counts across all tables
SELECT
  (SELECT COUNT(*) FROM users)           AS users,
  (SELECT COUNT(*) FROM challenges)      AS challenges,
  (SELECT COUNT(*) FROM user_challenges
   WHERE completed = true)               AS completions,
  (SELECT COUNT(*) FROM posts)           AS posts;
```

### Export all data to CSV

```bash
./export_to_csv.sh
# Creates: exports/YYYYMMDD_HHMMSS/ with CSVs for all 12 tables and 5 views
```

### Full database reset

```bash
dropdb sdg_dashboard && ./setup.sh
```

---

## Development Workflow

### Making schema changes

During development, the simplest approach is to edit `schema.sql` and reset the database:

```bash
# 1. Edit schema.sql (add a column, change a type, etc.)
# 2. Full reset — drops and recreates everything
dropdb sdg_dashboard && ./setup.sh
```

### Adding or editing seed data

```bash
# Edit the relevant file in seeds/
nano seeds/09_posts.sql

# Reload just that table (fastest)
psql sdg_dashboard < seeds/09_posts.sql

# Or do a full reset if you changed something with dependencies
dropdb sdg_dashboard && ./setup.sh
```

### Using migrations (for shared / production databases)

Once you have a live database with real data, you cannot drop and recreate it. Instead, you write incremental migration files:

```bash
# Create a migration file — use a numbered name
touch migrations/001_add_user_location.sql
```

Inside that file, write only the change:

```sql
-- migrations/001_add_user_location.sql
ALTER TABLE users ADD COLUMN city VARCHAR(100);
ALTER TABLE users ADD COLUMN country VARCHAR(100);

INSERT INTO schema_migrations (version, description)
VALUES ('1.0.1', 'Add city and country to users');
```

Apply it:

```bash
psql sdg_dashboard < migrations/001_add_user_location.sql

# Or against a remote database
psql "postgresql://user:pass@host/db" < migrations/001_add_user_location.sql
```

Check which migrations have been applied:

```sql
SELECT * FROM schema_migrations ORDER BY applied_at;
```

### Regenerating challenges

If you want to regenerate the 497 challenge entries from the UN targets:

```bash
cd scripts
node generateChallenges.js
# Outputs: seeds/05_challenges_generated.sql and seeds/06_challenge_mappings_generated.sql
```

---

## Backup and Restore

### Create a backup

```bash
# Local database
pg_dump sdg_dashboard > backup_$(date +%Y%m%d).sql

# Remote database
pg_dump "postgresql://user:pass@host/dbname" > backup_$(date +%Y%m%d).sql
```

### Restore from backup

```bash
# Local
psql sdg_dashboard < backup_20260219.sql

# Remote
psql "postgresql://user:pass@host/dbname" < backup_20260219.sql
```

### Export to CSV (for analysis or data portability)

```bash
./export_to_csv.sh
# All 12 tables + 5 views exported to exports/YYYYMMDD_HHMMSS/
```

---

## Troubleshooting

### PostgreSQL is not running

```bash
# macOS
brew services start postgresql@14

# Linux
sudo systemctl start postgresql

# Verify
pg_isready
```

### `command not found: psql`

PostgreSQL is not in your PATH. For macOS with Homebrew:

```bash
echo 'export PATH="/opt/homebrew/opt/postgresql@14/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### Permission denied when creating the database

```bash
# Grant your user superuser privileges (local dev only)
psql postgres -c "ALTER USER $(whoami) SUPERUSER;"
```

Or connect as the postgres user:

```bash
sudo -u postgres createdb sdg_dashboard
sudo -u postgres psql sdg_dashboard -f schema.sql
```

### `role "username" does not exist`

```bash
# Create the role
psql postgres -c "CREATE ROLE $(whoami) WITH LOGIN SUPERUSER;"
```

### SSL errors connecting to a remote database

Add `?sslmode=require` to your connection string:

```env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
```

### `trigger_check_challenge_deadline` blocking seed inserts

If you see "Challenge deadline has passed" errors while loading seeds, the challenges in the seed file have past deadlines. This is expected if the data is old. You can temporarily disable the trigger while loading:

```bash
psql sdg_dashboard -c "ALTER TABLE user_challenges DISABLE TRIGGER trigger_check_challenge_deadline;"
psql sdg_dashboard -f seeds/07_user_challenges.sql
psql sdg_dashboard -c "ALTER TABLE user_challenges ENABLE TRIGGER trigger_check_challenge_deadline;"
```

### Database already exists when running setup.sh

`setup.sh` will ask you whether to drop and recreate. Type `y` to confirm. If you want to skip the prompt:

```bash
dropdb sdg_dashboard && ./setup.sh
```

For more detailed troubleshooting, see `docs/TROUBLESHOOTING.md`.

---

## References

- [UN SDG Indicators](https://unstats.un.org/sdgs/indicators/indicators-list/)
- [UN 2030 Agenda Targets](https://sdgs.un.org/goals)
- [PostgreSQL 14 Documentation](https://www.postgresql.org/docs/14/)
- [Neon Documentation](https://neon.tech/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Community of Guardians (CoGs)](https://communityofguardians.org)
