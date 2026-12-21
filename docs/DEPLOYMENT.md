# Deployment — Candy (not deployed by agents)

Local-first. Do **not** create cloud accounts or deploy without founder approval.

## Local setup

```bash
cp .env.example .env
# Set AUTH_SECRET, CANDY_ORDER_MODE=test, bootstrap emails/passwords
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

URLs:

- Storefront FR: `http://localhost:3000/fr`
- Bag / WhatsApp checkout: `/fr/panier` (`/fr/commande` redirects to the bag)
- Admin: `http://localhost:3000/fr/admin/login`

## Environment

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | SQLite `file:./dev.db` locally; Postgres URL in production |
| `AUTH_SECRET` | Auth.js secret |
| `AUTH_TRUST_HOST` | `true` behind proxies |
| `CANDY_ORDER_MODE` | `disabled` \| `test` \| `live` |
| `CANDY_BOOTSTRAP_*` | Seed-only admin users |

## Production sketch (founder-owned)

1. Managed Postgres + change `DATABASE_URL` provider in Prisma schema / docs when ready.
2. Host Next.js Node runtime (not ephemeral FS for SQLite).
3. Set strong `AUTH_SECRET`, rotate bootstrap passwords, `CANDY_ORDER_MODE=disabled` until launch checklist passes.
4. Run migrations, seed **without** test prices (`CANDY_ORDER_MODE=disabled` or `live` with owner-entered prices).
5. HTTPS, backups, and monitoring are founder/host responsibilities — not claimed enabled by this repo alone.

## Health

`GET /api/zones` returns enabled zones when ordering is on; empty when disabled. Prefer app logs over a verbose public health dump.
