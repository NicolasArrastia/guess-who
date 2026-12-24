import {
  AVATAR_BODIES,
  AVATAR_COLORS,
  AVATAR_FACES,
  CARD_TIE_RULES,
  CARD_TIMERS,
  COMMENTS,
  IMPORT_MAX_CHARS,
  IMAGE_PATTERN,
  LIST_KINDS,
  LIST_MAX_CHARS,
  LIST_MAX_ENTRIES,
  MAX_IMAGE_CHARS,
  MAX_TEXT,
  MIN_CARDS_PLAYERS,
  MIN_ROUND_PLAYERS,
  MODES,
  PLACES,
  PROMPT_ASSIGNMENTS,
  PROMPT_CARDS,
  PROMPT_CONTENTS,
  QUESTIONS,
  TURN_SECONDS,
  WORDS,
  defaultSettings,
  dedupe,
  sanitize,
  sanitizeText,
} from './config.js'

const rooms = new Map()

/* Each room carries its own editable copy of every pool. */
const listPool = (room, kind) => {
  if (kind === 'words') return room.words
  if (kind === 'places') return room.places
  if (kind === 'questions') return room.questions
  if (kind === 'comments') return room.comments
  return room.prompts
}
const copyList = (items) => [...items]

/* Fresh copy of the seed list for a given kind. */
const defaultList = (kind) => {
  if (kind === 'words') return copyList(WORDS)
  if (kind === 'places') return copyList(PLACES)
  if (kind === 'questions') return copyList(QUESTIONS)
  if (kind === 'comments') return copyList(COMMENTS)
  return copyList(PROMPT_CARDS)
}

const setListPool = (room, kind, items) => {
  if (kind === 'words') room.words = items
  else if (kind === 'places') room.places = items
  else if (kind === 'questions') room.questions = items
  else if (kind === 'comments') room.comments = items
  else room.prompts = items
}

const canAddToList = (room, player) => room.adminId === player.id || room.settings.lists.publicAdd

/* Lists are shared room content. Broadcast updates so every open editor stays
   in sync; only the requester gets the `added` count for import feedback. */
function shareLists(room, kind, requester = null, added = null) {
  const base = { t: 'lists', kind, items: listPool(room, kind) }
  for (const player of room.players.values()) {
    if (player.ws.readyState !== 1) continue
    const message = player === requester && Number.isInteger(added) ? { ...base, added } : base
    player.ws.send(JSON.stringify(message))
  }
}

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code
  do {
    code = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('')
  } while (rooms.has(code))
  return code
}

function avatarFor(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  return {
    body: AVATAR_BODIES[hash % AVATAR_BODIES.length],
    face: AVATAR_FACES[(hash >>> 8) % AVATAR_FACES.length],
    color: AVATAR_COLORS[(hash >>> 16) % AVATAR_COLORS.length],
  }
}

const publicView = (player) => ({ id: player.id, username: player.username, avatar: player.avatar })

const publicCard = (card) => ({
  id: card.id,
  fromId: card.fromId,
  toId: card.toId,
  text: card.text,
  image: card.image,
})

function snapshot(room) {
  return [...room.players.values()].map((player) => ({
    ...publicView(player),
    admin: player.id === room.adminId,
  }))
}

/* Everyone at the table sees every card: the holder gets it face-down client-side. */
const publicCards = (room) => room.cards.map(publicCard)

/* The turn clock: who holds the floor and when their time runs out. */
const publicTurn = (room) => ({ ...room.turn })

/* Public (never leaks the secret or who the hidden role belongs to mid-round). */
function publicRound(room) {
  const round = room.round
  if (!round) return null
  return {
    id: round.id,
    kind: round.kind,
    status: round.status,
    votes: Object.fromEntries(round.votes),
    ejectedId: round.ejectedId,
    winner: round.winner,
    reason: round.reason,
    ...(round.status === 'ended' ? { impostorId: round.impostorId } : {}),
  }
}

/* Public Cards state. Authors stay hidden until the results phase. */
function publicCardRound(room) {
  const round = room.cardRound
  if (!round) return null
  const base = {
    id: round.id,
    roundNumber: round.roundNumber,
    prompt: round.prompt,
    phase: round.phase,
    endsAt: round.endsAt,
    submittedIds: [...round.submissions.keys()],
    totalPlayers: room.players.size,
    options: round.options.map((option) => ({ id: option.id, text: option.text })),
    votes: Object.fromEntries(round.votes),
    tiebreak: round.tiebreak,
    tiebreakCounts: round.tiebreakCounts,
    result: round.phase === 'results' ? round.result : null,
  }
  return base
}

