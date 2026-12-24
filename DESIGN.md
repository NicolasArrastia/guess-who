# Guess Who — Visual & UX Design System

> **Mesa de Club**: una mesa después de la fiesta, impresa en serigrafía. Noche pizarra, papel hueso, tinta oscura, sombras duras y tintas apagadas con un solo trabajo cada una.

This document is the reference for anyone adding or changing UI. Tokens live in
`apps/client/src/styles/tokens.css`. Use them instead of hard-coded colors.

---

## 1. Direction

Guess Who is a party game, not a dashboard. The interface should feel like a
table set up by friends after a party: printed paper cards, tickets, tape,
sticker avatars, cut-paper shapes and bold poster type.

- **The table is the stage.** Seats, cards, the clock and the active board are
  the content. Chrome stays quiet around them as tickets and paper.
- **Flat ink, never fog.** 2px ink borders, hard offset shadows and flat spot
  colors. No glassmorphism, no soft gold glows, no blurred panels.
- **One color, one job.** Dusty blue marks actions, selection and focus. Muted
  teal is only the turn clock. Olive marks host, scores and success. Clay marks
  danger and brand accent. Never mix their meanings.
- **Motion explains a change.** Cards deal in, seats arrive, the clock ticks,
  sheets rise. Nothing loops forever except the turn marker and the low timer.
- **No page scroll.** The app always fits the viewport. Only menus, the config
  panel, modal bodies and internal card lists may scroll.

### Principles

1. Answer first. The table center says what is happening now.
2. Host tools stay out of the way until opened from the menu or header.
3. Text on cards is user content: readable, clamped, never interpreted as HTML.
4. Every interactive element has a visible `:focus-visible` ring and a keyboard
   path.
5. Empty, loading, and host-only states are explicit — never a blank box.
6. On mobile, space is for play: the oval table fills the height and cards use
   a readable grid instead of tiny radial cards.

---

## 2. Tokens

All tokens are declared in `:root` in `styles/tokens.css`.

### Color

| Token | Value | Use |
| --- | --- | --- |
| `--night` | `#201E34` | Page background (night slate) |
| `--night-2` | `#2A2742` | Raised dark surface / preview stage |
| `--night-3` | `#3A3658` | Dark support surface |
| `--night-deep` | `#141221` | Hard shadow on dark backgrounds |
| `--ink` | `#1D1B2A` | Ink: borders, text on paper, hard shadows |
| `--paper` | `#F4EBD9` | Paper: cards, tickets, sheets, panels |
| `--paper-2` | `#E8D9BD` | Secondary paper / resting controls |
| `--paper-soft` | `#FCF6EA` | Inputs and options on paper |
| `--paper-white` | `#FFFDF8` | Focused input background |
| `--paper-line` | `#D1C1A3` | Dashed rules and subtle paper borders |
| `--paper-ink` | `var(--ink)` | Alias used by Avatar SVG parts |
| `--action` | `#5F7DAD` | Primary action, selected state, focus on paper |
| `--action-light` | `#829BC0` | Action detail |
| `--action-deep` | `#46638F` | Pressed action / selected radio |
| `--action-soft` | `#DCE5F1` | Selected option background / input halo |
| `--teal` | `#7BBAB2` | Turn holder, turn clock, info |
| `--teal-deep` | `#447D76` | Info text |
| `--teal-soft` | `#DDEDEA` | Info boxes |
| `--olive` | `#A9BE74` | Host, scores, success, targetable |
| `--olive-deep` | `#687B43` | Success text |
| `--olive-soft` | `#E9F0D7` | Success / list notes |
| `--brick` | `#CB7B61` | Danger, leave, low timer, brand accent |
| `--brick-deep` | `#8F4B38` | Danger text |
| `--brick-soft` | `#F3DDD5` | Danger / confirmation panels |
| `--slate` | `#AAA7C2` | Secondary support / muted accent |
| `--slate-deep` | `#807C9C` | Support detail |
| `--rim` | `#C7B592` | Table outer rim |
| `--rim-light` | `#DECDAE` | Table rim highlight |
| `--rim-deep` | `#A28D6B` | Table rim shadow |
| `--table-glow` | `#3A4370` | Table top light |
| `--table-mid` | `#293050` | Table surface and face-down cards |
| `--table-deep` | `#1C2138` | Table vignette |
| `--muted-night` | `#A19DB7` | Secondary text on night |
| `--muted-paper` | `#645E72` | Secondary text on paper |

