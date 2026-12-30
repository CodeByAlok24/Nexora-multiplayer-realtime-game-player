# Socket.IO events

Socket path is the default `/socket.io`. Connect with `auth: { token }` using the guest bearer token from `POST /api/sessions/guest`. All request events use an acknowledgement shaped as `{ ok: true, data }` or `{ ok: false, error: { code, message } }`.

```mermaid
sequenceDiagram
  participant Host
  participant Gateway as Socket.IO gateway
  participant Room as RoomService
  participant Players
  Host->>Gateway: game:start(code)
  Gateway->>Room: authorize host / start round
  Room-->>Players: room:snapshot(public challenge, deadline)
  Players->>Gateway: answer:submit(code, roundIndex, value)
  Gateway->>Room: validate membership, deadline, duplicate
  Room-->>Players: room:snapshot(answered ids only)
  Room-->>Players: room:snapshot(results after reveal)
  Host->>Gateway: round:advance(code)
  Gateway->>Room: next round or complete tournament
```

## Client to server

| Event | Payload | Authorization |
| --- | --- | --- |
| `room:join` | `{ code, avatar? }` | Guest session; room open or existing member reconnecting |
| `room:leave` | `{ code }` | Room member |
| `player:rename` | `{ code, nickname }` | Room member, lobby only |
| `room:settings` | `{ code, settings }` | Host, lobby only |
| `game:start` | `{ code }` | Host, lobby, at least two players |
| `answer:submit` | `{ code, answer: { value, roundIndex } }` | Room member, active round, one answer |
| `round:advance` | `{ code }` | Host, results state |
| `game:rematch` | `{ code }` | Host, completed state |
| `room:sync` | `{ code }` | Existing member; returns latest snapshot |

`submittedAtClient` may be sent by old clients but is ignored. The server timestamp and deadline decide acceptance and scoring.

## Server to client

- `room:snapshot`: a full authorized public snapshot. During a live round this includes public prompt/options, `deadlineAt`, `answeredPlayerIds`, player scores and no answer key or other player answer values.
- `room:closed`: `{ code, reason }` after a room is empty, expired or removed.
- `room:error`: reserved for asynchronous room-level errors.

Room state changes are emitted to `room:{code}`. Socket.IO automatically reconnects; clients should call `room:sync` after reconnect. The server retains a single-player capability token and rechecks membership for synchronization.

## State visibility

Correct answers, accepted alternatives and scoring logic remain in the server game mode implementation. Round answers and `answerLabel` are included only after the round transitions to `results`. Never add internal answer maps or session secrets to `RoomSnapshot`.