function broadcast(room) {
  const state = JSON.stringify({
    t: 'state',
    code: room.code,
    mode: room.mode,
    round: publicRound(room),
    cardRound: publicCardRound(room),
    scores: Object.fromEntries(room.scores),
    players: snapshot(room),
    cards: publicCards(room),
    settings: room.settings,
    turn: publicTurn(room),
    prompt: room.prompt ? { ...room.prompt } : null,
  })
  for (const viewer of room.players.values()) {
    if (viewer.ws.readyState !== 1) continue
    viewer.ws.send(state)
  }
}

/* ——— turn clock ———

   The clock walks the players in seat (join) order. The server owns the timer:
   `endsAt` is a wall-clock timestamp every client counts down from, so one
   ticker advances every screen at the same moment. */

const resetTurn = (room) => {
  room.turn = { playerId: null, endsAt: null, running: false }
}

const turnDuration = (room) => room.settings.turnClock.seconds * 1000

/* Move to the next player in seat order, restarting their time. */
function advanceTurn(room) {
  const ids = [...room.players.keys()]
  if (ids.length === 0) return resetTurn(room)
  const playerId = ids[(ids.indexOf(room.turn.playerId) + 1) % ids.length]
  room.turn.playerId = playerId
  room.turn.endsAt = Date.now() + turnDuration(room)
  room.turn.running = true
}

/* One ticker drives every room's turn clock. */
export function tickTurnClocks() {
  const now = Date.now()
  for (const room of rooms.values()) {
    if (!room.turn.running || !room.turn.endsAt || now < room.turn.endsAt) continue
    advanceTurn(room)
    broadcast(room)
  }
}

/* Host-only clock controls: start / pause / skip. */
function startClock(ws) {
  const room = ws.room
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can control the turn clock.', 'hostClock')
  if (!room.settings.turnClock.enabled) return fail(ws, 'Turn the clock on in room settings first.', 'clockOff')
  if (room.turn.running) return
  if (!room.turn.playerId || !room.players.has(room.turn.playerId)) {
    room.turn.playerId = room.players.keys().next().value ?? null
  }
  if (!room.turn.playerId) return
  room.turn.endsAt = Date.now() + turnDuration(room)
  room.turn.running = true
  broadcast(room)
}

function pauseClock(ws) {
  const room = ws.room
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can control the turn clock.', 'hostClock')
  if (!room.turn.running) return
  room.turn.running = false
  room.turn.endsAt = null
  broadcast(room)
}

function nextClock(ws) {
  const room = ws.room
  /* the host runs the clock, but the player holding the floor may pass it on */
  if (room.adminId !== ws.player.id && room.turn.playerId !== ws.player.id) {
    return fail(ws, 'Only the host or the player on turn can skip.', 'clockSkip')
  }
  if (!room.settings.turnClock.enabled) return fail(ws, 'Turn the clock on in room settings first.', 'clockOff')
  if (room.players.size === 0) return
  const wasRunning = room.turn.running
  advanceTurn(room)
  if (!wasRunning) {
    room.turn.running = false
    room.turn.endsAt = null
  }
  broadcast(room)
}

function join(ws, username, room) {
  const id = crypto.randomUUID()
  const player = { id, username, avatar: avatarFor(id), ws }
  room.players.set(player.id, player)
  if (!room.scores.has(id)) room.scores.set(id, 0)
  if (!room.adminId) room.adminId = id
  ws.player = player
  ws.room = room
  ws.send(
    JSON.stringify({
      t: 'welcome',
      you: publicView(player),
      code: room.code,
      palette: { bodies: AVATAR_BODIES, faces: AVATAR_FACES, colors: AVATAR_COLORS },
    }),
  )
  broadcast(room)
}

export function leaveRoom(ws) {
  const room = ws.room
  if (!room) return
  const goneId = ws.player.id
  room.players.delete(goneId)
  room.scores.delete(goneId)
  room.cards = room.cards.filter((card) => card.fromId !== goneId && card.toId !== goneId)
  ws.room = null
  if (room.players.size === 0) return void rooms.delete(room.code)
  /* Map preserves join order, so the next oldest player becomes the new host. */
  if (room.adminId === goneId) room.adminId = room.players.keys().next().value

  /* the clock cannot keep time for a player who is gone */
  if (room.turn.playerId === goneId) {
    if (room.turn.running) advanceTurn(room)
    else resetTurn(room)
  }

  const round = room.round
  if (round) {
    round.votes.delete(goneId)
    round.seen.delete(goneId)
    if (round.status === 'active' && round.impostorId === goneId) {
      finishRound(room, { winner: 'honest', reason: 'left' })
    } else {
      checkEjection(room)
    }
  }

  if (room.prompt && (room.prompt.drawerId === goneId || room.prompt.assigneeId === goneId)) {
    room.prompt = null
  }
  if (room.questionTurnId === goneId) room.questionTurnId = null
  handleCardLeave(room, goneId)

  broadcast(room)
}