**Rule:** muted teal never marks selection, links or primary actions. Dusty blue
never marks danger. Clay is danger and brand accent. Color is always paired
with an icon or text.

**Avatar tones:** the nine existing palette keys (`coral`, `mandarina`, `miel`,
`lima`, `menta`, `turquesa`, `cielo`, `lavanda`, `rosa`) map to `--tone-*`
gradients in `tokens.css` and `.tone-*` classes in `avatar.css`. Paper-cut SVG
avatars use only `--paper`, `--paper-2` and `--paper-ink`.

### Typography

Fonts are self-hosted in `apps/client/public/fonts/` and loaded with
`@font-face` in `base.css`.

| Token | Stack | Use |
| --- | --- | --- |
| `--font-display` | `'Anton', 'Arial Narrow', Impact, sans-serif` | Brand, titles, mode stamps, clock digits, role secret |
| `--font-body` | `'Space Grotesk', 'Trebuchet MS', 'Segoe UI', sans-serif` | All UI copy, questions, options, controls |
| `--font-mono` | `'Space Mono', 'Consolas', monospace` | Room code, round numbers, ticket metadata, counters |

- Display is uppercase, `line-height` 0.86–1, short labels only (never dense
  paragraphs).
- Body copy is 12–16px with `line-height` 1.35–1.55; 12px is the functional
  minimum.
- Mono is 9–11px for ticket metadata and always `tabular-nums` for timers and
  counts.
- Display scale: 148 / 72 / 44 / 28 / 22px. Body scale: 18 / 16 / 14 / 12.5px.

### Shape & depth

| Token | Value | Use |
| --- | --- | --- |
| `--bw` | `2px` | Ink border width |
| `--r-xs` | `8px` | Small badges |
| `--r-sm` | `12px` | Controls, buttons |
| `--r-md` | `16px` | Medium panels |
| `--r-lg` | `22px` | Sheets and config panel |
| `--r-xl` | `30px` | Login ticket |
| `--shadow-1` | `2px 2px 0 var(--ink)` | Small controls |
| `--shadow-2` | `4px 4px 0 var(--ink)` | Cards, role banner |
| `--shadow-3` | `6px 6px 0 var(--night-deep)` | Panels on dark |
| `--shadow-night` | `var(--night-deep)` | Hard shadow color on dark |
| `--scrim` | `rgba(20, 18, 33, 0.74)` | Modal/drawer scrim |
| `--tape` | `rgba(217, 197, 154, 0.86)` | Masking tape on cards |
| `--tape-accent` | `rgba(203, 123, 97, 0.82)` | Clay tape on face-down cards |

- Buttons translate up 1–2px on hover and harden their shadow; on press they
  translate into the shadow and it disappears.
- Table is the only organic shape: circle on desktop, tall oval on mobile.

### Motion

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.2, 0.9, 0.3, 1)` | Sheet/modal entrances |
| `--ease-spring` | `cubic-bezier(0.2, 0.9, 0.3, 1.25)` | Seats arriving, cards dealt |

Durations: `120ms` press, `240ms` sheet entrance, `420–450ms` card deal/seat
arrival. All motion is disabled under `prefers-reduced-motion: reduce`.

---

## 3. Layout

### App shell

```
.app (100dvh, centered, no scroll)
├─ login-screen
│  ├─ deco shapes (star, ring; subtle)
│  └─ login-stage (poster + ticket)
│     ├─ login-poster: brand mark, kicker, Guess / Who, subtitle, mode list, note
│     └─ ticket: head (kicker, title, language) + forms + error + ticket-foot
└─ room-screen (mode-{mode}, optionally config-open)
   ├─ room-header: paper ticket with room code, invite copy, players pill,
   │  host clear button (when guess+cards), menu button
   ├─ room-body (grid; config-open adds right column on desktop)
   │  ├─ table-wrap
   │  │  ├─ cards-mobile-roster (only cards mode on mobile)
   │  │  └─ table-stage
   │  │     ├─ table (decorative)
   │  │     ├─ table-center (stamp/clock, question card, cards board or round status)
   │  │     ├─ table-cards (desktop absolute ring; mobile grid in guess mode)
   │  │     └─ seats (absolute ring; oval on mobile)
   │  └─ config-scrim + config-panel (when config-open)
   └─ room-footer: role banner (if active role) OR hint. Player count lives in
      the header only.
