# Backend architecture

## Boundaries

`backend/src/http.ts` owns REST parsing, auth middleware, rate limiting and safe errors. `backend/src/socket.ts` authenticates Socket.IO sessions, validates event payloads and delegates commands. `backend/src/room-service.ts` owns room lifecycle, host authorization, deadlines, idempotent answer submission, score updates and snapshots. `backend/src/game-engine.ts` adapts each game mode to the common round interface. `backend/src/persistence.ts` persists durable records through Prisma; in-memory room state keeps answer traffic off PostgreSQL.

The 3D renderer is not part of this boundary. Clients receive JSON snapshots, public challenges and timestamps.

```mermaid
flowchart LR
  Browser[Next.js player browser] -->|REST: guest, create, lookup| API[Express API]
  Browser <-->|Socket.IO: room and game events| SIO[Socket.IO gateway]
  API --> Service[RoomService]
  SIO --> Service
  Service --> Engine[Game mode engine]
  Service --> Memory[(Active rooms in memory)]
  Service --> Repo[Persistence service]
  Repo --> PG[(PostgreSQL / Prisma)]
```

## Room lifecycle

```mermaid
stateDiagram-v2
  [*] --> LOBBY: create room
  LOBBY --> PLAYING: host starts / 2+ players
  PLAYING --> RESULTS: deadline or all answers
  RESULTS --> PLAYING: host advances / more rounds
  RESULTS --> COMPLETED: final round
  COMPLETED --> LOBBY: host rematch
  LOBBY --> CLOSED: empty or inactive cleanup
```

## Active state and scaling

The first deployment is one Node process. A `Map` holds active rooms, current public round data, private answer maps and deadline timers. PostgreSQL stores room metadata and durable match records. PostgreSQL is not used as a high-frequency event bus.

Process restart loses live rooms and timer state. Completed records remain available. Run one instance until the Redis adapter and shared room state are implemented. For horizontal scaling, move room aggregates and timer ownership to Redis, use `@socket.io/redis-adapter`, and make room transitions atomic with a room revision or Redis script. Do not enable multiple API instances with the current in-memory authority.

## Frontend integration status

The Next app now lives in `frontend/` and uses REST for guest sessions and room create/lookup/join, and Socket.IO for room snapshots, lobby actions, answers, results, and rematches. Zustand holds only an ephemeral render cache populated by server snapshots. The backend owns its authoritative challenge rules and avatar data under `backend/src/shared`, so it builds independently from the frontend. The browser receives only the server's public challenge shape during play; result snapshots reveal answer labels after finalization.

The frontend and backend each have their own package manifest and lockfile. The backend currently keeps active room state in one process; restarting it drops active rooms even when PostgreSQL is configured.