/* The `code` lets the client translate the message in the player's language. */
function fail(ws, message, code) {
  ws.send(JSON.stringify({ t: 'error', message, code }))
}

/* Private, one-per-player: the honest players get the shared secret. */
function sendRole(player, room) {
  const round = room.round
  if (!round || !round.seen.has(player.id)) return
  const honest = player.id !== round.impostorId
  player.ws.send(
    JSON.stringify({
      t: 'role',
      role: honest ? 'honest' : round.kind,
      kind: round.kind,
      secret: honest ? round.secret : null,
    }),
  )
}

function finishRound(room, { ejectedId = null, winner, reason }) {
  Object.assign(room.round, { status: 'ended', ejectedId, winner, reason })
}

/* More than half of the players still in the round → someone is ejected. */
function checkEjection(room) {
  const round = room.round
  if (!round || round.status !== 'active') return
  const present = [...round.seen].filter((id) => room.players.has(id))
  const tally = new Map()
  for (const target of round.votes.values()) tally.set(target, (tally.get(target) ?? 0) + 1)
  const majority = Math.floor(present.length / 2) + 1
  for (const [targetId, count] of tally) {
    if (count >= majority) {
      const winner = targetId === round.impostorId ? 'honest' : 'impostor'
      return finishRound(room, { ejectedId: targetId, winner, reason: 'ejected' })
    }
  }
}

function setMode(ws, msg) {
  const room = ws.room
  const mode = String(msg?.mode ?? '')
  if (!MODES.includes(mode)) return fail(ws, 'Unknown game mode.', 'modeUnknown')
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can change the game mode.', 'hostMode')
  if (room.mode === mode) return
  room.mode = mode
  room.round = null
  room.cards = [] /* cards belong to the Guess Who game only */
  room.prompt = null
  room.questionTurnId = null
  room.lastPromptText = null
  room.cardRound = null
  room.lastCardPrompt = null
  resetTurn(room)
  broadcast(room)
}

/* Host-only room settings. Unknown fields are ignored; each provided section is
   validated before anything is written. */
function setSettings(ws, msg) {
  const room = ws.room
  if (room.adminId !== ws.player.id) {
    return fail(ws, 'Only the host can change the room settings.', 'hostSettings')
  }

  const turn = msg?.settings?.turnClock
  const questionSettings = msg?.settings?.questions
  const cardSettings = msg?.settings?.cards
  const listSettings = msg?.settings?.lists
  if (
    turn === undefined &&
    questionSettings === undefined &&
    cardSettings === undefined &&
    listSettings === undefined
  ) {
    return
  }

  let nextTurn = null
  if (turn !== undefined) {
    if (typeof turn !== 'object' || turn === null) return fail(ws, 'Invalid settings.', 'settingsInvalid')
    const seconds = Number(turn.seconds)
    if (!TURN_SECONDS.includes(seconds)) return fail(ws, 'Unknown turn length.', 'settingsSeconds')
    nextTurn = { enabled: Boolean(turn.enabled), seconds }
  }

  let nextQuestions = null
  if (questionSettings !== undefined) {
    if (typeof questionSettings !== 'object' || questionSettings === null) {
      return fail(ws, 'Invalid settings.', 'settingsInvalid')
    }
    const assignment = String(questionSettings.assignment ?? room.settings.questions.assignment)
    const content = String(questionSettings.content ?? room.settings.questions.content)
    if (!PROMPT_ASSIGNMENTS.includes(assignment)) return fail(ws, 'Invalid settings.', 'settingsInvalid')
    if (!PROMPT_CONTENTS.includes(content)) return fail(ws, 'Invalid settings.', 'settingsInvalid')
    nextQuestions = { assignment, content }
  }

  let nextCards = null
  if (cardSettings !== undefined) {
    if (typeof cardSettings !== 'object' || cardSettings === null) {
      return fail(ws, 'Invalid settings.', 'settingsInvalid')
    }
    const tieRule = String(cardSettings.tieRule ?? room.settings.cards.tieRule)
    const timer = Number(cardSettings.timer ?? room.settings.cards.timer)
    if (!CARD_TIE_RULES.includes(tieRule)) return fail(ws, 'Invalid settings.', 'settingsInvalid')
    if (!CARD_TIMERS.includes(timer)) return fail(ws, 'Invalid settings.', 'settingsInvalid')
    nextCards = {
      allowSelfVote: Boolean(cardSettings.allowSelfVote ?? room.settings.cards.allowSelfVote),
      tieRule,
      timer,
    }
  }

  let nextLists = null
  if (listSettings !== undefined) {
    if (typeof listSettings !== 'object' || listSettings === null) {
      return fail(ws, 'Invalid settings.', 'settingsInvalid')
    }
    nextLists = { publicAdd: Boolean(listSettings.publicAdd ?? room.settings.lists.publicAdd) }
  }

  if (nextTurn) {
    const changed =
      nextTurn.enabled !== room.settings.turnClock.enabled || nextTurn.seconds !== room.settings.turnClock.seconds
    room.settings.turnClock = nextTurn
    if (changed) resetTurn(room) /* a settings change restarts the clock from scratch */
  }

  if (nextQuestions) {
    const changed =
      nextQuestions.assignment !== room.settings.questions.assignment ||
      nextQuestions.content !== room.settings.questions.content
    room.settings.questions = nextQuestions
    if (changed) {
      /* The visible prompt and the rotation belong to the previous rules. */
      room.prompt = null
      room.questionTurnId = null
    }
  }

  if (nextCards) room.settings.cards = nextCards
  if (nextLists) room.settings.lists = nextLists

  broadcast(room)
}

