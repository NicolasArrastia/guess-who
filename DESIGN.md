# Guess Who — Visual & UX Design System

> A warm private card room: dark walnut, green felt, cream paper, brass details, and one cold cyan signal for the turn clock.

This document is the reference for anyone adding or changing UI. Tokens live in
`apps/client/src/styles/tokens.css`. Use them instead of hard-coded colors.

---

## 1. Direction

Guess Who is a party game, not a dashboard. The interface should feel like a table
someone set up for friends:

- **The table is the stage.** Seats, cards, and the current turn are the content.
  Chrome stays quiet around them.
- **Paper and brass.** Cards are cream paper with dark ink. Game furniture is warm
  wood and brass. Surface depth comes from lighting, not from borders everywhere.
- **One loud accent per state.** Amber marks the host and primary actions. Cyan is
  reserved for the player holding the turn. Red is reserved for danger and losses.
- **Motion explains a change.** Cards deal in, seats arrive, the clock changes
  players, a modal rises. Nothing loops forever except the turn marker and a low
  timer.
- **No page scroll.** The app always fits the viewport. Only menus and modal bodies
  may scroll internally.

### Principles

1. Answer first. The table center says what is happening now.
2. Host tools stay out of the way until opened from the menu.
3. Text on cards is user content: readable, clamped, never interpreted as HTML.
4. Every interactive element has a visible focus ring and a keyboard path.
5. Empty, loading, and host-only states are explicit — never a blank box.

---

## 2. Tokens

All tokens are declared in `:root` in `styles/tokens.css`.

### Color

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0d0a07` | Page background |
| `--panel` | `#1b1510` | Dark surfaces |
| `--panel-2` | `#2a2118` | Raised surfaces, buttons |
| `--panel-3` | `#34291d` | Hover layers |
| `--field` | `#120e09` | Inputs, inset wells |
| `--line` | `rgba(232,190,128,.15)` | Default hairline |
| `--line-strong` | `rgba(232,190,128,.30)` | Focused/hover hairline |
| `--text` | `#f4ead9` | Primary text |
| `--text-soft` | `#cdbca4` | Secondary text |
| `--muted` | `#9b8a73` | Labels, hints |
| `--gold` | `#e8a33d` | Accent, host, primary |
| `--gold-bright` | `#f7cd7d` | Highlights, focus ring |
| `--gold-deep` | `#b97822` | Pressed gold |
| `--gold-ink` | `#2a1a08` | Text on gold |
| `--wine` | `#6d2727` | Face-down cards |
| `--wine-deep` | `#4a1a1a` | Face-down card border |
| `--felt` | `#2f7059` | Table surface |
| `--felt-deep` | `#1c4a3a` | Table vignette |
| `--wood` | `#6b4229` | Table rim |
| `--turn` | `#45d9f2` | Current turn only |
| `--success` | `#5ecf9a` | Wins, positive feedback |
| `--danger` | `#f87171` | Destructive actions |
| `--danger-soft` | `#ff9a9a` | Danger text on dark |
| `--paper` | `#f7ecd8` | Face-up card |
| `--paper-2` | `#e9d7b6` | Paper gradient end |
| `--paper-ink` | `#3b2c1e` | Text on paper |
| `--paper-line` | `#d6bd93` | Paper border |

**Avatar tones:** `--tone-coral`, `--tone-mandarina`, `--tone-miel`, `--tone-lima`,
`--tone-menta`, `--tone-turquesa`, `--tone-cielo`, `--tone-lavanda`,
`--tone-rosa` are the nine `linear-gradient(135deg, …)` pairs that fill the
circular avatar background. They live in `tokens.css` and map to `.tone-*`
classes in `avatar.css`. The paper-cut character on top only uses `--paper`,
`--paper-2` and `--paper-ink`.

**Rule:** cyan (`--turn`) never marks selection, links, or primary actions. It
means "this player holds the floor". Amber never marks the active turn.

### Typography

| Token | Stack | Use |
| --- | --- | --- |
| `--font-body` | `system-ui, -apple-system, 'Segoe UI', Roboto, ...` | All UI text |
| `--font-display` | `'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif` | Brand, modal titles, table wordmark, clock |

