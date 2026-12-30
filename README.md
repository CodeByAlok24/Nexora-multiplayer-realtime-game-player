# Nexora

Nexora is a browser-based multiplayer game room for quick team competitions. Create a room, invite players with a code or QR link, and play together from desktop or mobile browsers.

## Games

- **Speed Quiz** — choose an answer before the round timer ends.
- **Guess the Emoji** — solve a phrase or title from emoji clues.
- **Word Scramble** — unscramble the word before time runs out.

## How it works

The project has two deployable apps:

- **Frontend:** Next.js, React, and Socket.IO client logic. It handles the website, room setup, lobby, game screens, results, and responsive UI.
- **Backend:** Express and Socket.IO. It issues guest sessions, validates room actions, manages live game state, timers, answers, and scores.
- **Database:** PostgreSQL through Prisma. It stores players, rooms, sessions, answers, and completed results.

REST endpoints handle guest sessions and room setup. Socket.IO carries live lobby and gameplay updates. The backend is authoritative for game state and scoring. Live rooms are held in the backend process; restarting that process ends active rooms. Run one backend instance unless shared room state and a Socket.IO adapter are added.

## Repository layout

```text
frontend/                 Next.js web app (Vercel root)
  app/                    Pages and layouts
  components/             UI, game, lobby, and scene components
  lib/realtime/           REST and Socket.IO client
backend/                  Express and Socket.IO service (Render root)
  prisma/schema.prisma    Database schema
  prisma/migrations/      Versioned PostgreSQL migrations
  src/                    API, sockets, rooms, persistence, and game rules
```

## Requirements

- Node.js and npm
- PostgreSQL for persistent local development

## Local development

Install dependencies from the repository root:

```sh
npm run frontend:install
cd backend
npm ci
cd ..
```

Create local environment files:

```sh
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

Set `DATABASE_URL` in `backend/.env` to your local PostgreSQL connection string. The backend can run without it in development using in-memory persistence, but room and match data will not survive a restart.

Start the frontend and backend in separate terminals, from the repository root:

```sh
npm run dev
```

```sh
npm run backend:dev
```

Open `http://localhost:3000`. The backend listens on `http://localhost:4000` by default.

To apply the committed Prisma migrations to the configured database:

```sh
cd backend
npm run db:deploy
```

## Environment variables

### Frontend (`frontend/.env.local`)

| Variable | Purpose | Local example |
| --- | --- | --- |
| `NEXT_PUBLIC_ARENA_API_URL` | Public base URL for REST and Socket.IO | `http://localhost:4000` |
| `NEXT_PUBLIC_ARENA_WEB_URL` | Optional explicit base URL for invite links | `http://localhost:3000` |

### Backend (`backend/.env`)

| Variable | Purpose | Local example |
| --- | --- | --- |
| `PORT` | HTTP and Socket.IO port; Render supplies this in production | `4000` |
| `WEB_ORIGIN` | Comma-separated allowed frontend origins | `http://localhost:3000` |
| `JWT_SECRET` | Signs guest session tokens | Use a long random value outside local development |
| `JWT_TTL` | Guest token lifetime | `30d` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@localhost:5432/nexora` |

Never commit `.env`, `.env.local`, or production credentials. The `.env.example` files contain placeholders only.

## Deployment

### Backend on Render

Create a **Node web service** from this repository with:

- Root directory: `backend`
- Build command: `npm ci && npm run db:deploy && npm run build`
- Start command: `npm start`
- Health check path: `/health`

Set these backend environment variables in Render:

- `DATABASE_URL`: the PostgreSQL **Internal Database URL** from a database in the same Render region
- `JWT_SECRET`: a generated random secret
- `WEB_ORIGIN`: the deployed Vercel origin, with no trailing slash

The committed migration is applied by `db:deploy` during the build. The health endpoint returns JSON with `ok: true`; `databaseConfigured: true` means the variable is set, not that a database query has succeeded.

### Frontend on Vercel

Create a Vercel project using `frontend/` as the project root. Add this production environment variable:

```text
NEXT_PUBLIC_ARENA_API_URL=https://nexora-multiplayer-realtime-game-player.onrender.com
```

Redeploy after changing the variable because Next.js includes public environment values at build time. The frontend is currently available at [nexora-delta-amber-89.vercel.app](https://nexora-delta-amber-89.vercel.app).

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Next.js frontend |
| `npm run build` | Build the frontend |
| `npm run lint` | Type-check the frontend |
| `npm run backend:dev` | Start the backend in watch mode |
| `npm run backend:build` | Generate Prisma Client and compile the backend |
| `npm run backend:test` | Run backend tests |
| `cd backend && npm run db:deploy` | Apply committed database migrations |

## Troubleshooting

- **Browser requests go to `localhost:4000`:** set `NEXT_PUBLIC_ARENA_API_URL` in the Vercel production environment and redeploy.
- **The backend root shows `Cannot GET /`:** use `/health` to check the service; there is no homepage route on the API.
- **Guest session or room creation returns 500:** inspect Render logs, confirm `DATABASE_URL`, and ensure the Prisma migration deploy succeeded.
- **Mobile invite links use localhost:** set `NEXT_PUBLIC_ARENA_WEB_URL` to the public frontend origin or allow the app to use the current browser origin.

## Project documents

- [API documentation](API_DOCUMENTATION.md)
- [Socket event reference](SOCKET_EVENTS.md)
- [Backend architecture](BACKEND_ARCHITECTURE.md)
- [Database schema notes](DATABASE_SCHEMA.md)
- [Security notes](SECURITY.md)