/* Room-local content pools. Reading is host-only unless public list editing is
   on; adding entries follows the same rule. Removing, clearing and resetting
   stay host-only. */
function getLists(ws, msg) {
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (!canAddToList(ws.room, ws.player)) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  ws.send(JSON.stringify({ t: 'lists', kind, items: listPool(ws.room, kind) }))
}

function setLists(ws, msg) {
  const room = ws.room
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  if (!Array.isArray(msg?.items)) return fail(ws, 'Invalid message.', 'invalid')
  const incoming = msg.items.slice(0, LIST_MAX_ENTRIES + 1)
  if (incoming.length > LIST_MAX_ENTRIES) {
    return fail(ws, `The list is too long (max ${LIST_MAX_ENTRIES} entries).`, 'listTooBig')
  }
  const items = []
  for (const entry of incoming) {
    const item = sanitize(entry, LIST_MAX_CHARS)
    if (!item) continue
    items.push(item)
  }
  setListPool(room, kind, dedupe(items))
  shareLists(room, kind)
}

/* Append without requiring a full-list round trip: rapid Enter presses cannot
   overwrite each other. */
function addListEntries(ws, msg) {
  const room = ws.room
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (!canAddToList(room, ws.player)) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  if (!Array.isArray(msg?.entries)) return fail(ws, 'Invalid message.', 'invalid')
  const pool = listPool(room, kind)
  if (pool.length >= LIST_MAX_ENTRIES) {
    return fail(ws, `The list is too long (max ${LIST_MAX_ENTRIES} entries).`, 'listTooBig')
  }
  const seen = new Set(pool.map((item) => item.toLocaleLowerCase()))
  for (const entry of msg.entries.slice(0, LIST_MAX_ENTRIES + 1)) {
    if (pool.length >= LIST_MAX_ENTRIES) break
    const item = sanitize(entry, LIST_MAX_CHARS)
    if (!item) continue
    const key = item.toLocaleLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    pool.push(item)
  }
  shareLists(room, kind)
}

function clearList(ws, msg) {
  const room = ws.room
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  setListPool(room, kind, [])
  shareLists(room, kind)
}

function resetList(ws, msg) {
  const room = ws.room
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  setListPool(room, kind, defaultList(kind))
  shareLists(room, kind)
}

/* Bulk add from a .txt: one entry per line, blank lines and #comments skipped.
   The reply carries the full refreshed list plus how many entries were new. */
function importList(ws, msg) {
  const room = ws.room
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (!canAddToList(room, ws.player)) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  const text = String(msg?.text ?? '').replace(/^\uFEFF/, '')
  if (text.length > IMPORT_MAX_CHARS) return fail(ws, 'That file is too large.', 'importTooBig')
  const pool = listPool(room, kind)
  const seen = new Set(pool.map((item) => item.toLocaleLowerCase()))
  let added = 0
  for (const line of text.split(/\r?\n/)) {
    if (pool.length >= LIST_MAX_ENTRIES) break
    const entry = sanitize(line, LIST_MAX_CHARS)
    if (!entry || entry.startsWith('#')) continue
    const key = entry.toLocaleLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    pool.push(entry)
    added++
  }
  shareLists(room, kind, ws, added)
}