- Display type is for atmosphere, never for dense body copy.
- The clock always uses `font-variant-numeric: tabular-nums`.
- Uppercase labels use `letter-spacing: .14em–.3em`, size `9–11px`, weight `700–800`.
- Body copy stays at `12–15px` with `line-height: 1.4–1.55`.

### Shape & depth

| Token | Value | Use |
| --- | --- | --- |
| `--radius-sm` | `10px` | Pills, small controls |
| `--radius-md` | `14px` | Cards, menus, grouped rows |
| `--radius-lg` | `20px` | Sheets, large panels |
| `--radius-xl` | `28px` | Login card |
| `--shadow-sm` | `0 4px 12px rgba(0,0,0,.32)` | Small lift |
| `--shadow-md` | `0 14px 34px rgba(0,0,0,.46)` | Menus, popovers |
| `--shadow-lg` | `0 30px 80px rgba(0,0,0,.66)` | Modals, login card |

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.2,.9,.3,1)` | Most entrances |
| `--ease-spring` | `cubic-bezier(.2,.9,.3,1.25)` | Cards and seats arriving |

Durations stay short: `120ms` presses, `180–250ms` surfaces, `350–500ms` deals
and seat entrances. All animation is disabled under `prefers-reduced-motion`.

---

## 3. Layout

### App shell

```
.app
└─ .room-screen (or .login-screen)
   ├─ .room-header        room code, copy, player count, clear, menu
   ├─ .room-body          grid; one column normally
   │  ├─ .table-wrap      flexible, centered square stage
   │  │  └─ .table-stage  width: min(100%, calc(100dvh - 206px)); aspect-ratio: 1
   │  │     ├─ .table        wood rim + felt
   │  │     ├─ .table-center wordmark / round controls / clock / prompt
   │  │     ├─ .table-cards  cards at 24.5% radius
   │  │     └─ .seats        seats at 42% radius
   │  └─ .config-panel    right column when `.room-body.config-open`
   └─ .room-footer        role banner or hint, then player count
```

- `html, body, #root` are `height: 100%`; `html, body` are `overflow: hidden`.
- `.app` is `height: 100dvh`, grid-centered, with `clamp(12px, 2.4vw, 28px)`
  padding.
- The table is always square and never grows past the space left by header,
  footer, and page padding.
- Opening the game setup panel widens `.room-screen` to `1160px` and switches
  `.room-body` to `minmax(0, 1fr) minmax(300px, 360px)`: the table stays left,
  the panel takes the right column. On `≤ 900px` the panel becomes a fixed
  right drawer with a scrim instead.
- The footer keeps a fixed-ish height: role banner or hint first, player count
  last. This keeps the table from jumping between modes.

### Responsive rules

| Breakpoint | Change |
| --- | --- |
| `≤ 900px` | Game setup becomes a fixed right drawer with a scrim; the table keeps its width |
| `≤ 620px` | Smaller app padding, seats `80px`, avatars `47px`, copy label hidden, clear button becomes icon-only, menu becomes a fixed sheet under the header, toast sits at `bottom: 78px` |
| `≤ 430px` | Tighter login padding, player-count pill hidden |
| Short screens | The table stage shrinks first; no layout should overflow the viewport |

Internal scrolling is allowed only inside `.menu`, `.sheet`, `.editor-list`,
`.zoom-card`, and `.config-panel`. The page itself must never scroll.

---

## 4. Surfaces

### Background

The brand mark — a laughing chat bubble — appears on the login card, the browser
tab favicon (`/favicon.svg`) and the Apple touch icon (`/apple-touch-icon.png`).

Three soft radial lights sit over `--bg`:

- amber lamp light at the top center,
- a faint cyan spill at the lower left,
- a faint wine glow at the lower right.

A 4px dot grid at very low opacity adds texture without reducing contrast.

### Table

- Outer rim: layered warm brown diagonal stripes, heavy drop shadow.
- Felt: radial green light from above, dark vignette at the bottom.
- A blurred amber halo sits behind the table.
- The rim and felt are decorative (`aria-hidden`).

### Cards

