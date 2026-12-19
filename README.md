# Hotel Asset

Asset and inventory management for hotels: buildings (entities), rooms (locations), materials, stock per room, transfers between rooms and write-offs, with role-based access.

## Stack

| Layer | Choice |
| --- | --- |
| Monorepo | pnpm workspaces + Turborepo, TypeScript (strict) |
| API | NestJS 10, Prisma 6, SQLite (no database server or Docker needed) |
| Web | React 18, Vite, React Router, TanStack Query, React Hook Form, Tailwind |
| Contracts | Zod schemas in `packages/contracts`, shared by API validation and web forms |
| Tests | Jest + Supertest (API), Vitest (web, contracts), Playwright (end-to-end) |

SQLite is the default so the project runs anywhere with Node. Switching to PostgreSQL or MySQL only requires changing the `provider` and `DATABASE_URL` in `apps/api/prisma/schema.prisma` and regenerating the migration.

## Layout

```
apps/api/src
  config/       validated environment (Zod)
  common/       exception filter, validation pipe, decorators
  prisma/       PrismaService
  modules/      auth, users, entities, locations, materials, inventory, transfers, write-offs
                (module / controller / service / repository per domain)
apps/web/src
  app/          router, layout, route guards
  lib/          api client (token refresh), auth provider, query helpers
  features/     one folder per domain (api hooks, pages, dialogs)
  components/   shared UI (DataTable, FormDialog, ConfirmDialog, ui/*)
packages/contracts   request/response schemas and types
```

Stock rules live in one place: `InventoryService.adjust()`. Transfers and write-offs run it inside a database transaction, so a failed operation leaves nothing half-applied.

## Getting started

Requires Node 20+ and pnpm.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env      # then set the JWT secrets and SEED_ADMIN_PASSWORD
cp apps/web/.env.example apps/web/.env
pnpm --filter @hotel-asset/contracts build
pnpm db:migrate                             # creates the SQLite database
pnpm db:seed                                # creates the admin user from SEED_ADMIN_*
pnpm dev                                    # API on :5000, web on :5173
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm lint` / `pnpm typecheck` / `pnpm build` | Quality gates across all packages |
| `pnpm test` | Unit and API integration tests |
| `pnpm test:e2e` | Playwright flow: login, stock, transfer, write-off |

## API

All routes except `POST /auth/login`, `/auth/refresh` and `/auth/logout` require a bearer token. `/users` is admin-only.

`/entities`, `/locations`, `/materials` (`?unused=true`), `/users`: `GET`, `POST`, `PATCH /:id`, `DELETE /:id`
`/inventory`: `GET`, `POST` (add stock) · `/transfers`, `/write-offs`: `GET`, `POST`

Errors always look like `{ "code": "...", "message": "...", "details": ... }`.