/* ——— Questions mode ———

   The room holds the current prompt plus the next seat for the "in order"
   variant. Drawing is open to every player; only the drawer may point at who
   answers in the "target" variant. */

function drawPrompt(ws) {
  const room = ws.room
  if (room.mode !== 'questions') return fail(ws, 'Draw a card in Questions mode.', 'promptMode')

  const content = room.settings.questions.content
  const pool = []
  if (content !== 'comments') {
    for (const text of room.questions) pool.push({ text, type: 'question' })
  }
  if (content !== 'questions') {
    for (const text of room.comments) pool.push({ text, type: 'comment' })
  }
  if (pool.length === 0) return fail(ws, 'Add at least one question or comment first.', 'promptPool')

  let picked = pool[Math.floor(Math.random() * pool.length)]
  /* Avoid dealing the exact same card twice in a row when there is another one. */
  if (pool.length > 1 && picked.text === room.lastPromptText) {
    const index = pool.findIndex((entry) => entry.text === picked.text)
    picked = pool[(index + 1) % pool.length]
  }
  room.lastPromptText = picked.text

  const assignment = room.settings.questions.assignment
  let assigneeId = null
  if (assignment === 'order') {
    const ids = [...room.players.keys()]
    if (ids.length === 0) return
    if (!ids.includes(room.questionTurnId)) room.questionTurnId = ids[0]
    assigneeId = room.questionTurnId
    room.questionTurnId = ids[(ids.indexOf(assigneeId) + 1) % ids.length]
  }

  room.prompt = {
    id: crypto.randomUUID(),
    text: picked.text,
    type: picked.type,
    drawerId: ws.player.id,
    assigneeId,
    assignment,
  }
  broadcast(room)
}

function assignPrompt(ws, msg) {
  const room = ws.room
  if (room.mode !== 'questions') return fail(ws, 'Draw a card in Questions mode.', 'promptMode')
  if (!room.prompt) return fail(ws, 'Draw a card first.', 'promptNone')
  if (room.prompt.assignment !== 'target') {
    return fail(ws, 'This card already has a fixed destination.', 'promptFixed')
  }
  if (room.prompt.drawerId !== ws.player.id) {
    return fail(ws, 'Only the player who drew the card can choose who answers.', 'promptDrawer')
  }
  const target = room.players.get(sanitize(msg?.targetId, 64))
  if (!target || target.id === ws.player.id) return fail(ws, 'Choose another player.', 'promptTarget')
  room.prompt.assigneeId = target.id
  broadcast(room)
}

/* ——— Cards Against Humanity mode ———

   Writing -> shuffled options -> voting. If the top is tied and a lower option
   still has votes, only the tied options go to a second vote; a second tie is
   resolved by the room's tie rule. */

const shuffle = (items) => {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap], copy[index]]
  }
  return copy
}

const nextCardEndsAt = (room) => {
  const seconds = room.settings.cards.timer
  return seconds > 0 ? Date.now() + seconds * 1000 : null
}

function sendCardOwn(room) {
  const round = room.cardRound
  if (!round) return
  for (const player of room.players.values()) {
    const own =
      round.phase === 'results' ? null : round.options.find((option) => round.authors.get(option.id) === player.id)
    player.ws.send(JSON.stringify({ t: 'cardOwn', roundId: round.id, optionId: own?.id ?? null }))
  }
}

function finishCardResults(room, { winners = [], reason = 'ok', counts = {}, tiebreak = false }) {
  const round = room.cardRound
  if (!round) return
  const uniqueWinners = [...new Set(winners)]
  for (const id of uniqueWinners) room.scores.set(id, (room.scores.get(id) ?? 0) + 1)
  round.phase = 'results'
  round.endsAt = null
  round.result = {
    counts,
    authors: Object.fromEntries(round.authors),
    winners: uniqueWinners,
    reason,
    tiebreak,
  }
  sendCardOwn(room)
  broadcast(room)
}

function enterCardTiebreak(room, topIds, counts) {
  const round = room.cardRound
  if (!round) return
  const tied = round.options.filter((option) => topIds.includes(option.id))
  const keep = new Set(tied.map((option) => option.id))
  round.options = tied
  round.authors = new Map([...round.authors].filter(([optionId]) => keep.has(optionId)))
  round.tiebreakCounts = Object.fromEntries(tied.map((option) => [option.id, counts[option.id] ?? 0]))
  round.votes = new Map()
  round.tiebreak = true
  round.phase = 'tiebreak'
  round.endsAt = nextCardEndsAt(room)
  sendCardOwn(room)
  broadcast(room)
}