```

- `html, body, #root` are `height: 100%`; `html, body` are `overflow: hidden`.
- `.app` is `height: 100dvh`, grid-centered, `padding: 9–22px`.
- `.room-screen` is `min(980px, 100%)`; with config open it widens to
  `min(1280px, 100%)` and `.room-body.config-open` switches to
  `minmax(0, 1fr) minmax(340px, 396px)`.
- Desktop `.table-stage` stays square:
  `width: min(100%, calc(100dvh - 190px)); aspect-ratio: 1`.
- The footer shows only the private role note or the mode hint. The header
  players pill carries the count.

### Mobile layout (≤ 620px)

- **Guess / round modes**: `.table-stage` becomes a tall flex column filling the
  available height. The table is an oval (`inset: 2% 7%`). Seats sit around the
  oval; for 5 players `Table.jsx` uses explicit upper/ lower positions; other
  counts use an ellipse (`rx 38%`, `ry 42%`). In guess mode the stamp + clock sit
  at the top and cards flow below in a 2-column grid (3 columns on screens
  ≤ 720px high). Cards keep readable 3:2 proportions instead of shrinking to
  the old ring.
- **Questions**: question card stays centered inside the oval; seats ring the
  edges.
- **Cards**: `.table-wrap` becomes a column: compact player roster (avatar,
  name, score) above a full-width paper board. The oval table and seats are
  hidden in this mode on mobile.
- **Config panel**: fixed bottom sheet (`max-height: 88dvh`) with a grab handle
  and scrim, instead of a narrow side drawer.
- **Login**: poster compresses to brand + `GUESS WHO` + subtitle; ticket keeps
  all controls. Tested at 390×844 and 360×640 with no page scroll.
- **Header**: copy label hidden (icon only), player pill kept, clear button
  icon-only, menu becomes a full-width sheet below the header.

### Responsive breakpoints

| Breakpoint | Change |
| --- | --- |
| `≤ 1020px` | Login stage narrows its gaps |
| `≤ 900px` | Config panel becomes fixed bottom sheet; scrim shown |
| `≤ 760px` | Login stacks poster + ticket; poster mode list hidden |
| `≤ 620px` | Mobile room layout: oval table, cards grid, cards roster/board, compact header, smaller seats/cards |
| `≤ 430px` | Tighter ticket padding; avatar studio random button becomes icon-only |
| `≤ 720px` high + `≤ 620px` wide | Compact guess clock/ticket, 3-column mobile card grid, tighter questions/cards |
| Short desktop | Table stage shrinks first via `calc(100dvh - 190px)` |

Internal scrolling is allowed only inside `.menu`, `.config-panel`, `.sheet`,
`.cards-scroll`, `.table-cards` (mobile overflow), and `.editor-list`.

---

## 4. Surfaces

### Background

Night slate `--night` with two low-opacity radial washes (olive top-left, dusty
blue bottom-right) and a 17px dot grid at low opacity. Decorative cut shapes
(star, ring) appear only on login and the design docs; gameplay screens stay
clean.

### Table

- Outer rim: warm stone/paper gradient (`--rim-light` → `--rim-deep`) with a 2px
  ink border and hard night shadow.
- Surface: radial slate-blue (`--table-glow` → `--table-mid` → `--table-deep`)
  with paper halftone dots and a dashed inner circle.
- No colored offset blob behind the table; no wood/felt textures.

### Cards

