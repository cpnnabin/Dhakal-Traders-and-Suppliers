# Task Manager — React Frontend + Cloudflare Worker + D1

A React (.jsx) frontend mirroring the Flutter task-manager app, backed by a Cloudflare Worker API with a D1 database.

## Architecture

```
frontend/          React (Vite 6, React 18, .jsx) — MVVM pattern
  src/
    app.jsx              Root component with custom client-side routing
    main.jsx             Entry point — DI graph + render
    core/
      constants/         AppConstants (endpoints, storage keys)
      network/           ApiClient (fetch wrapper + JWT bearer)
    Data/
      models/            TaskModel, UserModel, AuthResponse
      repositories/      AuthRepositoryImpl, TaskRepositoryImpl, WebsiteRepositoryImpl
    presentation/
      routes/            AppRoutes (named route table)
      screens/           Splash, Login, Register, Home, Profile, DhakalWebsite
      viewmodels/        AuthViewModel, TaskViewModel, WebsiteViewModel, BaseViewModel
      widgets/           CustomButton, CustomTextField, TaskItem, layout, sections
    styles/              app.css
worker/
  src/
    index.js             Cloudflare Worker — auth + tasks CRUD (Web Crypto JWT)
  migrations/
    0001_initial_tables.sql   D1 schema (users, tasks)
wrangler.toml        Wrangler config with D1 binding (DB)
```

## API Endpoints (Worker, proxied via Vite)

All JSON. Auth endpoints return `{ success, token, user }`. Task endpoints return `{ success, data }`.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Get profile |
| PATCH | `/api/auth/me` | Yes | Update profile |
| GET | `/api/tasks` | Yes | List tasks |
| POST | `/api/tasks` | Yes | Create task |
| PATCH | `/api/tasks/:id` | Yes | Update task |
| DELETE | `/api/tasks/:id` | Yes | Delete task |

## Prerequisites

- Node.js (v20+)
- Wrangler: `npm install -g wrangler` (or use `npx wrangler`)
- A Cloudflare account (for `wrangler login`)

## Quick Start

### 1. Create and configure the D1 database

From the project root:

```bash
wrangler d1 create task-manager-db
```

Wrangler prints a `database_id`. Copy it into `wrangler.toml` (already set to `be2429eb-1bb4-428c-94e2-8a7c7fbd5293` for this workspace).

### 2. Apply the D1 migration

Locally (for `wrangler dev`):

```bash
wrangler d1 migrations apply task-manager-db --local
```

Remotely (for production deploy):

```bash
wrangler d1 migrations apply task-manager-db --remote
```

### 3. Start the Worker API

```bash
wrangler dev --port 8787
```

The Worker binds `env.DB` (D1), `env.JWT_SECRET`, and `env.JWT_EXPIRES_IN`.

### 4. Start the frontend

From `frontend/`:

```bash
npm install
npm run dev
```

Vite proxies `/api` → `http://localhost:8787` (the Worker). The app opens at `http://localhost:5173` (or next available port).

### 5. Build for production

```bash
cd frontend
npm run build
```

Output goes to `frontend/dist/`.

## Troubleshooting

### White screen on load

The most common cause is the Worker not running when the frontend tries to reach `/api/*`. Make sure both processes are running:

1. Terminal 1: `wrangler dev --port 8787` (Worker + D1)
2. Terminal 2: `cd frontend && npm run dev` (frontend)

If the Worker isn't reachable, API calls fail and screens show an error/retry state instead of crashing.

### Port conflicts

If port 5173 is in use, Vite picks the next available port. If port 8787 is in use, pass a different `--port` to `wrangler dev` and update `frontend/vite.config.js` accordingly.

### D1 migration errors

If a migration fails, it is rolled back. Re-run after fixing the SQL. Use `--remote` to apply to the production database.

## Files

- `wrangler.toml` — Worker + D1 configuration
- `worker/src/index.js` — Worker API (JWT via Web Crypto, D1 queries)
- `worker/migrations/0001_initial_tables.sql` — D1 schema
- `frontend/vite.config.js` — Vite dev server + `/api` proxy to `:8787`
- `frontend/src/core/constants/appConstants.jsx` — API endpoints
- `frontend/src/core/network/apiClient.jsx` — Fetch wrapper with Bearer token
