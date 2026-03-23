# keys/

SSH keys and credentials for CoGs infrastructure.

> **Never commit `.pem` files or secrets here.**
> This folder is gitignored for `*.pem` and `keys/` as a safety net,
> but gitignore is not a security boundary — keep real keys in `~/.ssh/`.

---

## cogs-ec2.pem — EC2 Dev Server (SSH + RDS tunnel)

**Used for:**

- SSH access to the EC2 instance (see `EC2_HOST` in `backend/.env.remote`)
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
EC2_HOST=$(grep EC2_HOST backend/.env.remote | cut -d= -f2)
ssh -i ~/.ssh/cogs-ec2.pem ubuntu@$EC2_HOST "echo connected"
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
postgresql://<DB_USER>:<DB_PASSWORD>@127.0.0.1:15432/<DB_NAME>
```

> All values are in `backend/.env.remote` — never commit that file.

---

## Infrastructure quick reference

See `backend/.env.remote` for actual values.

| Resource           | Key in .env.remote |
| ------------------ | ------------------ |
| EC2 IP             | `EC2_HOST`         |
| EC2 user           | `ubuntu`           |
| RDS host           | `RDS_HOST`         |
| RDS port           | `5432` (via tunnel: `15432`) |
| DB name            | `DB_NAME`          |
| Backend dir (EC2)  | `/var/www/sdg-analytics-api` |
| Frontend dir (EC2) | `/var/www/html`    |
| Backend port       | `3000` (internal, proxied by nginx) |
