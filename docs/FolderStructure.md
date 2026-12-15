# Folder structure

- `backend/prisma`: schema, database-path resolver, generator and migration runner, versioned SQL migrations.
- `backend/src/constants`, `errors`, `utils`: domain vocabulary, errors, validation and shared client.
- `backend/src/repositories`: shared product graph; `services`: inventory, prediction and shopping logic; `app.ts` and `index.ts`: HTTP and startup.
- `frontend/src/app`: composition and routing; `features`: dashboard, product, inventory and shopping pages/forms; `hooks`: product data; `shared`: configuration, API client, types and presentation.
- `tests`: SQLite migration and API integration, domain, React page/form and Axios tests.
- `docs`: implementation and domain documentation.
