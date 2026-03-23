# SDG Dashboard — Backend API

Node.js/Express REST API for the SDG Impact Measurement Dashboard.

---

## Running the Backend

### Local database

Requires PostgreSQL 14 running locally with the `sdg_dashboard` database set up.

**1. Start PostgreSQL (first time only, or after a reboot):**
```bash
brew services start postgresql@14
```

**2. Set up the local database (first time only):**
```bash
cd database
bash setup.sh
```

**3. Start the backend:**
```bash
cd backend
npm run dev
```

Server runs on `http://localhost:3000`.

---

### Remote database (AWS RDS via SSH tunnel)

Requires the SSH tunnel to be open before starting the server.

**1. Open the SSH tunnel** (keep this terminal open):
```bash
cd database
node scripts/tunnel.js
```

Or verify an existing tunnel:
```bash
node database/scripts/test_connection.js
```

**2. Start the backend against the remote DB:**
```bash
cd backend
npm run dev:remote
```

---

### npm scripts

| Command | Database | Notes |
|---------|----------|-------|
| `npm run dev` | Local (`localhost:5432/sdg_dashboard`) | Default |
| `npm run dev:local` | Local (`localhost:5432/sdg_dashboard`) | Same as `dev` |
| `npm run dev:remote` | Remote RDS via SSH tunnel (`127.0.0.1:15432`) | Tunnel must be open first |
| `npm start` | Whatever `.env` points to | Production mode |

---

### Troubleshooting

**Port 3000 already in use:**
```bash
kill -9 $(lsof -ti :3000)
```

**PostgreSQL not running:**
```bash
brew services restart postgresql@14
```

**Remote DB not connecting:**
- Check the tunnel is open (`node database/scripts/test_connection.js`)
- `dev:remote` requires `NODE_ENV=production` (already set in `.env.remote`) for SSL

---

## Environment Files

| File | Purpose |
|------|---------|
| `.env.local` | Local Postgres — used by `npm run dev` and `dev:local` |
| `.env.remote` | Remote RDS via SSH tunnel — used by `npm run dev:remote` |
| `.env` | Fallback used by `npm start` |

All three are gitignored. Never commit them.

---

## Folder Structure

```
backend/
├── server.js               # Express app entry point
├── package.json
│
├── config/
│   └── database.js         # PostgreSQL connection pool (supports SSL for Neon)
│
├── controllers/            # Request handlers
│   ├── analytics.controller.js
│   ├── analytics.controller.extended.js
│   ├── challenge.controller.js
│   ├── dashboard.controller.js
│   └── sdg.controller.js
│
├── middleware/             # Auth, error handling, validation
│
├── models/                 # Database query logic
│   ├── analytics.model.js
│   ├── challenge.model.js
│   ├── post.model.js
│   ├── sdg.model.js
│   ├── social.model.js
│   ├── user.model.js
│   └── userChallenge.model.js
│
├── routes/                 # Route definitions
│   ├── index.js            # Mounts all routes at /api
│   ├── admin.js
│   ├── analytics.routes.js
│   ├── analytics.routes.extended.js
│   ├── auth.routes.js
│   ├── challenge.routes.js
│   ├── dashboard.routes.js
│   ├── feed.routes.js
│   ├── post.routes.js
│   ├── sdg.routes.js
│   ├── social.routes.js
│   ├── user.routes.js
│   └── userChallenge.routes.js
│
├── docs/                   # Reference documentation
│   ├── API_DOCUMENTATION.md
│   ├── API_TESTING_GUIDE.md
│   ├── ANALYTICS_IMPLEMENTATION_SUMMARY.md
│   └── BACKEND_UPDATE_SUMMARY.md
│
└── archive/                # Unused — do not import
    ├── routes/adminFull.js
    └── start_backend.sh
```

---

## API Routes

| Prefix | File | Description |
|--------|------|-------------|
| `/api/auth` | auth.routes.js | Login, register, OAuth |
| `/api/users` | user.routes.js | User profiles |
| `/api/sdgs` | sdg.routes.js | SDG data |
| `/api/challenges` | challenge.routes.js | Challenges |
| `/api/user-challenges` | userChallenge.routes.js | Completions |
| `/api/posts` | post.routes.js | Social posts |
| `/api/social` | social.routes.js | Follows, likes, comments |
| `/api/feed` | feed.routes.js | User feed |
| `/api/dashboard` | dashboard.routes.js | Dashboard stats |
| `/api/analytics` | analytics.routes.js | Analytics data |
| `/api/admin` | admin.js | Admin operations |

See `docs/API_DOCUMENTATION.md` for full endpoint reference.

---

## Database

Connection is managed via `config/database.js` using `node-postgres` (pg).

- **Local:** `DATABASE_URL=postgresql://localhost:5432/sdg_dashboard`
- **Neon:** `DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require`

SSL is automatically enabled when `NODE_ENV=production`.

---

## References

- [Express.js](https://expressjs.com/)
- [node-postgres (pg)](https://node-postgres.com/)
- [Neon Postgres](https://neon.tech/docs)
