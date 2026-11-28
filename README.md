# LifeLineX Frontend

React + Vite operations dashboard for the LifeLineX SOS Emergency Response Platform.

## Run

    npm install
    cp .env.example .env     # set VITE_API_URL to your backend
    npm run dev

## What to check first

This frontend was written without access to the backend source, so everything that depends on its
shape is isolated in `src/config/`. Compare these files against your backend before running:

- `app.config.js` - API base URL, auth endpoints (`/auth/login`, `/auth/register`), token and user storage keys, and how the token is read from a login response.
- `modules.js` - one entry per backend module with its REST `endpoint`. Set `enabled: false` or delete any module your backend does not expose. It is the single source for the sidebar, routes and module pages.
- `incident.config.js` - status and priority enum values sent to the backend (`value`), UI labels, the field names read from incidents (`READ_KEYS`) and written to them (`WRITE_KEYS`).

## Behaviour notes

- Auth: token is sent as `Authorization: Bearer <token>`. A 401 on any non-auth request signs the user out.
- Dashboard numbers are computed in the browser from the incident, resource approval and medical inventory lists. If a list cannot be loaded, its cards show "-" instead of a number.
- Incident search, filter, sort and pagination run in the browser on the full list. If your incident collection is very large, move them to query parameters on the backend.
- Module pages infer table columns and form fields from existing records. With no records, the form falls back to a JSON editor.
- Updates use `PUT /<endpoint>/:id`. Change it to `PATCH` in `Incidents.jsx` and `ModulePage.jsx` if your routes use PATCH.
