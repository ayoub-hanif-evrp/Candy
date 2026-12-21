# Catalogue migration rollback

Local working database: `prisma/dev.db` (`DATABASE_URL=file:./dev.db`).

A restorable copy was taken before Prompt 09 order fields:

```text
backups/pre-p09-20261220-193328.db
```

That copy was restored into disposable `backups/restore-check-p09.db`. Item, product, pack, order, stock, user, media, commercial and category counts matched the working database. The Prompt 09 migration only adds order columns and indexes; historical website orders remain `source=web`.

Earlier copies:

```text
backups/dev-20261220-122242.db
```

A later copy was taken before the draft-price columns:

```text
backups/pre-draft-price-20261220.db
```

That backup was restored into disposable `backups/restore-check.db` and the commercial, stock, zone, settings and user counts matched the source. The disposable restore file was then deleted. Backups stay out of Git.

## Restore the pre-migration database

Stop the Next.js server first so SQLite is not locked.

```powershell
Copy-Item backups\pre-p09-20261220-193328.db prisma\dev.db -Force
```

If uploaded media exists later:

```powershell
Remove-Item storage -Recurse -Force -ErrorAction SilentlyContinue
Copy-Item backups\storage-<stamp> storage -Recurse
```

## Re-apply the catalogue schema

```powershell
npx prisma migrate deploy
npm run db:import-catalog
```

Bootstrap seed is create-only:

```powershell
npm run db:seed
```

Demo prices and stock may be written only to an isolated database:

```powershell
$env:CANDY_ALLOW_DEMO_SEED = "1"
$env:DATABASE_URL = "file:./test.db"
npm run db:seed:demo
```

Do not run demo seed against `prisma/dev.db`. Do not use `prisma migrate reset` on the family database.
