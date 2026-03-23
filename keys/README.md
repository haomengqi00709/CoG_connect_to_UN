# keys/

SSH keys and credentials for CoGs infrastructure.

> **Never commit `.pem` files or secrets here.**
> This folder is gitignored for `*.pem` and `keys/` as a safety net,
> but gitignore is not a security boundary — keep real keys in `~/.ssh/`.

---

## cogs-ec2.pem — EC2 Dev Server (SSH + RDS tunnel)

**Used for:**

- SSH access to the EC2 instance (`15.157.38.92`)
- Opening the RDS SSH tunnel for local development (`pnpm tunnel`)
- Deploying backend and frontend via SCP

**Where to get it:**

- https://tree.taiga.io/project/mukund2114-community-of-guardians/wiki/backend-guide

**Setup (one-time):**

```bash
# Copy the key into the repo's keys/ folder (gitignored — won't be committed)
cp /path/to/cogs-ec2.pem keys/cogs-ec2.pem
chmod 600 keys/cogs-ec2.pem
```

The tunnel script automatically finds `keys/cogs-ec2.pem`.
If that file is missing it falls back to `~/.ssh/cogs-ec2.pem`.

**Verify it works:**

```bash
ssh -i ~/.ssh/cogs-ec2.pem ubuntu@15.157.38.92 "echo connected"
```

---

## Opening the RDS tunnel

With the key in place, open the tunnel in a separate terminal:

```bash
pnpm tunnel
```

This forwards `127.0.0.1:15432` → RDS via EC2.
Keep it running while you use `pnpm dev:remote` or run remote DB commands.

**Remote database connection string (with tunnel open):**

```
postgresql://cog_db_admin:<password>@127.0.0.1:15432/cog_analytics
```

> Password is in `backend/.env.remote` — never commit that file either.

---

## Infrastructure quick reference

| Resource           | Value                                                    |
| ------------------ | -------------------------------------------------------- |
| EC2 IP             | `15.157.38.92`                                           |
| EC2 user           | `ubuntu`                                                 |
| RDS host           | `cog-dev-db.chuqgi0cu6p1.ca-central-1.rds.amazonaws.com` |
| RDS port           | `5432` (via tunnel: `15432`)                             |
| DB name            | `cog_analytics`                                          |
| Backend dir (EC2)  | `/var/www/sdg-analytics-api`                             |
| Frontend dir (EC2) | `/var/www/html`                                          |
| Backend port       | `3000` (internal, proxied by nginx)                      |
