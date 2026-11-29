# LifeLineX Frontend

<<<<<<< HEAD
React + Vite operations dashboard for the LifeLineX SOS Emergency Response Platform.

## Run

    npm install
    cp .env.example .env     # set VITE_API_URL to your backend
    npm run dev

## What to check first
=======
A MERN-stack emergency response management platform designed to support emergency operations through a centralized dashboard, authentication, and modular CRUD APIs.

## Features

- React-based emergency management dashboard
- JWT-based authentication
- Role-based access control
- Reusable CRUD API architecture
- MongoDB database integration

## Modules

- Communication Channels
- Road Blockage Reports
- Facility Inspections
- Incident Translations
- Transportation Requests
- Weather Impact Assessments
- Operations Shift Schedules
- Communication Transcripts
- Resource Approval Requests
- Situation Reports
- Public Announcements
- Medical Supply Inventory
- Volunteer Attendance
- Infrastructure Damage Assessments
- Incident Cost Estimates
- Response Feedback
- Dashboard Preferences

## Tech Stack

- **Frontend:** React.js, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT
- **API:** REST
>>>>>>> upstream/main

This frontend was written without access to the backend source, so everything that depends on its
shape is isolated in `src/config/`. Compare these files against your backend before running:

<<<<<<< HEAD
- `app.config.js` - API base URL, auth endpoints (`/auth/login`, `/auth/register`), token and user storage keys, and how the token is read from a login response.
- `modules.js` - one entry per backend module with its REST `endpoint`. Set `enabled: false` or delete any module your backend does not expose. It is the single source for the sidebar, routes and module pages.
- `incident.config.js` - status and priority enum values sent to the backend (`value`), UI labels, the field names read from incidents (`READ_KEYS`) and written to them (`WRITE_KEYS`).

## Behaviour notes

- Auth: token is sent as `Authorization: Bearer <token>`. A 401 on any non-auth request signs the user out.
- Dashboard numbers are computed in the browser from the incident, resource approval and medical inventory lists. If a list cannot be loaded, its cards show "-" instead of a number.
- Incident search, filter, sort and pagination run in the browser on the full list. If your incident collection is very large, move them to query parameters on the backend.
- Module pages infer table columns and form fields from existing records. With no records, the form falls back to a JSON editor.
- Updates use `PUT /<endpoint>/:id`. Change it to `PATCH` in `Incidents.jsx` and `ModulePage.jsx` if your routes use PATCH.
=======
- Node.js 18+
- MongoDB 6+

## Installation

### Backend

```bash
cd server
npm install
cp .env.example .env
```

Configure `MONGO_URI` and `JWT_SECRET` in `server/.env`.

Start the backend:

```bash
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| GET | `/api/auth/me` |

### Modules

| Method | Endpoint |
|---|---|
| GET | `/api/modules` |
| GET | `/api/modules/:module` |
| POST | `/api/modules/:module` |
| GET | `/api/modules/:module/:id` |
| PATCH | `/api/modules/:module/:id` |
| DELETE | `/api/modules/:module/:id` |

Module endpoints require a valid bearer token.



## Development Status

This project is under active development. It is not yet certified for real-world emergency dispatch operations.
>>>>>>> upstream/main