| State | Surface |
| --- | --- |
| Face up | `--paper`, 2px ink border, hard shadow, masking-tape strip |
| Face down (own) | `--table-mid` with halftone dots, clay inset frame, clay `?` badge, tape strip, “Your card / Tu carta” label and olive Watch button |
| Own card face up | Face-up paper with dusty blue border/ring and Hide button |
| Hover | Lifts 3px, straightens rotation, deeper shadow |
| Drop target | Olive ring + glow |
| Removal | 20px paper circle top-right that turns clay on hover |

Cards are `aspect-ratio: 3 / 2`; desktop uses `--card-w`/`--card-fs` computed
from stage width and player count; mobile grid overrides width and uses 10.5px
text. Face-down label hides on mobile to keep the card compact.

### Role banner

Private role is a paper strip in the footer (`role-banner`), slightly rotated
with clay hard shadow. Honest roles show olive icon + “Your secret” tag + large
display secret. Impostor/Spy use clay paper background and a short note. It is
never rendered as a card on the table.

---

## 5. Components

### Buttons

| Class | Use |
| --- | --- |
| `.btn` | Secondary paper action |
| `.btn-primary` | Dusty blue primary action — one per view |
| `.btn-lime` | Olive success/advance action |
| `.btn-ghost` | Cancel, close, low-emphasis; on paper uses ink, on table uses paper |
| `.btn-danger` | Clay destructive/clear/leave action |
| `.btn-sm` | Inline secondary action |
| `.icon-btn` | Square 42px icon-only control (paper, ink border, hard shadow) |
| `.btn-link` | Text-only tertiary action |

All buttons: `gap: 8px`, 2px ink border, `12px` radius, weight 700, hard
shadow, hover lift, pressed translates into shadow. Focus ring is `3px` olive
on night or dusty blue on paper.

### Inputs

- Paper surface (`--paper-soft`), 2px ink border, 12px radius, 16px font.
- Focus: white paper + `4px` dusty blue soft halo and 2px dusty blue outline.
- Placeholders use `--muted-paper` at reduced opacity and never replace labels.
- Room code input is uppercase, centered, mono, wide letter spacing.

### Login

- Desktop: two columns — poster left, ticket right (min 360px, max 440px).
  Ticket has notched side cut-outs, ticket head, language pill, forms and
  footer.
- Poster shows brand mark, olive kicker, huge stacked `GUESS` / `WHO` (second
  line clay with hard ink shadow), subtitle and 5 mode chips.
- Create is the only primary button; join is a secondary button beside the code
  field. Rejoin appears as a dashed ghost row. With `?room=CODE`, the ticket
  shows the invite banner + username + single Join room primary button and a
  “Create a new room instead” link.
- Errors render directly under the forms as a clay alert with icon and clear on
  input.

### Header & menu

- Header is a paper ticket: mono `ROOM / SALA` label, Anton room code, copy-link
  button (label becomes copied state), olive players pill, clay Clear button
  for host in Guess mode when cards exist, and icon menu button.
- Menu is a paper sheet anchored to the header on desktop and fixed full-width
  under the header on mobile: Configure game → Help → Language → Leave.
- Escape and outside click close it.

### Game setup panel

- Paper “program sheet” with title, subtitle and close icon button.
- `Games`: five rows (Who am I, Impostor, Spy, Questions, Cards) with colored
  icon tiles, name/hint and olive check on the active row.
- `Options`: per-game settings.
  - Who am I: short rules note.
  - Impostor/Spy: list note, edit-list action, minimum-player note, turn clock
    switch and seconds select.
  - Questions: assignment radio options (In order / Drawer points / Open floor),
    card pool segmented control (Questions / Comments / Mixed), edit questions
    and edit comments actions.
  - Cards: self-vote switch, tie rule segmented control, timer select, edit
    prompt cards action, minimum-player note.
- `Lists`: public adding switch.
- Settings apply immediately; there is no Save button. Host-only controls are
  disabled for non-hosts, who see an info note.
- Desktop: right column of `.room-body.config-open`; mobile: fixed bottom sheet
  with scrim and grab handle.

