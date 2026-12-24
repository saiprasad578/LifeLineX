# SOS Emergency Response Platform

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

## Requirements

- Node.js 18+
- MongoDB 6+

## Quick Start (Single Command)

From the repository root:

```bash
npm run install:all
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Configure `MONGO_URI` and `JWT_SECRET` in `server/.env`, then start both the backend and frontend together:

```bash
npm run dev
```

This runs both the Express server and the Vite client (`http://localhost:5173`) in one terminal.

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
cp .env.example .env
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
