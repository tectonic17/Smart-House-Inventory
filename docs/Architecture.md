# Architecture

SHI is a single-household React/Vite client and Express API backed by SQLite through Prisma. A Product identifies an item; each Purchase is a distinct lot; a finished lot has one UsageCycle. The `selected` flag on Product is the user's persistent shopping-list selection, separate from computed recommendations. Database indexes enforce one non-archived active lot per product and case-insensitive uniqueness of non-archived product names (an archived name can be reused).

The API returns `{success, message, data, errors}`. Services validate and coordinate domain operations; the product repository loads the product graph in one query; Prisma uses a shared client. Multi-record changes use transactions. Archived records and their relationships remain in SQLite but are excluded from normal views and predictions. Archiving a product archives its lots too; an active lot requires explicit confirmation. Reverting a finished lot explicitly removes its completed cycle, as specified by the lifecycle.

## Run locally

Requires Node 22 and npm. Run `npm install`, `npm run setup`, then `npm run dev`. Open the Vite URL printed in the terminal. Vite proxies `/api` to the Express server on port 3001. Run `npm test` and `npm run build` for checks. Data is kept in `backend/prisma/shi.db` and is not committed.

Prisma uses its JavaScript engine and the SQLite driver adapter. The local SQL migration runner tracks applied migrations in `_shi_migrations`; `npm run setup` generates the client and applies pending migrations without downloading Prisma engine binaries. In environments where a native `better-sqlite3` prebuilt binary is unavailable, a C++ build toolchain and Node headers are required. The `db:generate` command currently assumes a Unix-like shell.
