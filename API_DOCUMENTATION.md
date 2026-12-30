# API documentation

Base URL defaults to `http://localhost:4000`. JSON errors use `{ error: { code, message } }`. Authenticated endpoints require `Authorization: Bearer <guest-token>`.

| Method / path | Auth | Description |
| --- | --- | --- |
| `GET /health` | No | Service health and whether PostgreSQL is configured |
| `POST /api/sessions/guest` | No | Create or resume a guest player session |
| `POST /api/rooms` | Yes | Create a lobby and return its public snapshot |
| `GET /api/rooms/:code` | Yes | Look up a public room snapshot |
| `POST /api/rooms/:code/join` | Yes | Join a lobby or resume existing membership |
| `PATCH /api/rooms/:code/settings` | Yes, host | Update lobby settings |
| `GET /api/players/me/history?take=20` | Yes | Return the player’s persisted tournament results |
| `GET /api/leaderboard` | Yes | Aggregate persisted final scores by player |

## Create or resume guest session

`POST /api/sessions/guest`

```json
{ "guestKey": "a-client-generated-random-key-at-least-16-chars", "nickname": "CoffeeFueled", "avatar": 0 }
```

Response `201`:

```json
{ "data": { "token": "<signed bearer token>", "player": { "playerId": "...", "nickname": "CoffeeFueled", "guestKey": "..." } } }
```

Keep the guest key and token in browser storage. The guest key is not embedded in the JWT claims. Do not log bearer tokens.

## Create room

`POST /api/rooms`

```json
{
  "nickname": "CoffeeFueled",
  "avatar": 0,
  "settings": { "gameId": "speed-quiz", "maxPlayers": 8, "rounds": 5, "roundDuration": 30 }
}
```

Room codes are six digits. Valid round counts are 3, 5 and 7; durations are 15, 30, 45 and 60 seconds; capacity is 2–12.

## Join

`POST /api/rooms/:code/join` with `{ "avatar": 2 }` and optional nickname. New players may join only in `lobby`. Existing players may reconnect to an active room.

## Error codes

Common codes include `UNAUTHORIZED`, `VALIDATION_ERROR`, `ROOM_NOT_FOUND`, `ROOM_FULL`, `ROOM_IN_PROGRESS`, `NICKNAME_TAKEN`, `HOST_ONLY`, `NOT_A_MEMBER`, `ROUND_CLOSED`, `STALE_ROUND`, `DUPLICATE_ANSWER`, `ROUND_EXPIRED`, and `RATE_LIMITED`.

Live game commands and snapshot details are documented in [`SOCKET_EVENTS.md`](SOCKET_EVENTS.md).
