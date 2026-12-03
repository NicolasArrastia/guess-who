# AGENTS.md

## Project

Real-time multiplayer party game over WebSockets: players join a 4-letter room code, sit around a virtual table, and hide cards (text and/or image) in front of other players. No framework on the server, React 19 on the client, no persistence.

npm workspaces monorepo:

- `apps/client/` — React + Vite app. `src/game/useGame.js` owns the socket, reconnect logic, room state, and localStorage. UI lives in `src/components`; styles in `src/styles`.
- `apps/server/` — single Node process: `index.js` starts `src/server.js`, which serves `apps/client/dist` and handles all game logic. In-memory state only.
- `scripts/dev.mjs` — runs both workspaces together for development.

## Commands (use npm — the tooling spawns `npm`, not pnpm)

- `npm run dev` — start server (port 3001, `node --watch`) **and** Vite dev server (port 5173, proxies `/ws` to the server). This is the dev workflow.
- `npm run build` — build the client to `apps/client/dist`. Required before `npm start`: the server serves that folder and 404s with "Client not built" otherwise.
- `npm start` — production server on port 3001 (`PORT` env overrides).

There is **no** test, lint, format, typecheck, or CI tooling. Do not invent verification steps. `package-lock.json` is the committed lockfile — `pnpm-lock.yaml` is also tracked but stray; do not add pnpm to workflows.

## Architecture gotchas

- **Protocol**: JSON messages with a string `t` discriminator in both directions.
  - client → server: `create`, `join` (both carry `username`), then `addCard`, `removeCard`, `clearCards`, `avatar`, `setMode`, `startRound`, `endRound`, `vote`, `getLists`, `setLists`, `importList`, `setSettings`, `startTurnClock`, `pauseTurnClock`, `nextTurn`
  - server → client: `welcome` (room code + avatar palette), `state` (full snapshot incl. `admin` flag per player), `role` (private round secret), `lists`, `error`, `ping`
- **One card per player, everyone sees every card**: the server sends all cards to all players (`publicCards()` — no per-viewer filtering). The client renders the viewer's *own* card face-down until they tap Watch; everyone else's cards render face-up (click → zoom modal). Assigning a card to a player who already holds one **replaces** it (server enforces — there is no card limit constant anymore).
- **Host role**: the room creator is the host (`room.adminId`, auto-transferred to the next-oldest player when the host leaves). Only the host can remove other players' cards or send `clearCards`, change the mode, start/end rounds, edit lists, change settings, or control the clock. Holders can always remove their own card. Enforced in `apps/server/src/game.js`.
- **Server is authoritative** for limits; the client only mirrors some of them: `MAX_TEXT` 200, `MAX_IMAGE_CHARS` 1_500_000, images must match `IMAGE_PATTERN` (base64 `data:image/(png|jpeg|webp|gif)`). The client downscales uploads to 640 px via canvas before sending.
- **Rooms live in a `Map`** — no persistence, no auth, no expiry beyond deletion when the last player leaves. A server restart kicks everyone; broadcasts are full state snapshots on every change.
- The avatar palette (`AVATARS`, `GRADIENTS`) lives server-side, is sent in `welcome`, and incoming `avatar` messages are validated against it — adding an avatar means editing `apps/server/src/config.js`.
- **Server layout**: `src/config.js` = limits, palettes, seed lists; `src/game.js` = rooms, rounds, cards, clock, message dispatch; `src/http.js` = static file serving; `src/server.js` = HTTP/WSS wiring + timers; `index.js` = entry.

## Client conventions

- **React, not imperative DOM.** Add a component under `apps/client/src/components`; keep socket/state logic in `game/useGame.js`. `App.jsx` owns which overlay is open.
- **All visible copy goes through `i18n/strings.js`.** Add the key to both `en` and `es`. Do not hard-code user-facing text in components.
- User-controlled strings (usernames, card text) are rendered as React text children, never with `dangerouslySetInnerHTML`. Keep it that way to avoid XSS.
- Icons are inline SVGs in `components/Icon.jsx`; flags are inline SVGs in `components/Flag.jsx`. No icon package.
- Persistence keys: `gw.lang`, `gw.name`, `gw.code`. Use `lib/storage.js` (safe against private mode).
- **Styles are tokenized**: `styles/tokens.css` holds colors/type/radii/shadows/easing; `base.css` the shell and shared controls; `table.css` the table/seats/cards/clock; `overlays.css` modals. Add new colors as tokens, not raw hex in components.
- **The page must never scroll.** `html, body { overflow: hidden }`; `.app` is `100dvh`; the square `.table-stage` is sized with a `100dvh` calc so the table plus header/footer always fit. Only menus and modal bodies scroll internally. Preserve this when changing layout.
- The room footer order is: role banner or hint, then player count. Toasts sit above the footer (`bottom: 92px`, `78px` on mobile) so they do not cover the private role.
- `prefers-reduced-motion` disables all animation/transition. Check new motion against it.
- Run `npm run build` after client changes before testing with `npm start`; the server serves the build, not source.