| State | Surface |
| --- | --- |
| Face up | Cream paper gradient, `--paper-line` border, dark ink, soft inner highlight |
| Face down | Wine red with a two-layer dot pattern and brass inset frame |
| Own face up | Same paper plus a brass border to signal "this is yours" |
| Hover | Lift `3px`, scale `1.03` |
| Drop target | Amber ring + glow |
| Removal | Small circular paper button that turns red on hover |

Cards use `aspect-ratio: 3 / 2`, `--card-w` and `--card-fs` set by the table
component based on player count and stage width. Text is clamped to three lines.

### Role banner

The private role is a paper strip above the player count, not a card on the
table. This keeps the card layout clean and makes the secret readable at a
glance. Impostor/Spy variants use a warm red paper tint.

---

## 5. Components

### Buttons

| Class | Use |
| --- | --- |
| `.btn` | Default secondary action |
| `.btn-primary` | One per view: create, join, assign, start |
| `.btn-ghost` | Cancel, close, low-emphasis actions |
| `.btn-danger` | Clear cards, leave, destructive host actions |
| `.btn-sm` | Inline secondary actions |
| `.icon-btn` | Square icon-only control |
| `.btn-link` | Text-only tertiary action |

All buttons use `gap: 8px`, `border-radius: 12px`, weight `700`, and a focus ring.
Do not add a third saturated button color.

### Inputs

- Dark inset field with a `12px` radius.
- Focus: amber border + `3px` amber halo.
- Placeholders are `#756552` and are not a substitute for labels.
- Room code input is uppercase, centered, with wide letter spacing.

### Menu

- Trigger is a square icon button in the header.
- The room header also has an **Invite link** button that copies
  `origin/?room=CODE` (label becomes “Link copied” for a moment).
- Panel is right-aligned, `274px` wide, scrolls internally.
- Sections: one "Configure game" row with the active game as subtitle, then
  help/language, then leave.
- Clicking outside or pressing Escape closes it.

### Game setup panel

- Opened from the menu; available to everyone, but only the host can change
  controls. Non-hosts see a host-only note.
- On desktop it is the right column of `.room-body`; the table moves left and
  keeps its square stage. On `≤ 900px` it becomes a fixed right drawer with a
  scrim.
- Top: title, one-line subtitle, close button.
- `Games`: five selectable rows (Who am I, Impostor, Spy, Questions, Cards) with
  icon, name, one-line explanation, and a brass check on the active game.
- `Options`: per-game settings.
  - Who am I: short rules note.
  - Impostor/Spy: list description, edit-list button, minimum-player note, turn
    clock.
  - Questions: who answers (in order / drawer points / open floor), card pool
    (questions / comments / mixed), and edit buttons for both lists.
  - Cards: self-vote switch, tie rule (both / none), time per phase, minimum
    players, and the prompt-card editor.
- `Lists`: room-wide switch that lets non-hosts open list editors and add entries.
  Removing, clearing and resetting remain host-only.
- Settings apply immediately; there is no Save button.
- Question-rule changes clear the current prompt and the rotation so the table
  never shows a card from the old rules.

### Lists editor

- Opens from the per-game edit buttons in the setup panel.
- Header: title, kind-specific hint, entry count, close button.
- Rows show the entry and a host-only remove button.
- Host toolbar: **Restore defaults** and **Clear all**. Both ask for inline
  confirmation before replacing/emptying the list.
- Add form stays focused after each submit; every `Enter` appends one entry.
  Entries are sent append-only, so rapid presses never overwrite each other.
- `.txt` import appends one entry per line (`#` comments skipped).
- With public list editing on, non-hosts see the add form and import button, a
  public-editing note, and no remove/clear/reset controls.
- Lists may be empty. The editor shows an explicit "No entries yet" state; the
  game that needs that list reports its own pool error when started.
- List updates are broadcast, so multiple open editors see each other's changes.

### Toast

- Fixed bottom center, `92px` above the bottom (`78px` on mobile) so it never
  covers the footer role banner.
- Tone variants: `info` (amber), `success` (green), `error` (red).
- Toasts sit above modals, so image/list feedback remains visible while a sheet
  is open; error toasts use the red tone.
- Auto-dismiss: `3s`; `~4.2s` for errors; `8s` for the offline notice.
- Has a close button and uses `role="status"` / `aria-live="polite"`.