### Lists editor

- Paper sheet: title, hint, entry-count pill, public-edit note when applicable.
- Rows are paper-soft cards with host-only remove icon.
- Host tools: Restore defaults (ghost), Clear all (clay danger), inline
  confirmation before clearing/resetting.
- Add form stays focused; Enter appends one entry (append-only, safe for rapid
  presses). `.txt` import appends one entry per line, skipping `#` comments.
- Empty/loading states are explicit text boxes.

### Toast

- Fixed bottom center (`92px` desktop / `68px` mobile), above the footer role/
  hint; sits above modals.
- Dark ink slip with paper border and colored hard shadow:
  - info = dusty blue accent,
  - success = olive border/icon/shadow,
  - error = clay border/icon/shadow.
- Close button; `role="status"` / `aria-live="polite"`; auto-dismiss unchanged
  by app timers.

### Modals / sheets

- Scrim `--scrim` without blur; centered paper sheet, 2px ink border, hard night
  shadow, 22px radius.
- Header: display title, optional hint, 36px close icon button.
- Footer `.sheet-actions` right-aligned; centered for results.
- Backdrop click/Escape close; title labelled via `aria-labelledby`; focus moves
  into sheet and returns to trigger.
- Composer: textarea + dashed drop zone with image preview/removal + actions.
- Zoom: paper card with tape strip, image, clamped text, caption, close button.
- Result: clay or olive emblem, large display title, short body, centered
  primary Close.
- Help: five mode cards with colored icon tiles + teal “Good to know” box.

### Seats & avatars

- Circular avatar: paper-cut SVG character over a muted glaze gradient, 3px ink
  ring, paper outer ring and hard shadow.
- Name pill below (`paper`, 1.5px ink border, hard shadow).
- Badges sit inside the avatar in fixed corners:
  - host crown: olive, top-right;
  - score: olive, top-left;
  - held card: paper, bottom-left;
  - votes: dusty blue, bottom-right.
- States:
  - `me`: dusty blue outer ring + offset name shadow;
  - `turn-active`: muted teal ring + pulsing shadow + teal name + cyan arrow;
  - `spotlight` (answering): dusty blue ring + action name;
  - `targetable`: olive ring, crosshair cursor;
  - `my-vote` / `vote-mark`: dusty blue ring + small check badge;
  - `over` (drop target): olive ring and pulse.
- Avatars are `<button>`s with descriptive labels. Own seat opens Avatar Studio.

### Avatar studio

- Wide paper sheet (`min(820px, 100%)`): dark night preview stage on the left
  with large tone avatar, host crown, name pill and three tags; controls on the
  right.
- Tabs: Body / Face / Color as a segmented control (selected = ink background).
- Option tiles are paper cards with mini avatar previews and olive check
  badges; color tiles show tone dot + label.
- Footer: Random (ghost) on the left; Cancel and Save (primary) on the right.
- Changes apply only on Save; Cancel/X/scrim/backdrop discard.
- On ≤ 620px the layout stacks and the preview becomes a horizontal strip; on
  ≤ 430px Random becomes icon-only.

### Turn clock

- Only shown when `settings.turnClock.enabled`.
- Dark ink ticket with muted teal border/glow, label naming whose turn it is
  (or start/wait message), huge Anton tabular digits, teal progress bar and
  compact outline controls (Start/Pause for host, Next for host or turn holder).
- Under 5 seconds the ticket switches to clay border/digits/bar and the digits
  pulse.
- Label and aria group describe the clock; `key` on the full player id replays
  the churn animation when turn changes.

### Question prompt

- Paper card with tape strip, dusty blue tab (Question/Comment), question text
  in bold Space Grotesk, olive assignment chip with users icon, dusty blue
  “Draw another” button, muted voice hint and optional drawer line.
- Empty state shows “deck ready” text, Draw a card primary and voice hint.
- No typing input: answer out loud.

### Cards board

- Paper sheet, 2px ink border, hard shadow, max-height 78% on desktop (100% /
  auto on mobile), internal `.cards-scroll` and fixed `.cards-footer`.
