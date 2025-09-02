# masterbooks-core (clean starter)

Single-tenant ERP starter with:
- React 18 (Vite) app
- Express (TypeScript, ESM) API
- PostgreSQL (Neon) via `pg` + Drizzle ORM (for queries only)
- **Per-carton pricing** (no `selling_unit`), BtlQty -> CtnQty conversion handled in UI

## Setup

1) Install Node 20+ and pnpm 9+
2) Create a Neon DB named `masterbooks_core` (already done per chat)
3) Set your `.env` at repo root from `.env.example`
4) Initialize DB schema & sample data:
   ```bash
   pnpm i
   pnpm run db:init
   ```
5) Run dev servers:
   ```bash
   pnpm dev
   ```
   - API: http://localhost:8080/api/health
   - APP: http://localhost:5173

## Notes
- Do **not** run drizzle migrations yet; schema is created by SQL in `db/init.sql`.
- Later we can add multi-tenant and migrations cleanly.