### Modals

- Full-screen scrim with blur, centered `.sheet`.
- Max height `90dvh` (`94dvh` on mobile) with internal scrolling.
- Header: display-font title, optional hint, close button.
- Footer: `.sheet-actions`, right-aligned; centered for results.
- Backdrop click closes; Escape is handled globally.
- Title is announced via `aria-labelledby`; focus returns to the trigger.

### Avatar studio

- Replaces the old emoji + color picker; opened by clicking your own seat.
- A wide sheet (`min(820px, 100%)`) with a felt preview stage on the left and
  three tabs on the right: **Body**, **Face**, and **Color**, with six bodies,
  six faces and nine colors. Labels come from the `avatar.*` strings.
- Preview: large glaze circle with the paper-cut character, host crown when
  applicable, name pill and three chips with the current combination.
- Tabs are a segmented control. Option tiles are radio buttons: each shows a
  mini avatar of that part with the current face/color; selected tiles get an
  amber border, glow and brass check badge. Color tiles pair a gradient swatch
  with its name.
- Footer: **Al azar** on the left; **Cancelar** and **Guardar** on the right.
  Save sends `{ t: 'avatar', body, face, color }` and closes; Cancel, X and the
  scrim discard. Changes are not previewed on the table behind the modal.
- On `≤ 620px` the sheet becomes one column, the preview a horizontal strip,
  and the three-column grids stay. On `≤ 430px` **Al azar** becomes icon-only.
- Every option is keyboard reachable; the sheet scrolls internally if needed.

### Seats

- Circular glaze-gradient avatar with a paper-cut character: inline SVG body
  silhouette in `--paper`/`--paper-2` with ink features on `--paper-ink`.
- Host crown badge at the top right.
- Name pill under the avatar.
- Held-card badge on the left; vote-count badge on the top right.
- `me` uses a brass ring. Turn holder uses cyan ring + pulsing glow + bobbing
  pointer. Current vote uses an amber ring.
- In Questions, the answering player gets an amber spotlight ring. When the
  drawer must point, every other seat gets a brass "targetable" ring and a
  crosshair cursor.
- In Cards, players with at least one point get a green score badge on the
  top-left of their avatar.
- Seats are real `<button>` elements with descriptive labels.

### Turn clock

- Only appears when `settings.turnClock.enabled`.
- Label names the player or explains whose job it is to start.
- Time uses display font, tabular numerals, and remounts on player change to
  replay the churn animation.
- Under `5s` the time turns red and pulses.
- Host sees start/pause and next; the player on turn also sees next.

### Cards board

- Cream paper sheet in the table center, sized `min(440px, 68%)` wide and
  `66%` tall (`70%` on mobile) so the seats stay visible.
- Structure: fixed header (round, phase, timer), scrollable middle (prompt,
  writing form, options, or results), fixed footer (host advance/next round).
- Writing: light paper input, submit button, `done/total` progress.
- Voting: option rows on paper; selected rows use the brass border; the player's
  own option is marked and disabled when self-vote is off.
- Results: options sorted by votes, author name, vote count, winner crown, then
  the score pills.
- Footer controls never cover the scrollable content.

### Round result

- Modal with a circular emblem (mask or eye), title, one-sentence outcome, and a
  single primary Close button.
- Opens once per round id, even if state keeps rebroadcasting.

### Help

- Available from the login card and the room menu.
- Five mode cards (Who am I / Impostor / Spy / Questions / Cards) plus a cyan
  "Good to know" box.
- Copy explains what to click, not just what the mode is called.

---

## 6. UX flows

### Login

1. Remembered username is prefilled from `gw.name`.
2. Create is the primary action.
3. Join requires a 4-letter code; letters are uppercased as typed.
4. If `gw.code` exists, a full-width "Rejoin CODE" button appears.
5. Errors sit directly under the actions as an alert, and clear as the player
   edits the fields.
6. Language toggle is available before joining.
7. With `?room=CODE` (or `?code=CODE`) in the URL, the login switches to an invite
   landing: a brass invite banner, the code already filled in, the username field,
   a single **Join room CODE** primary button, and a “Create a new room instead”
   link. The invite parameter is removed when that link is used.

