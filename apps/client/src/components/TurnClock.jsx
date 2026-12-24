import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { formatClock, remainingMs } from '../lib/clock.js'
import { Icon } from './Icon.jsx'

export function TurnClock({ turn, settings, me, nameOf, onStart, onPause, onNext }) {
  const { t } = useI18n()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setNow(Date.now())
    if (!turn?.running) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [turn?.running, turn?.endsAt])

  const left = remainingMs(turn, settings, now)
  const total = Math.max(1, (settings?.turnClock?.seconds ?? 60) * 1000)
  const pct = Math.max(0, Math.min(100, Math.round((left / total) * 100)))
  const low = Boolean(turn?.running) && left <= 5000
  const holdsFloor = Boolean(turn?.playerId && turn.playerId === me?.id)
  const label = turn?.playerId
    ? t('clock.turnOf', { name: nameOf(turn.playerId) })
    : t(me?.admin ? 'clock.ready' : 'clock.waitHost')

  return (
    <div className={`turn-ticket ${low ? 'low' : ''}`} role="group" aria-label={label}>
      <span className="turn-label">{label}</span>
      <span key={turn?.playerId ?? 'idle'} className="turn-time">
        {formatClock(left)}
      </span>
      <span className="clock-bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      {me?.admin || holdsFloor ? (
        <div className="clock-controls">
          {me?.admin ? (
            <button className="clock-btn" type="button" onClick={turn?.running ? onPause : onStart}>
              <Icon name={turn?.running ? 'pause' : 'play'} size={12} />
              {t(turn?.running ? 'clock.pause' : 'clock.start')}
            </button>
          ) : null}
          <button className="clock-btn" type="button" onClick={onNext}>
            <Icon name="skip" size={12} />
            {t('clock.next')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
