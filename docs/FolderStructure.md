# Folder structure

- `backend/prisma`: Prisma schema, SQL migrations and the local migration runner.
- `backend/src/constants`, `errors`, `utils`: domain thresholds, typed errors, validation, unit/date utilities and the shared database client.
- `backend/src/repositories`: product graph reads; `services`: inventory lifecycle, predictions and shopping decisions; `app.ts`: HTTP routes and error responses.
- `frontend/src/app`: routing, layout and connected pages; `features`: reusable product and purchase forms; `shared`: API client, types, formatting and modal.
- `tests`: calculation, API integration and React form tests.

The client calls the API through one Axios interceptor. Pages refresh the product graph after mutations, so dashboard, inventory, recommendations and shopping selections share the same backend-derived data.
