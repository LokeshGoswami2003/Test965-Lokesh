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

## Fastest deployment (easy way)

If you want the quickest route with minimal setup, use:
- **Render** for backend API
- **Vercel** for frontend

### Deploy backend on Render

1. Push this repo to GitHub.
2. Go to [Render](https://render.com/) and create a **Web Service** from the repo.
3. Set:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Add environment variables:
   - `DATABASE_URL` = your Neon connection string
   - `PORT` = `4000`
   - `CORS_ORIGIN` = your Vercel frontend URL (add later if you do not have it yet)
5. Deploy and copy the backend URL (example: `https://releasecheck-api.onrender.com`).

### Deploy frontend on Vercel

1. Go to [Vercel](https://vercel.com/) and import the same GitHub repo.
2. Set:
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Add env variable:
   - `VITE_API_URL` = your Render backend URL
4. Deploy.

### Final CORS update

After frontend deploy, update backend `CORS_ORIGIN` on Render to your Vercel app URL, then redeploy backend once.
