# Guess Who

Real-time multiplayer party game over WebSockets. Players join a four-letter room,
sit around a virtual table, and hide cards (text and/or image) in front of other
players. The host can switch between five modes:

- **Who am I** — leave a secret card on someone’s forehead.
- **Impostor** — everyone gets the same word except one player.
- **Spy** — everyone gets the same location except one player.
- **Questions** — draw a random question or prompt and answer out loud. The host
  can deal one per player in order, let the drawer point at who answers, or open
  the floor to everyone.
- **Cards** — a prompt with a blank appears, everyone writes an answer, the cards
  are shuffled, and the table votes. Ties can go to a re-vote; winners collect
  points on a scoreboard.

Vanilla Node server, React 19 client, no database: room state lives in memory.

## Structure

```
guess-who/
├─ apps/
│  ├─ client/          React + Vite app
│  │  ├─ public/       favicon and Apple touch icon
│  │  └─ src/
│  │     ├─ components/  UI pieces (login, table, cards, sheets)
│  │     ├─ game/        useGame: WebSocket + room state + reconnect
│  │     ├─ i18n/        English/Spanish strings and provider
│  │     ├─ lib/         storage, image, clock, message helpers
│  │     └─ styles/      tokens, base, table, overlays, avatar
│  └─ server/          Node HTTP + WebSocket server
│     ├─ index.js      entry point
│     └─ src/
│        ├─ config.js  constants, limits, seed word/location lists
│        ├─ game.js    rooms, rounds, cards, clock, message dispatch
│        ├─ http.js    static serving of the client build
│        └─ server.js  HTTP/WSS wiring and timers
├─ scripts/dev.mjs     runs both workspaces together
├─ DESIGN.md           visual and UX system
└─ AGENTS.md           repository notes for coding agents
```

## Requirements

- Node.js 20+ (the deployment uses Node 24).
- npm. The repository is an npm-workspaces monorepo.

## Development

```bash
npm install
npm run dev
```

- Client: http://localhost:5173 (Vite, proxies `/ws` to the server).
- Server: http://localhost:3001.

`npm run dev` starts both processes with prefixed logs.

## Build and run

```bash
npm run build
npm start
```

`npm run build` writes the client to `apps/client/dist`. The server serves that
folder and answers 404 with `Client not built...` when it is missing.

`PORT` overrides the server port (default `3001`).

## Client / server URL

By default the client connects to the same origin at `/ws` — that is what the
Render deployment and `npm run dev` use.

If the client is hosted separately (for example on Vercel), set
`VITE_SERVER_URL` to the game server origin. See `apps/client/.env.example`.

## Persistence

The browser remembers:

- `gw.lang` — `en` or `es`.
- `gw.name` — last username.
- `gw.code` — last room code, used by the “Rejoin” button.

Rooms themselves are not persisted. A server restart clears every room.

## Room lists

Every game uses editable lists: words (Impostor), locations (Spy), questions and
comments (Questions), and prompt cards (Cards). The host can add one entry per
`Enter`, import `.txt` files, clear a list, or restore the default entries. A room
switch can let everyone add entries; removing, clearing and resetting stay
host-only.

## Avatars

Each player has a paper-cut character built from a **body** (six silhouettes),
a **face** (six expressions) and a **color** (nine glaze gradients). Click your
own seat to open the avatar studio, preview the combination, pick a random one
or save a new look. The server stores `{ body, face, color }` and validates it
against the palette sent in `welcome`.

## Deployment

- **Render** (`render.yaml`): `npm ci && npm run build`, then `npm start`.
- **Vercel** (`vercel.json`): builds the client workspace and publishes
  `apps/client/dist`; point `VITE_SERVER_URL` at the game server.

## Documentation

- [`DESIGN.md`](DESIGN.md) — color tokens, layout rules, component behavior,
  motion, accessibility, and a map of the client source.
- [`DEPLOY.md`](DEPLOY.md) — Render and Vercel configuration, build/start commands,
  environment variables, invite links, and deployment troubleshooting.
- [`AGENTS.md`](AGENTS.md) — architecture gotchas and conventions for agents.