### Room lifecycle

- The server sends `welcome` with the player and palette, then full `state`
  snapshots on every change.
- The client stores `gw.name` and `gw.code` on welcome, so refresh + rejoin works.
- If the socket drops, the client reconnects with backoff and replays the last
  create/join payload when possible.
- Leaving intentionally disables reconnection and returns to login.
- A `roomNotFound` error forgets the stale room code.

### Who am I

- Click another seat to open the composer.
- The composer accepts text and/or a dropped/browsed image.
- Images are downscaled to 640px and validated client-side and server-side.
- One card per player; assigning again replaces it.
- The holder sees their card face down. Watch/Hide toggles it.
- Face-up cards can be zoomed by click or keyboard.
- The host can clear all cards; the host and holder can remove a card.

### Impostor / Spy

- Mode changes clear cards (server-enforced).
- The host starts a round with at least 3 players.
- Every player gets a private `role` message. Honest players see the shared
  secret; the impostor/spy sees a note.
- Clicking a seat during an active round casts or retracts a vote.
- Majority vote ends the round and opens the result sheet.
- Ending the round manually or the impostor leaving also ends it.

### Questions

- The deck is the room's `questions` and `comments` lists. The host picks
  Questions, Comments, or Mixed.
- Any player can draw. The server avoids repeating the immediately previous
  card; the new prompt is broadcast to everyone.
- **In order**: the server keeps a rotating seat pointer. Each draw is assigned
  to the next player, then the pointer advances. The table shows "For <name>"
  and spotlights that seat.
- **Drawer points**: the draw starts unassigned. Only the drawer can tap another
  seat; all targetable seats show a brass ring. After the pick the prompt says
  "<name> answers" and that seat gets the spotlight. The drawer can change the
  target until the next draw.
- **Open floor**: no assignee. The card says "Everyone can answer" and nobody is
  spotlighted.
- Every card says "Answer out loud — no typing." There is no text input in this
  mode.
- Drawing again replaces the prompt. A rule change, game change, or the
  drawer/assignee leaving clears it.

### Cards

- The deck is the room's `prompts` list: Spanish prompt cards with a visible
  `____` blank. One prompt is drawn per round and never the same twice in a row.
- **Writing**: every player submits one answer. The board shows a text input or
  a waiting state with `done/total` progress. The host can reveal early.
- **Voting**: the server shuffles the answers into anonymous options. Each player
  votes for exactly one. With self-vote off, their own option is disabled and
  marked "Your card". The host can close voting early.
- **Tiebreak**: if two or more options tie for first and a lower option still has
  votes, only the tied options are shown and the table votes again. A second tie
  is resolved by the room's tie rule: both tied players score or nobody does.
- **Results**: options are sorted by votes, show their author and count, and the
  winner gets one point. Points accumulate on the seat badges and in the board
  scoreboard. The host starts the next round.
- **Timer**: optional time limit per phase (30/60/90/120s, or none). The server
  advances writing → voting → results when the clock ends; if fewer than two
  answers exist, the round is cancelled.
- The board is a cream paper sheet: prompt first, options below, with a fixed
  footer for host controls and next round. It scrolls internally on small screens.

### Host tools

- Game setup panel: pick a game, edit lists, turn the clock on/off and choose
  15–120s per turn (for Guess/Impostor/Spy), configure Questions assignment and
  card pool, and configure Cards self-vote, tie rule and phase timer.
- List editor: add one entry per `Enter` (append-only), remove, clear all,
  restore defaults, import `.txt` (one entry per line, `#` comments skipped,
  1000-entry cap). Lists: words, locations, questions, comments, prompt cards.
- Public list editing: a room switch lets non-hosts add entries and import, while
  remove/clear/reset stay host-only.
- The panel is viewable by everyone; controls are disabled for non-hosts. If the
  host leaves, the next oldest player inherits the crown and tools.

---

## 7. Accessibility

- Every control is reachable by keyboard and has `:focus-visible` styling.
- Seats and cards are keyboard-activatable (`Enter` / `Space`).
- Icons are decorative unless given a `title`; buttons carry text or an
  `aria-label`.