function finishCardVoting(room) {
  const round = room.cardRound
  if (!round) return
  const counts = {}
  for (const option of round.options) counts[option.id] = 0
  for (const optionId of round.votes.values()) {
    if (optionId in counts) counts[optionId] += 1
  }

  if (round.votes.size === 0 && round.phase === 'voting') {
    return finishCardResults(room, { winners: [], reason: 'noVotes', counts, tiebreak: false })
  }

  const max = Math.max(0, ...round.options.map((option) => counts[option.id] ?? 0))
  const top = round.options.filter((option) => (counts[option.id] ?? 0) === max)

  if (top.length === 1) {
    const winner = round.authors.get(top[0].id)
    return finishCardResults(room, {
      winners: winner ? [winner] : [],
      reason: 'ok',
      counts,
      tiebreak: round.tiebreak,
    })
  }

  if (round.phase === 'voting') {
    const hasOtherPoints = round.options.some(
      (option) => !top.some((tied) => tied.id === option.id) && (counts[option.id] ?? 0) > 0,
    )
    if (hasOtherPoints) return enterCardTiebreak(room, top.map((option) => option.id), counts)
  }

  const winners =
    room.settings.cards.tieRule === 'both'
      ? top.map((option) => round.authors.get(option.id)).filter(Boolean)
      : []
  return finishCardResults(room, { winners, reason: 'tie', counts, tiebreak: round.tiebreak })
}

function beginCardVoting(room) {
  const round = room.cardRound
  if (!round) return
  const answers = [...round.submissions.entries()].filter(([, text]) => text)
  if (answers.length < 2) {
    return finishCardResults(room, { winners: [], reason: 'notEnoughAnswers', counts: {}, tiebreak: false })
  }
  const dealt = shuffle(answers)
  const options = dealt.map(([, text]) => ({ id: crypto.randomUUID(), text }))
  round.options = options
  round.authors = new Map(dealt.map(([playerId], index) => [options[index].id, playerId]))
  round.votes = new Map()
  round.tiebreak = false
  round.tiebreakCounts = null
  round.phase = 'voting'
  round.endsAt = nextCardEndsAt(room)
  sendCardOwn(room)
  broadcast(room)
}

function startCardsRound(ws) {
  const room = ws.room
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can start a round.', 'hostStart')
  if (room.mode !== 'cards') return fail(ws, 'Start a round in Cards mode.', 'cardsMode')
  if (room.cardRound && room.cardRound.phase !== 'results') {
    return fail(ws, 'A cards round is already in progress.', 'cardsActive')
  }
  if (room.players.size < MIN_CARDS_PLAYERS) {
    return fail(ws, `You need at least ${MIN_CARDS_PLAYERS} players to start.`, 'cardsPlayers')
  }
  if (room.prompts.length === 0) return fail(ws, 'Add at least one prompt card first.', 'cardsPool')

  let prompt = room.prompts[Math.floor(Math.random() * room.prompts.length)]
  if (room.prompts.length > 1 && prompt === room.lastCardPrompt) {
    const index = room.prompts.indexOf(prompt)
    prompt = room.prompts[(index + 1) % room.prompts.length]
  }
  room.lastCardPrompt = prompt

  room.cardRound = {
    id: crypto.randomUUID(),
    roundNumber: (room.cardRound?.roundNumber ?? 0) + 1,
    prompt,
    phase: 'writing',
    submissions: new Map(),
    options: [],
    authors: new Map(),
    votes: new Map(),
    tiebreak: false,
    tiebreakCounts: null,
    endsAt: nextCardEndsAt(room),
    result: null,
  }
  broadcast(room)
}

function submitCardAnswer(ws, msg) {
  const room = ws.room
  const round = room.cardRound
  if (room.mode !== 'cards') return fail(ws, 'Start a round in Cards mode.', 'cardsMode')
  if (!round || round.phase !== 'writing') return fail(ws, 'Answers are closed.', 'cardsPhase')
  const text = sanitizeText(msg?.text, MAX_TEXT)
  if (!text) return fail(ws, 'Write an answer first.', 'cardsAnswer')
  round.submissions.set(ws.player.id, text)
  if (round.submissions.size >= room.players.size) beginCardVoting(room)
  else broadcast(room)
}

function castCardVote(ws, msg) {
  const room = ws.room
  const round = room.cardRound
  if (room.mode !== 'cards') return fail(ws, 'Start a round in Cards mode.', 'cardsMode')
  if (!round || (round.phase !== 'voting' && round.phase !== 'tiebreak')) {
    return fail(ws, 'Voting is closed.', 'cardsPhase')
  }
  const option = round.options.find((entry) => entry.id === sanitize(msg?.optionId, 64))
  if (!option) return fail(ws, 'That option is not available.', 'cardsOption')
  if (!room.settings.cards.allowSelfVote && round.authors.get(option.id) === ws.player.id) {
    return fail(ws, 'You cannot vote for your own card.', 'cardsSelfVote')
  }
  round.votes.set(ws.player.id, option.id)
  if (round.votes.size >= room.players.size) finishCardVoting(room)
  else broadcast(room)
}

