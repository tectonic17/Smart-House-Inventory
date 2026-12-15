# API

All endpoints use `/api` and return `{success,message,data,errors}`. Errors contain a safe message and an array of messages; unknown API paths return JSON 404. JSON bodies are limited to 32 KiB. Dates are `YYYY-MM-DD` household-local calendar dates.

- `GET /config`: categories and units with dimension/factor metadata.
- `GET /products`, `GET /products/:id`: product graphs with lots, prediction and recommendation.
- `POST /products`, `PUT /products/:id`: `{name,category,unit,notes}`. `DELETE /products/:id`: archive; send `{archiveActive:true}` to confirm archiving an active lot.
- `POST /products/:id/purchases`: `{quantity,unit,purchaseDate,notes,useImmediately,openedDate}`. `openedDate` is required only for immediate use and must be null/omitted for stored purchases. Any successful purchase clears `selected`.
- `PUT /purchases/:id`: partial stored-lot updates; active lots accept only `{notes}`. `DELETE /purchases/:id` archives.
- `POST /purchases/:id/start`: `{openedDate}`. `POST /purchases/:id/finish`: `{finishDate}`. `POST /purchases/:id/revert`: explicit completion undo.
- `PUT /products/:id/selection`: `{selected:boolean}`.

The former `/shopping/dashboard`, `/shopping/list` and `/shopping/mode` aliases were removed; use the product graph and selection field. Usage-cycle editing and archiving endpoints are not provided; completed cycle snapshots are managed by finish and revert operations.
