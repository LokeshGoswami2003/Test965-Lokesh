# ReleaseCheck

ReleaseCheck is a small full-stack app to track release readiness with a checklist.

It is intentionally simple:
- `client`: React + Vite single-page frontend
- `server`: Node.js + Express API
- PostgreSQL database (Neon works perfectly)

## What this app does

- Shows a list of all releases
- Lets you create a release (name, due date, optional notes)
- Lets you check and uncheck release steps
- Auto-computes release status:
  - `planned`: no steps completed
  - `ongoing`: at least one step completed
  - `done`: all steps completed
- Lets you update additional notes
- Lets you delete a release

## Project structure

```text
.
├── client
│   └── src
│       ├── components
│       ├── hooks
│       ├── services
│       ├── types
│       └── utils
└── server
    └── src
        ├── constants
        ├── routes
        └── utils
```

## Run locally

### 1) Backend env

Create `server/.env`:

```env
DATABASE_URL=postgresql://neondb_owner:npg_XmtnLMR5IOg6@ep-small-tooth-aoz5o0bn-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

### 2) Frontend env

Create `client/.env`:

```env
VITE_API_URL=http://localhost:4000
```

### 3) Install dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 4) Start the backend

```bash
cd server
npm run dev
```

### 5) Start the frontend

Open a second terminal:

```bash
cd client
npm run dev
```

App URL: `http://localhost:5173`

## API endpoints

Base URL: `http://localhost:4000/api`

### Health

- `GET /health` - health check

### Releases

- `GET /releases` - get all releases
- `POST /releases` - create a release
- `PATCH /releases/:id` - update additional info
- `PATCH /releases/:id/steps` - update completed step indexes
- `DELETE /releases/:id` - delete a release

### Shared steps

- `GET /releases/meta/steps` - get checklist steps used for all releases

## Request/response examples

`POST /releases`

```json
{
  "name": "Version 1.2.0",
  "dueDate": "2026-04-28T09:00:00.000Z",
  "additionalInfo": "Optional notes"
}
```

Response:

```json
{
  "release": {
    "id": 1,
    "name": "Version 1.2.0",
    "dueDate": "2026-04-28T09:00:00.000Z",
    "additionalInfo": "Optional notes",
    "completedSteps": [],
    "status": "planned"
  }
}
```

`PATCH /releases/:id/steps`

```json
{
  "completedSteps": [0, 2, 4]
}
```

## Database schema

Table: `releases`

```sql
CREATE TABLE IF NOT EXISTS releases (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  due_date TIMESTAMPTZ NOT NULL,
  additional_info TEXT,
  completed_steps INTEGER[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## Notes

- Steps are fixed in `server/src/constants/steps.js`.
- Status is computed in `server/src/utils/status.js` and is not stored in the database.
