# Nexora

Nexora is split into two independently deployable apps:

- `frontend/` — the Next.js website. Deploy this folder as the Vercel project root.
- `backend/` — the Express and Socket.IO multiplayer server. Deploy this folder as the Render service root.

## Local development

Install dependencies in each app once:

```sh
npm run frontend:install
cd backend && npm install
```

Run `npm run dev` for the website and `npm run backend:dev` for the game server, from the repository root. The frontend reads `NEXT_PUBLIC_ARENA_API_URL` from `frontend/.env.local`. The backend reads `PORT`, `WEB_ORIGIN`, `JWT_SECRET`, and `DATABASE_URL` from `backend/.env`.

For deployment, set the frontend API URL to the public backend URL. On the backend, set `WEB_ORIGIN` to the public frontend URL and configure `JWT_SECRET` and `DATABASE_URL`. The backend listens on Render's `PORT` environment variable.

The backend owns its game rules and avatar data in `backend/src/shared`; it has no source imports from the frontend app.