function advanceCards(ws) {
  const room = ws.room
  const round = room.cardRound
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can advance the round.', 'hostEnd')
  if (room.mode !== 'cards') return fail(ws, 'Start a round in Cards mode.', 'cardsMode')
  if (!round || round.phase === 'results') return fail(ws, 'There is no active cards round.', 'cardsPhase')
  if (round.phase === 'writing') beginCardVoting(room)
  else finishCardVoting(room)
}

function handleCardLeave(room, goneId) {
  const round = room.cardRound
  if (!round || round.phase === 'results') return
  if (round.phase === 'writing') {
    round.submissions.delete(goneId)
    if (room.players.size < MIN_CARDS_PLAYERS) room.cardRound = null
    else if (round.submissions.size >= room.players.size) beginCardVoting(room)
    return
  }

  round.votes.delete(goneId)
  const own = round.options.find((option) => round.authors.get(option.id) === goneId)
  if (own) {
    round.options = round.options.filter((option) => option.id !== own.id)
    round.authors.delete(own.id)
    if (round.tiebreakCounts) delete round.tiebreakCounts[own.id]
    for (const [voter, optionId] of [...round.votes]) {
      if (optionId === own.id) round.votes.delete(voter)
    }
  }
  if (room.players.size < MIN_CARDS_PLAYERS || round.options.length < 2) {
    room.cardRound = null
    return
  }
  if (round.votes.size >= room.players.size) finishCardVoting(room)
}

export function tickCardTimers() {
  const now = Date.now()
  for (const room of rooms.values()) {
    const round = room.cardRound
    if (!round || !round.endsAt || round.phase === 'results' || now < round.endsAt) continue
    if (round.phase === 'writing') beginCardVoting(room)
    else finishCardVoting(room)
  }
}

function startRound(ws) {
  const room = ws.room
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can start a round.', 'hostStart')
  if (room.mode !== 'impostor' && room.mode !== 'spy') {
    return fail(ws, 'Start a round in Impostor or Spy mode.', 'roundMode')
  }
  if (room.round?.status === 'active') return fail(ws, 'A round is already in progress.', 'roundActive')
  if (room.players.size < MIN_ROUND_PLAYERS) {
    return fail(ws, `You need at least ${MIN_ROUND_PLAYERS} players to start.`, 'roundPlayers')
  }
  const pool = listPool(room, room.mode === 'impostor' ? 'words' : 'places')
  if (pool.length === 0) return fail(ws, 'Add at least one word or location first.', 'roundPool')
  const secret = pool[Math.floor(Math.random() * pool.length)]
  const ids = [...room.players.keys()]
  room.round = {
    id: crypto.randomUUID(),
    kind: room.mode,
    secret,
    impostorId: ids[Math.floor(Math.random() * ids.length)],
    seen: new Set(ids),
    votes: new Map(),
    status: 'active',
    ejectedId: null,
    winner: null,
    reason: null,
  }
  for (const player of room.players.values()) sendRole(player, room)
  broadcast(room)
}

function endRound(ws) {
  const room = ws.room
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can end the round.', 'hostEnd')
  if (room.round?.status !== 'active') return fail(ws, 'No round in progress.', 'roundNone')
  finishRound(room, { winner: 'impostor', reason: 'forfeit' })
  broadcast(room)
}

function castVote(ws, msg) {
  const room = ws.room
  const round = room.round
  if (!round || round.status !== 'active') return fail(ws, 'No round in progress.', 'roundNone')
  if (!round.seen.has(ws.player.id)) {
    return fail(ws, 'The round already started — wait for the next one.', 'roundStarted')
  }
  const targetId = msg?.targetId ? sanitize(msg.targetId, 64) : null
  if (!targetId) round.votes.delete(ws.player.id)
  else {
    const target = room.players.get(targetId)
    if (!target || target.id === ws.player.id || !round.seen.has(target.id)) {
      return fail(ws, 'Vote for another player.', 'voteTarget')
    }
    round.votes.set(ws.player.id, target.id)
  }
  checkEjection(room)
  broadcast(room)
}

