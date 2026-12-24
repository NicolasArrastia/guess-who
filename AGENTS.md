# AGENTS.md

## Project

Real-time multiplayer party game over WebSockets: players join a 4-letter room code, sit around a virtual table, and hide cards (text and/or image) in front of other players. There are five games: Who am I, Impostor, Spy, Questions, and Cards. No framework on the server, React 19 on the client, no persistence.

npm workspaces monorepo:

- `apps/client/` — React + Vite app. `src/game/useGame.js` owns the socket, reconnect logic, room state, and localStorage. UI lives in `src/components`; styles in `src/styles`.
- `apps/server/` — single Node process: `index.js` starts `src/server.js`, which serves `apps/client/dist` and handles all game logic. In-memory state only.
- `scripts/dev.mjs` — runs both workspaces together for development.

## Commands (use npm — the tooling spawns `npm`, not pnpm)

- `npm run dev` — start server (port 3001, `node --watch`) **and** Vite dev server (port 5173, proxies `/ws` to the server). This is the dev workflow.
- `npm run build` — build the client to `apps/client/dist`. Required before `npm start`: the server serves that folder and 404s with "Client not built" otherwise.
- `npm start` — production server on port 3001 (`PORT` env overrides).

There is **no** test, lint, format, typecheck, or CI tooling. Do not invent verification steps. `package-lock.json` is the committed lockfile — `pnpm-lock.yaml` is also tracked but stray; do not add pnpm to workflows.

## Git & commits

- **Atomic commits**: one logical change per commit. Don't bundle unrelated edits, and don't leave work uncommitted.
- **Follow the existing conventions**: Conventional Commits prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), imperative mood, lowercase after the prefix, no trailing period.
- **Every requested change ends with a commit and a push** — do this without being asked. If the branch has diverged, `git pull --rebase` first, then push.
- **Exception — production risk**: if the change could take down or break the live site (server/protocol/state logic, static serving, build config, deployment files, environment variables), do **not** push. Commit locally if appropriate and explicitly warn that it could break production (e.g. take down the real website), then wait for confirmation.

## Architecture gotchas

- **Protocol**: JSON messages with a string `t` discriminator in both directions.
  - client → server: `create`, `join` (both carry `username`), then `addCard`, `removeCard`, `clearCards`, `avatar`, `setMode`, `startRound`, `endRound`, `vote`, `getLists`, `setLists`, `addListEntries`, `clearList`, `resetList`, `importList`, `setSettings`, `startTurnClock`, `pauseTurnClock`, `nextTurn`, `drawPrompt`, `assignPrompt`, `startCardsRound`, `submitCardAnswer`, `castCardVote`, `advanceCards`
  - server → client: `welcome` (room code + avatar palette), `state` (full snapshot incl. `admin` flag per player, `prompt`, `cardRound`, `scores`), `role` (private round secret), `cardOwn` (private own option id), `lists`, `error`, `ping`
