# Database schema

Prisma source: [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

```mermaid
erDiagram
  Player ||--o{ GameRoom : hosts
  Player ||--o{ RoomPlayer : joins
  GameRoom ||--o{ RoomPlayer : contains
  GameRoom ||--o{ GameSession : runs
  GameSession ||--o{ GameRound : contains
  GameRound ||--o{ PlayerAnswer : records
  Player ||--o{ PlayerAnswer : submits
  GameSession ||--o{ TournamentResult : awards
  Player ||--o{ TournamentResult : earns
```

## Models and constraints

- `Player`: guest key is unique; nickname is bounded to 24 database characters.
- `GameRoom`: unique six-digit room code, host relation, status, settings JSON and timestamps. Indexes support cleanup and host history.
- `RoomPlayer`: composite primary key `(roomId, playerId)` prevents duplicate membership; retains join and reconnect timestamps.
- `GameSession`: durable game run with lifecycle timestamps.
- `GameRound`: unique `(sessionId, roundNumber)` prevents duplicate rounds; stores mode, challenge id and server deadline.
- `PlayerAnswer`: unique `(roundId, playerId)` prevents duplicate answer records; stores normalized scoring outcome and response time after reveal.
- `TournamentResult`: unique `(sessionId, playerId)` prevents duplicate final placements.

Answer text is persisted only after a round is finalized. Active answer submissions stay in memory. If answer retention policy changes, add a data retention job before launch.

Run `npm run db:generate` and `npm run db:migrate -- --name init` from `backend/` to create the client and first migration. This repository does not include a generated migration because no PostgreSQL service was available in this workspace.
