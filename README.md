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