- **Five modes**: `guess`, `impostor`, `spy`, `questions`, `cards`. `setMode` clears cards, the active round, the Questions prompt, and the Cards round. `startRound` only works in `impostor`/`spy`; `startCardsRound` only in `cards`.
- **Questions**: the room owns `questions` and `comments` lists plus `settings.questions = { assignment: 'order'|'target'|'open', content: 'questions'|'comments'|'mixed' }`. Any player can send `drawPrompt`; the server picks a random card, avoids repeating the immediately previous one, and broadcasts it in `state.prompt`. In `order`, the server assigns the next seat in `questionTurnId` and advances the pointer. In `target`, the prompt starts unassigned and only its drawer may send `assignPrompt` (the server rejects self-targets). In `open`, nobody is assigned. Rule changes clear the prompt and the rotation.
- **Cards**: the room owns a `prompts` list and `settings.cards = { allowSelfVote: boolean, tieRule: 'both'|'none', timer: 0|30|60|90|120 }`. A round goes `writing` → `voting` → (`tiebreak`) → `results`. Any host starts with `startCardsRound`; each player sends one `submitCardAnswer`. When everyone answered (or the timer/host advances), answers are shuffled into anonymous options; each player may send one `castCardVote` (own option blocked when `allowSelfVote` is false). If the top is tied and a lower option still has votes, only the tied options go to a second vote; a second tie is resolved by `tieRule`. Winners get one point in `room.scores`. `advanceCards` lets the host force the next phase; the server tick advances on `endsAt`. `cardOwn` tells each player which option is theirs without revealing authors; authors are public only in `results`.
- **One card per player, everyone sees every card**: the server sends all cards to all players (`publicCards()` — no per-viewer filtering). The client renders the viewer's *own* card face-down until they tap Watch; everyone else's cards render face-up (click → zoom modal). Assigning a card to a player who already holds one **replaces** it (server enforces — there is no card limit constant anymore).
- **Host role**: the room creator is the host (`room.adminId`, auto-transferred to the next-oldest player when the host leaves). Only the host can remove other players' cards or send `clearCards`, change the mode, start/end rounds, edit lists, change settings, or control the clock. Holders can always remove their own card. Enforced in `apps/server/src/game.js`.
- **Server is authoritative** for limits; the client only mirrors some of them: `MAX_TEXT` 200, `MAX_IMAGE_CHARS` 1_500_000, images must match `IMAGE_PATTERN` (base64 `data:image/(png|jpeg|webp|gif)`). The client downscales uploads to 640 px via canvas before sending.
- **Rooms live in a `Map`** — no persistence, no auth, no expiry beyond deletion when the last player leaves. A server restart kicks everyone; broadcasts are full state snapshots on every change.
- **Invite links** use `?room=CODE` on the client origin. `lib/invite.js` reads, builds and clears it. The server static handler must strip the query string before mapping `/` to `index.html` (`apps/server/src/http.js`). On split deploys the invite domain is the client domain, while `VITE_SERVER_URL` only controls the WebSocket origin.
- **Avatars**: each player has `{ body, face, color }`. The palette lists (`AVATAR_BODIES`, `AVATAR_FACES`, `AVATAR_COLORS`) live in `apps/server/src/config.js`, are sent in `welcome.palette` as `{ bodies, faces, colors }`, and incoming `avatar` messages are validated against them. Client SVG parts live in `components/Avatar.jsx`; glaze colors are `--tone-*` tokens in `styles/tokens.css`, mapped by `.tone-*` classes in `styles/avatar.css`. Adding a body or face needs both the server list and the SVG in `Avatar.jsx`; adding a color needs the server list, a token, and a `.tone-*` class. `AvatarPicker` is the 3-tab studio opened from the player's own seat; changes apply on Save.
- **List kinds**: `words`, `places`, `questions`, `comments`, `prompts`. Lists may be empty; starting a mode that needs entries returns its own pool error. `setLists` (full replace/remove), `clearList` and `resetList` are host-only. `getLists`, `addListEntries` (append-only, safe for rapid Enter presses) and `importList` also work for non-hosts when `settings.lists.publicAdd` is on. List updates are broadcast to the room with `shareLists`, so every open editor stays in sync. Question/comment/prompt entries allow up to 200 chars, words/places 40.
- **Server layout**: `src/config.js` = limits, palettes, seed lists, default settings; `src/game.js` = rooms, rounds, cards, questions, cards mode, clock, message dispatch; `src/http.js` = static file serving; `src/server.js` = HTTP/WSS wiring + timers; `index.js` = entry.

## Client conventions

- **React, not imperative DOM.** Add a component under `apps/client/src/components`; keep socket/state logic in `game/useGame.js`. `App.jsx` owns which overlay is open.
- **All visible copy goes through `i18n/strings.js`.** Add the key to both `en` and `es`. Do not hard-code user-facing text in components.
- User-controlled strings (usernames, card text) are rendered as React text children, never with `dangerouslySetInnerHTML`. Keep it that way to avoid XSS.
- Icons are inline SVGs in `components/Icon.jsx`; flags are inline SVGs in `components/Flag.jsx`. No icon package.
- Persistence keys: `gw.lang`, `gw.name`, `gw.code`. Use `lib/storage.js` (safe against private mode).
- **Styles are tokenized**: `styles/tokens.css` holds colors/type/radii/shadows/easing; `base.css` the shell and shared controls; `table.css` the table/seats/cards/clock/prompt; `config.css` the right-side game setup panel and mobile bottom sheet; `overlays.css` modals; `avatar.css` the paper-cut avatars and the avatar studio. Add new colors as tokens, not raw hex in components. Fonts (Anton, Space Grotesk, Space Mono) are self-hosted in `apps/client/public/fonts/` and declared with `@font-face` in `base.css`.
- **Game setup panel**: `RoomMenu` only exposes "Configure game". `GameConfigPanel` handles the game list and per-game options. On desktop it is the right column of `.room-body.config-open`; the table moves left. On `≤ 900px` it becomes a fixed bottom sheet with a grab handle and scrim. Settings apply immediately through `saveSettings` (partial `turnClock`, `questions`, `cards` and/or `lists`).
- **Lists**: `useGame` stores them as a map keyed by kind (`lists[kind] = { items, loaded }`). `ListEditor` uses append-only `addListEntries` so rapid Enter presses cannot overwrite each other; removal/clear/reset call the full-replace host actions. Non-host editors only see append/import controls.
- **The page must never scroll.** `html, body { overflow: hidden }`; `.app` is `100dvh`. Desktop `.table-stage` stays square and sized with a `100dvh` calc; on mobile it becomes a full-height oval with a readable card grid, and Cards mode swaps to a compact roster + full-width board. Only menus, the config sheet, modal bodies, and internal card lists scroll. Preserve this when changing layout.
- The room footer holds only the role banner or hint; the player count lives in the header. Toasts sit above the footer (`bottom: 84px`, `68px` on mobile) so they do not cover the private role.
- `prefers-reduced-motion` disables all animation/transition. Check new motion against it.
- Run `npm run build` after client changes before testing with `npm start`; the server serves the build, not source.