- Overlays use `role="dialog"`, `aria-modal="true"`, and a labelled title.
- Toasts use `role="status"` and `aria-live="polite"`.
- Color is never the only signal: host has a crown, turn has a pointer, votes
  have a count, errors have an icon and text.
- All motion is removed under `prefers-reduced-motion: reduce`.
- Target size: buttons are at least `32–40px`; primary mobile actions are `44px+`.

---

## 8. Interaction map

| Input | Result |
| --- | --- |
| Click own seat | Avatar studio (body, face, color) |
| Click another seat (Who am I) | Card composer |
| Click another seat (round) | Cast/retract vote |
| Click another seat (Questions, drawer pointed mode) | Assign that player to answer |
| Click another seat (Cards) | No action; use the board |
| Cards writing → submit | Send one answer and wait for the others |
| Cards voting → click an option | Cast/change your one vote (own card disabled if the rule says so) |
| Cards results → New round | Host starts the next prompt; scores persist |
| Click face-down own card | Flip face up |
| Click face-up card | Zoom |
| Drag image onto a seat/card | Open composer with image |
| Drag image onto composer drop zone | Preview image |
| `Enter` in username | Create room (or join room on the invite landing) |
| `Enter` in room code | Join room |
| `Enter` on a seat/card | Activate that control |
| `Escape` | Close menu, config panel, modal, picker, zoom, result |
| Header → Invite link | Copy `origin/?room=CODE` |
| Invite landing → Join room CODE | Join directly with the prefilled code |
| Invite landing → Create a new room instead | Remove the invite query and show normal login |
| Menu → Configure game | Open the right-side game setup panel |
| Panel → game row | Host changes the active game |
| Panel → Questions options | Host changes assignment, card pool, or opens list editors |
| Panel → Cards options | Host changes self-vote, tie rule, timer, or opens the prompt-card editor |
| Table center → Draw | Draw a random question/comment for everyone |
| Cards board → Start / Reveal / Close / New round | Host advances the Cards phase |

---

## 9. File map

```
apps/client/src/
├─ main.jsx                 React entry + style imports
├─ App.jsx                  screen switch, overlay state, drop handling
├─ game/useGame.js          WebSocket, reconnect, game state, localStorage
├─ i18n/
│  ├─ strings.js            every en/es string
│  └─ I18nProvider.jsx      language context + persistence
├─ lib/
│  ├─ clock.js              turn seconds, formatting
│  ├─ image.js              downscale, drag/drop URL handling
│  ├─ invite.js             read/build/clear ?room= invite links
│  ├─ messages.js           error/toast translation helpers
│  ├─ modes.js              mode metadata
│  └─ storage.js            safe localStorage helpers
├─ components/
│  ├─ App chrome: LoginScreen, RoomScreen, RoomMenu, GameConfigPanel
│  ├─ table: Table, Seat, PlayerCard, TableCenter, TurnClock, RoleBanner,
│  │          QuestionPrompt, CardsGame
│  ├─ sheets: Modal, Composer, ZoomModal, ListEditor, ResultSheet,
│  │            AvatarPicker, HelpSheet
│  └─ primitives: Icon, Flag, Toast, BrandMark, Avatar
└─ styles/
   ├─ tokens.css            colors, type, radii, shadows, easing
   ├─ base.css              reset, shell, buttons, login, header, menu, toast
   ├─ table.css             table, seats, cards, clock, prompt, role banner
   ├─ config.css            right-side game setup panel + mobile drawer
   ├─ overlays.css          modal shell and every sheet
   └─ avatar.css            paper-cut avatars, tone classes, avatar studio
```

---

## 10. Adding UI: checklist

- [ ] Use existing tokens; no new raw hex unless it becomes a token.
- [ ] Does it fit the no-scroll rule at 360×640 and 1280×800?
- [ ] Does it work in both English and Spanish without truncating critical text?
- [ ] Does it have a keyboard path and visible focus?
- [ ] Does it survive `prefers-reduced-motion`?
- [ ] Is the primary action obvious at a glance?
- [ ] Are host-only controls hidden for non-hosts?
- [ ] Are user strings rendered as React text (never `dangerouslySetInnerHTML`)?
- [ ] If it is a new color, is it in `tokens.css` and documented here?
