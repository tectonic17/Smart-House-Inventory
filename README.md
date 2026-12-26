# SHI — Smart Household Inventory

SHI helps one household track products, independent purchase lots, completed consumption cycles, estimated run-out dates and an explicitly selected shopping list. Estimates are not measurements of remaining stock.

## Stack and prerequisites

Node.js 22, npm, React 18, TypeScript, Vite 6, Tailwind 3, Express 4, Prisma 6, SQLite and the better-sqlite3 adapter. Native installation may require a C++ toolchain and matching Node headers if a prebuilt better-sqlite3 binary is unavailable.

## Setup and development

```sh
npm install
npm run setup
npm run dev
```

Open the Vite URL printed by the command. Setup generates Prisma Client and applies the custom SQLite migrations. Re-run `npm run setup` after schema/migration changes. Default data lives in `backend/prisma/shi.db`; back it up before upgrading.

## Build, production and tests

```sh
npm run build
npm start
npm test
npm run test:coverage
```

Production serves the built frontend and `/api` from the same Express origin. The development Vite server proxies `/api` to Express. Nested frontend URLs are served by the production SPA fallback.

## Configuration and security

Set environment variables in the shell before running commands; `.env.example` is a template and is **not** automatically loaded.

- `PORT`: API port, integer 1–65535, default `3001`.
- `SHI_DB`: SQLite file path, absolute or relative to the current working directory; default `backend/prisma/shi.db` in this checkout. Use the same setting for setup and runtime.
- `SHI_LAN`: `0` (default loopback only) or `1` (bind to all interfaces). For example, in PowerShell use `$env:SHI_LAN='1'; npm run dev`.

There is no authentication or authorization. Use localhost or a trusted household network only; do not expose the application publicly without adding suitable access controls. LAN opt-in also relaxes Vite's host check, so use it only on a trusted network.

See [Architecture](docs/Architecture.md), [Data model](docs/DataModel.md), [State machine](docs/StateMachine.md), [Prediction](docs/PredictionEngine.md), [Shopping](docs/ShoppingEngine.md), [API](docs/API.md), and [Folder structure](docs/FolderStructure.md).

## Docker Compose

Install and start Docker Desktop with Docker Compose enabled (on Windows, use Docker Desktop with its supported Linux container backend). The container supplies Node.js 22; a matching host Node.js installation is not required. Run the commands below from the project directory. The image runs as the non-root `node` user (UID/GID 1000); create the host data directory first and ensure it is writable by that user. On Linux, adjust ownership or permissions as needed. Docker Desktop handles bind-mount access differently, so verify write access on your host.

For initial setup in PowerShell:

```powershell
New-Item -ItemType Directory -Force data
docker compose build
docker compose run --rm app node backend/prisma/migrate.cjs
docker compose up -d
docker compose ps
```

On Linux/macOS, use `mkdir -p data` instead of the PowerShell directory command; on Linux, if needed, use `sudo chown 1000:1000 data`. Open `http://localhost:3001`. Stop the application with `docker compose down`; start it again with `docker compose up -d`.

The bind mount stores the SQLite database at `./data/shi.db` on the host (`/app/data/shi.db` in the container). Migrations are explicit: run `docker compose run --rm app node backend/prisma/migrate.cjs` before the first start and when an update requires new migrations. They do not run automatically at startup. Before upgrading or migrating an existing database, stop the application and back up the entire `data` directory, including any SQLite sidecar files; verify the backup and mount before running migrations.

`SHI_DB` is resolved by SHI's custom runtime and migration scripts. The datasource URL in `backend/prisma/schema.prisma` is not the authoritative database configuration for either script. The custom migration runner is authoritative; do not replace it with Prisma `migrate deploy` or `db push`.

The host port is bound only to `127.0.0.1:3001`. SHI has no authentication: do not publish it to a LAN or the public internet. The production dependency installation omits both dev and optional packages to avoid installing the optional Prisma CLI peer. Runtime SQLite support and the SQL migration runner are retained; Prisma Client is generated in the builder stage.

For local development with Node 22 and npm installed, run `npm ci`, `npm run db:generate`, `npm run build`, and `NODE_ENV=test npm test` (in PowerShell, set `$env:NODE_ENV='test'` before `npm test`).

React Router 7 retains the existing declarative `BrowserRouter` routes; transition scheduling is explicitly disabled to retain the previous v6 default. The v6-to-v7 migration guide's multi-segment splat and data-router changes do not apply to SHI's current route definitions.