function addCard(ws, msg) {
  const text = sanitizeText(msg?.text, MAX_TEXT)
  const image =
    typeof msg?.image === 'string' && msg.image.length <= MAX_IMAGE_CHARS && IMAGE_PATTERN.test(msg.image)
      ? msg.image
      : ''
  if (!text && !image) return fail(ws, 'Add some text or an image.', 'cardEmpty')

  const target = ws.room.players.get(sanitize(msg?.toId, 64))
  if (!target) return fail(ws, 'That player is no longer at the table.', 'cardTarget')
  if (target.id === ws.player.id) return fail(ws, 'Cards go to another player.', 'cardSelf')

  /* One card per player, like a card on your forehead: a new assignment replaces the old. */
  ws.room.cards = ws.room.cards.filter((card) => card.toId !== target.id)
  ws.room.cards.push({ id: crypto.randomUUID(), fromId: ws.player.id, toId: target.id, text, image })
  broadcast(ws.room)
}

function removeCard(ws, msg) {
  const id = sanitize(msg?.id, 64)
  const card = ws.room.cards.find((entry) => entry.id === id)
  if (!card) return
  const isHost = ws.room.adminId === ws.player.id
  if (card.toId !== ws.player.id && !isHost) {
    return fail(ws, 'Only the host can remove someone else’s card.', 'hostRemove')
  }
  ws.room.cards = ws.room.cards.filter((entry) => entry.id !== id)
  broadcast(ws.room)
}

function clearCards(ws) {
  if (ws.room.adminId !== ws.player.id) return fail(ws, 'Only the host can clear every card.', 'hostClear')
  ws.room.cards = []
  broadcast(ws.room)
}

function changeAvatar(ws, msg) {
  const body = sanitize(msg?.body, 16)
  const face = sanitize(msg?.face, 16)
  const color = sanitize(msg?.color, 24)
  if (!AVATAR_BODIES.includes(body) || !AVATAR_FACES.includes(face) || !AVATAR_COLORS.includes(color)) {
    return fail(ws, 'Unknown avatar.', 'avatarUnknown')
  }
  ws.player.avatar = { body, face, color }
  broadcast(ws.room)
}

function handleGameMessage(ws, msg) {
  if (msg?.t === 'pong') return
  if (msg?.t === 'addCard') return ws.room ? addCard(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'removeCard') return ws.room ? removeCard(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'clearCards') return ws.room ? clearCards(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'avatar') return ws.room ? changeAvatar(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'setMode') return ws.room ? setMode(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'startRound') return ws.room ? startRound(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'endRound') return ws.room ? endRound(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'vote') return ws.room ? castVote(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'getLists') return ws.room ? getLists(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'setLists') return ws.room ? setLists(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'addListEntries') return ws.room ? addListEntries(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'clearList') return ws.room ? clearList(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'resetList') return ws.room ? resetList(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'importList') return ws.room ? importList(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'setSettings') return ws.room ? setSettings(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'startTurnClock') return ws.room ? startClock(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'pauseTurnClock') return ws.room ? pauseClock(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'nextTurn') return ws.room ? nextClock(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'drawPrompt') return ws.room ? drawPrompt(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'assignPrompt') return ws.room ? assignPrompt(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'startCardsRound') return ws.room ? startCardsRound(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'submitCardAnswer') return ws.room ? submitCardAnswer(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'castCardVote') return ws.room ? castCardVote(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'advanceCards') return ws.room ? advanceCards(ws) : fail(ws, 'Join a room first.', 'joinFirst')

  const username = sanitize(msg?.username, 20)
  if (!username) return fail(ws, 'Username is required.', 'username')
  if (ws.room) return fail(ws, 'Already in a room.', 'alreadyIn')

  if (msg?.t === 'create') {
    const room = {
      code: makeCode(),
      players: new Map(),
      cards: [],
      mode: 'guess',
      round: null,
      words: copyList(WORDS),
      places: copyList(PLACES),
      questions: copyList(QUESTIONS),
      comments: copyList(COMMENTS),
      prompts: copyList(PROMPT_CARDS),
      prompt: null,
      questionTurnId: null,
      lastPromptText: null,
      cardRound: null,
      lastCardPrompt: null,
      scores: new Map(),
      settings: defaultSettings(),
      turn: { playerId: null, endsAt: null, running: false },
    }
    rooms.set(room.code, room)
    return join(ws, username, room)
  }

  if (msg?.t === 'join') {
    const room = rooms.get(sanitize(msg?.code, 4).toUpperCase())
    if (!room) return fail(ws, 'Room not found.', 'roomNotFound')
    return join(ws, username, room)
  }

  fail(ws, 'Unknown action.', 'unknownAction')
}

export { fail, handleGameMessage }
