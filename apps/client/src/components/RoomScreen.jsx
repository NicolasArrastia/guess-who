import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'
import { RoleBanner } from './RoleBanner.jsx'
import { RoomMenu } from './RoomMenu.jsx'
import { Table } from './Table.jsx'

export function RoomScreen({
  game,
  onOpenComposer,
  onOpenPicker,
  onCardZoom,
  onImageDrop,
  onOpenEditor,
  onOpenSettings,
  onOpenHelp,
}) {
  const { t, lang, setLang } = useI18n()
  const {
    me,
    code,
    players,
    cards,
    mode,
    round,
    myRole,
    settings,
    turn,
    flipped,
    vote,
    removeCard,
    toggleFlip,
    clearCards,
    setGameMode,
    startRound,
    endRound,
    startClock,
    pauseClock,
    nextTurn,
    leaveRoom,
  } = game

  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  useEffect(() => () => clearTimeout(copyTimerRef.current), [])

  const copyCode = async () => {
    try {
      await navigator.clipboard?.writeText(code)
    } catch {
      /* Clipboard access can be blocked; the code stays visible on screen. */
    }
    setCopied(true)
    clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => setCopied(false), 1400)
  }

  const handleSeatClick = (player) => {
    if (player.id === me.id) {
      onOpenPicker()
      return
    }
    if (mode !== 'guess') {
      vote(player.id)
      return
    }
    onOpenComposer(player.id)
  }

  const status = players.length === 1 ? t('status.one') : t('status.players', { n: players.length })
  const hint = t(mode === 'guess' ? 'hint.guess' : 'hint.round')
  const canClear = mode === 'guess' && me.admin && cards.length > 0

  return (
    <section className="room-screen" aria-label={t('room.label')}>
      <header className="room-header">
        <div className="room-id">
          <span className="room-label">{t('room.label')}</span>
          <strong className="room-code">{code}</strong>
          <button className="copy-btn" type="button" onClick={copyCode} title={t('room.copyTitle')}>
            <Icon name={copied ? 'check' : 'copy'} size={14} />
            <span>{copied ? t('room.copied') : t('room.copy')}</span>
          </button>
        </div>

        <div className="room-actions">
          <span className="players-pill" title={t('status.players', { n: players.length })}>
            <Icon name="users" size={15} />
            {players.length}
          </span>

          {canClear ? (
            <button className="btn btn-danger btn-sm header-clear" type="button" onClick={clearCards}>
              <Icon name="trash" size={14} />
              <span>{t('room.clear')}</span>
            </button>
          ) : null}

          <RoomMenu
            mode={mode}
            isAdmin={Boolean(me.admin)}
            lang={lang}
            onToggleLang={() => setLang(lang === 'en' ? 'es' : 'en')}
            onSelectMode={setGameMode}
            onEditList={onOpenEditor}
            onOpenSettings={onOpenSettings}
            onOpenHelp={onOpenHelp}
            onLeave={leaveRoom}
          />
        </div>
      </header>

      <Table
        players={players}
        me={me}
        cards={cards}
        mode={mode}
        round={round}
        settings={settings}
        turn={turn}
        flipped={flipped}
        onSeatClick={handleSeatClick}
        onCardZoom={onCardZoom}
        onFlip={toggleFlip}
        onRemoveCard={removeCard}
        onImageDrop={onImageDrop}
        onStartRound={startRound}
        onEndRound={endRound}
        onClockStart={startClock}
        onClockPause={pauseClock}
        onClockNext={nextTurn}
      />

      <footer className="room-footer">
        {myRole && round ? <RoleBanner role={myRole} /> : <p className="room-hint">{hint}</p>}
        <p className="room-status">{status}</p>
      </footer>
    </section>
  )
}