- Header: round mono label, phase pill (blue for writing/results, teal for
  voting/tiebreak), dark timer ticket (clay when low).
- Writing: prompt, light input, primary Submit, progress; after submitting
  shows teal waiting box with current progress.
- Voting/tiebreak: hint, option rows with letter tile A/B/C/D, text, own-card
  pill and disabled state when self-vote is off; selected row uses dusty blue
  tint + check + hard shadow. Footer has progress dots/count and host Close
  voting button.
- Results: summary line, sorted option cards with author, vote count and olive
  crown for winners, plus scoreboard chips.
- Lobby: intro copy, host Start round primary, wait/need-player hints and
  scoreboard.

### Desktop Cards seat adjustment

In Cards mode on desktop (`> 620px`), `Table.jsx` moves top-half seats to `top:
5%` and bottom-half seats to `top: 94%` so the board (up to 78% height) never
covers them. Mobile Cards mode uses the compact roster instead of seats.

---

## 6. UX flows

### Login

1. Remembered username prefills from `gw.name`.
2. Create room is the only primary action.
3. Join requires a 4-letter code; letters uppercase as typed.
4. If `gw.code` exists, a dashed rejoin row appears.
5. Errors render under the actions as an alert and clear on edit.
6. Language toggle is available before joining.
7. With `?room=CODE` (or `?code=CODE`), the ticket switches to invite landing:
   olive invite banner, code prefilled, username field, single Join room primary
   button, and “Create a new room instead”.

### Room lifecycle

- Server sends `welcome` then full `state` snapshots on every change.
- Client stores `gw.name` and `gw.code`; refresh rejoins.
- Socket drops reconnect with backoff and replay last create/join payload.
- Leaving disables reconnection and returns to login.
- `roomNotFound` clears the stale code.

### Modes (rules unchanged)

- **Who am I**: click another seat to open Composer; one card per player,
  assigning again replaces it. Others see it face up; the holder sees it face
  down until Watch. Hosts can clear all cards; host and holder can remove.
- **Impostor / Spy**: host starts with at least 3 players; each gets a private
  role; clicking a seat votes to eject; majority ends round; host can end;
  leaving impostor/spy ends round.
- **Questions**: any player draws from the room pool; server avoids immediate
  repeat. In `order`, assignee rotates by seat order. In `target`, drawer taps
  another seat to assign (self-target rejected). In `open`, nobody is assigned.
  Rule/mode/drawer-leave changes clear the prompt. Answer out loud, no input.
- **Cards**: host starts with at least 2 players. Phases `writing` → `voting` →
  (`tiebreak`) → `results`. Each player submits one answer; answers are
  shuffled anonymous (author shown only in results). Own option disabled when
  self-vote off. Host can advance phases. Tied top with lower option still
  having votes sends only tied options to tiebreak; second tie uses room rule
  (both score or none). Winners get one point in `room.scores`.

### Host tools

- Header Clear button only for host in Guess mode when cards exist.
- Menu → Configure game opens config panel; game selection, per-mode options
  and list switches apply immediately.
- List editor: append/import entries; host-only remove, clear, reset with inline
  confirmation.
- Public list editing lets non-hosts append/import but never remove/clear/reset.
- Host leaving transfers crown to next oldest player.

---

## 7. Accessibility

- Every control is keyboard-reachable with visible `:focus-visible` styling
  (`3px` olive on night, dusty blue on paper, 2px outline on inputs).
- Seats, cards, menu items are real buttons or keyboard-activatable
  `role="button"` with Enter/Space handling.
- Icons are decorative (`aria-hidden`) unless titled; buttons carry text or
  `aria-label`.
- Overlays use `role="dialog"`, `aria-modal="true"`, labelled title, focus
  management.
- Toasts use `role="status"`/`alert` and `aria-live="polite"`.
- Color is never the only signal: host has crown, turn has pointer, votes have
  number, errors have icon and text, own card has label/ring.
- Target sizes: 34–44px controls; mobile primary actions ≥ 38px.
- Functional text is never below 12px (mono ticket labels 9.5–10.5px are
  non-essential metadata with text equivalents elsewhere).
