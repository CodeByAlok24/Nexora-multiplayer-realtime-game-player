# Office Arena backend

Express and Socket.IO service for authoritative room, round, answer, scoring and tournament state. It is deliberately independent from React Three Fiber.

## Local setup

```sh
cp .env.example .env
# Set a PostgreSQL DATABASE_URL and a random JWT_SECRET.
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run dev
```

The backend listens on port `4000`; the Next app is expected at `http://localhost:3000`. During development without `DATABASE_URL`, the service can run with memory persistence for local protocol work. Production startup requires both `DATABASE_URL` and `JWT_SECRET`.

Set the frontend's `NEXT_PUBLIC_ARENA_API_URL` to the backend's browser-reachable URL. On a second device, use the development machine's LAN address (for example `http://192.168.1.20:4000`) and add the frontend origin on that address to `WEB_ORIGIN`. `localhost` on a phone refers to the phone itself.

### Testing from a phone

Use the computer's Wi-Fi IPv4 address in both app origins. In `frontend/`, create `.env.local`:

```sh
NEXT_PUBLIC_ARENA_WEB_URL=http://192.168.1.20:3000
NEXT_PUBLIC_ARENA_API_URL=http://192.168.1.20:4000
```

Replace `192.168.1.20` with the computer's LAN address. In `backend/.env`, set:

```sh
WEB_ORIGIN=http://localhost:3000,http://192.168.1.20:3000
```

Install frontend dependencies with `npm run frontend:install` and backend dependencies from this directory with `npm install`. Then start the backend with `npm run backend:dev` and the frontend with `npm run dev`. Open `http://192.168.1.20:3000` on the phone and scan a newly generated invite QR. Both devices need to be on the same network. Restart both dev servers after changing the environment files.

Useful commands:

```sh
npm run backend:build
npm run backend:test
npm --prefix backend run db:deploy
```

## Runtime behavior

- Every guest first calls `POST /api/sessions/guest` with a random, stable guest key. The returned signed bearer token is the player capability.
- REST owns room creation and discovery. Socket.IO owns live joins, state updates, lobby/game controls and reconnection snapshots.
- One process owns all active room state in memory. PostgreSQL stores player identity, room metadata, sessions, completed round answers and final results.
- The service intentionally does not publish answer keys in a playing round snapshot. Result objects reveal them after the round ends.
- The Next frontend uses these REST and Socket.IO contracts for room creation, lobby snapshots, gameplay, round results and rematches. Zustand is a render cache populated by backend snapshots; it is not authoritative.
- Socket.IO serves its browser client from `/socket.io/socket.io.js`; the Next app loads it from `NEXT_PUBLIC_ARENA_API_URL` on demand, so no separate browser-client package is required in the frontend install.
- If persistence calls fail during a live match, the process continues with in-memory room state and logs the persistence error. A restart then loses active rooms and any records that failed to write.

## Runtime dependencies

The backend has its own `package.json`, so its server-only dependencies do not enter the Next client bundle. Install dependencies from this directory. The first environment build needs registry access for Socket.IO and Prisma packages.
