import {
  AVATARS,
  COMMENTS,
  GRADIENTS,
  IMPORT_MAX_CHARS,
  IMAGE_PATTERN,
  LIST_KINDS,
  LIST_MAX_CHARS,
  LIST_MAX_ENTRIES,
  MAX_IMAGE_CHARS,
  MAX_TEXT,
  MIN_ROUND_PLAYERS,
  MODES,
  PLACES,
  PROMPT_ASSIGNMENTS,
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
  return room.comments
}
const copyList = (items) => [...items]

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
  return { emoji: AVATARS[hash % AVATARS.length], color: GRADIENTS[hash % GRADIENTS.length] }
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

function broadcast(room) {
  const state = JSON.stringify({
    t: 'state',
    code: room.code,
    mode: room.mode,
    round: publicRound(room),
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
  if (!room.adminId) room.adminId = id
  ws.player = player
  ws.room = room
  ws.send(
    JSON.stringify({
      t: 'welcome',
      you: publicView(player),
      code: room.code,
      palette: { avatars: AVATARS, colors: GRADIENTS },
    }),
  )
  broadcast(room)
}

export function leaveRoom(ws) {
  const room = ws.room
  if (!room) return
  const goneId = ws.player.id
  room.players.delete(goneId)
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
  if (turn === undefined && questionSettings === undefined) return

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

  broadcast(room)
}

/* Room-local pools for Impostor (words) / Spy (locations). Host-only. */
function getLists(ws, msg) {
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (ws.room.adminId !== ws.player.id) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  ws.send(JSON.stringify({ t: 'lists', kind, items: listPool(ws.room, kind) }))
}

function setLists(ws, msg) {
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (ws.room.adminId !== ws.player.id) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
  if (!Array.isArray(msg?.items)) return fail(ws, 'Invalid message.', 'invalid')
  const incoming = msg.items.slice(0, LIST_MAX_ENTRIES + 1)
  if (incoming.length < 1) return fail(ws, 'The list needs at least one entry.', 'listEmpty')
  if (incoming.length > LIST_MAX_ENTRIES) {
    return fail(ws, `The list is too long (max ${LIST_MAX_ENTRIES} entries).`, 'listTooBig')
  }
  const items = []
  for (const entry of incoming) {
    const item = sanitize(entry, LIST_MAX_CHARS)
    if (!item) return fail(ws, 'Each entry needs text.', 'listEntry')
    items.push(item)
  }
  const unique = dedupe(items)
  if (kind === 'words') ws.room.words = unique
  else if (kind === 'places') ws.room.places = unique
  else if (kind === 'questions') ws.room.questions = unique
  else ws.room.comments = unique
  ws.send(JSON.stringify({ t: 'lists', kind, items: unique }))
}

/* Bulk add from a .txt: one entry per line, blank lines and #comments skipped.
   The reply carries the full refreshed list plus how many entries were new. */
function importList(ws, msg) {
  const room = ws.room
  const kind = String(msg?.kind ?? '')
  if (!LIST_KINDS.includes(kind)) return fail(ws, 'Unknown list.', 'listKind')
  if (room.adminId !== ws.player.id) return fail(ws, 'Only the host can edit the lists.', 'hostLists')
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
  ws.send(JSON.stringify({ t: 'lists', kind, items: pool, added }))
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
  const emoji = sanitize(msg?.emoji, 8)
  const color = sanitize(msg?.color, 64)
  if (!AVATARS.includes(emoji) || !GRADIENTS.includes(color)) return fail(ws, 'Unknown avatar.', 'avatarUnknown')
  ws.player.avatar = { emoji, color }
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
  if (msg?.t === 'importList') return ws.room ? importList(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'setSettings') return ws.room ? setSettings(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'startTurnClock') return ws.room ? startClock(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'pauseTurnClock') return ws.room ? pauseClock(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'nextTurn') return ws.room ? nextClock(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'drawPrompt') return ws.room ? drawPrompt(ws) : fail(ws, 'Join a room first.', 'joinFirst')
  if (msg?.t === 'assignPrompt') return ws.room ? assignPrompt(ws, msg) : fail(ws, 'Join a room first.', 'joinFirst')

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
      prompt: null,
      questionTurnId: null,
      lastPromptText: null,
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