- All motion is removed under `prefers-reduced-motion: reduce`.

---

## 8. Interaction map

| Input | Result |
| --- | --- |
| Click own seat | Avatar studio |
| Click another seat (Who am I) | Card composer |
| Click another seat (active round) | Cast/retract vote |
| Click another seat (Questions, drawer points) | Assign answerer |
| Click another seat (Cards) | No action; use board/roster |
| Cards writing → submit | Send one answer and wait |
| Cards voting → click option | Cast/change one vote (own disabled when self-vote off) |
| Cards results → New round | Host starts next prompt; scores persist |
| Click face-down own card / Watch | Flip face up |
| Click Hide | Flip own card face down again |
| Click face-up card | Zoom modal |
| Drag image onto seat | Open composer with image |
| Drag/drop or browse in composer | Preview image |
| Enter in username | Create room (or join on invite landing) |
| Enter in room code | Join room |
| Enter/Space on seat/card | Activate control |
| Escape | Close menu, config sheet, modal, picker, zoom, result |
| Header copy | Copy invite URL `origin/?room=CODE`; label shows Link copied |
| Menu → Configure game | Open setup panel (desktop column / mobile bottom sheet) |
| Panel game row | Host switches mode |
| Panel list switch | Toggle public adding |
| Panel edit action | Open list editor |
| Table center Draw | Draw question/comment for everyone |
| Cards board host button | Start/advance/reveal/close/new round |
| Turn clock controls | Host start/pause; host or holder Next |

---

## 9. File map

```
apps/client/
├─ public/fonts/            anton.woff2, grotesk.woff2, mono400.woff2, mono700.woff2
└─ src/
   ├─ main.jsx              React entry + style imports
   ├─ App.jsx               screen switch, overlay state, drop handling
   ├─ game/useGame.js       WebSocket, reconnect, game state, localStorage
   ├─ i18n/
   │  ├─ strings.js         every en/es string
   │  └─ I18nProvider.jsx   language context + persistence
   ├─ lib/                  clock, image, invite, messages, modes, storage
   ├─ components/
   │  ├─ App chrome: LoginScreen, BrandMark, RoomScreen, RoomMenu, GameConfigPanel
   │  ├─ table: Table, Seat, PlayerCard, TableCenter, TurnClock, RoleBanner,
   │  │          QuestionPrompt, CardsGame
   │  ├─ sheets: Modal, Composer, ZoomModal, ListEditor, ResultSheet,
   │  │           AvatarPicker, HelpSheet
   │  └─ primitives: Icon, Flag, Toast, Avatar
   └─ styles/
      ├─ tokens.css          colors, tones, type, radii, shadows, easing
      ├─ base.css            reset, shell, buttons, fields, login, header, menu, footer, toast
      ├─ table.css           table, seats, cards, clock, questions, cards board, role banner
      ├─ config.css          desktop config panel + mobile bottom sheet
      ├─ overlays.css        modal shell, composer, zoom, list editor, result, help
      └─ avatar.css          paper-cut avatars, tone classes, avatar studio
```

`docs/mockups/mesa-de-club/` contains the source HTML/PNG mockups for the
redesign (v1 brighter palette, v2 muted palette, and the applied version lives
in the client code).

---

## 10. Adding UI: checklist

- [ ] Use existing tokens; no new hex outside `tokens.css`.
- [ ] Does it fit no-scroll at 390×844, 360×640 and 1280×800?
- [ ] Does it work in both English and Spanish without truncating critical text?
- [ ] Does it have a keyboard path and visible focus?
- [ ] Does it survive `prefers-reduced-motion`?
- [ ] Is the primary action obvious at a glance?
- [ ] Are host-only controls hidden/disabled for non-hosts?
- [ ] Are user strings rendered as React text (never `dangerouslySetInnerHTML`)?
- [ ] If it is a new color, is it a token in `tokens.css` and documented here?
- [ ] Does it keep color semantics (teal = turn, blue = action, olive = host/
      success, clay = danger)?
