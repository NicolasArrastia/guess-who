export const TURN_SECONDS = [15, 30, 45, 60, 90, 120]

export function formatClock(ms) {
  const total = Math.ceil(ms / 1000)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function remainingMs(turn, settings, now = Date.now()) {
  return turn?.running && turn.endsAt
    ? Math.max(0, turn.endsAt - now)
    : (settings?.turnClock?.seconds ?? 60) * 1000
}
