# Security notes

## Trust boundaries

- Guest bearer JWTs identify a player. Never accept player id, host id, score, correctness, rank, or server deadline from a client as authority.
- Every Socket.IO connection authenticates before accepting events. Each command validates membership and host rights in `RoomService`.
- Zod schemas limit names, game ids, settings, answer types, room codes and payload sizes. Nicknames reject markup punctuation and cap at 20 user-visible characters.
- Socket payloads are capped at 16 KiB; REST JSON at 32 KiB; REST and socket actions have rate limits.
- Duplicate answers are rejected in memory before score calculation. The database also has a unique `(roundId, playerId)` constraint.
- Game public data excludes answer keys. Reveal data is emitted only after the server has finalized the round.
- CORS uses an explicit `WEB_ORIGIN` allowlist. Configure HTTPS at the edge in production.

## Deployment requirements

- Set a unique high-entropy `JWT_SECRET` and PostgreSQL `DATABASE_URL`.
- Do not run multiple app instances until active state and timer ownership are moved to Redis and Socket.IO’s Redis adapter is configured.
- Keep database credentials and `.env` files out of version control.
- Use a trusted reverse proxy and set Express proxy trust explicitly only for the deployment topology.
- Add log redaction and retention to the host platform; the app logs request ids and operational errors, not authorization headers or answer payloads.

## Operational limitation

Active rooms are currently in process memory. A restart drops active rounds, answer maps, connection status and timers. PostgreSQL retains completed sessions and results. A production deployment needing restart recovery must persist an authorized snapshot and restore active deadlines before advertising high availability.

## Frontend security follow-up

The current Next app still bundles the original local challenge bank and performs local room transitions. That client bundle includes correct answers. The backend implementation does not send those keys, but production security is incomplete until the frontend switches to the backend and public challenge data is split from server-only answer data.
