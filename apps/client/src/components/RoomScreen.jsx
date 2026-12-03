import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { buildInviteUrl } from '../lib/invite.js'
import { GameConfigPanel } from './GameConfigPanel.jsx'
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
    prompt,
    cardRound,
    scores,
    ownCard,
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
    drawPrompt,
    assignPrompt,
    startCardsRound,
    submitCardAnswer,
    castCardVote,
    advanceCards,
    leaveRoom,
  } = game

  const [copied, setCopied] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const copyTimerRef = useRef(null)

  useEffect(() => () => clearTimeout(copyTimerRef.current), [])

  useEffect(() => {
    if (!configOpen) return
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setConfigOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [configOpen])

  const copyInvite = async () => {
    try {
      await navigator.clipboard?.writeText(buildInviteUrl(code))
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
    if (mode === 'questions') {
      if (prompt?.assignment === 'target' && prompt.drawerId === me.id) assignPrompt(player.id)
      return
    }
    if (mode === 'cards') return
    if (mode !== 'guess') {
      vote(player.id)
      return
    }
    onOpenComposer(player.id)
  }

  const status = players.length === 1 ? t('status.one') : t('status.players', { n: players.length })
  const hint = t(
    mode === 'guess'
      ? 'hint.guess'
      : mode === 'questions'
        ? 'hint.questions'
        : mode === 'cards'
          ? 'hint.cards'
          : 'hint.round',
  )
  const canClear = mode === 'guess' && me.admin && cards.length > 0

  return (
    <section className={`room-screen ${configOpen ? 'config-open' : ''}`} aria-label={t('room.label')}>
      <header className="room-header">
        <div className="room-id">
          <span className="room-label">{t('room.label')}</span>
          <strong className="room-code">{code}</strong>
          <button className="copy-btn" type="button" onClick={copyInvite} title={t('room.inviteTitle')}>
            <Icon name={copied ? 'check' : 'link'} size={14} />
            <span>{copied ? t('room.inviteCopied') : t('room.invite')}</span>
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
            lang={lang}
            onToggleLang={() => setLang(lang === 'en' ? 'es' : 'en')}
            onOpenConfig={() => setConfigOpen(true)}
            onOpenHelp={onOpenHelp}
            onLeave={leaveRoom}
          />
        </div>
      </header>

      <div className={`room-body ${configOpen ? 'config-open' : ''}`}>
        <Table
          players={players}
          me={me}
          cards={cards}
          mode={mode}
          round={round}
          prompt={prompt}
          cardRound={cardRound}
          scores={scores}
          ownCard={ownCard}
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
          onDrawPrompt={drawPrompt}
          onStartCards={startCardsRound}
          onSubmitCardAnswer={submitCardAnswer}
          onVoteCard={castCardVote}
          onAdvanceCards={advanceCards}
        />

        {configOpen ? (
          <>
            <button
              className="config-scrim"
              type="button"
              aria-label={t('common.close')}
              onClick={() => setConfigOpen(false)}
            />
            <GameConfigPanel
              mode={mode}
              isAdmin={Boolean(me.admin)}
              settings={settings}
              onSelectMode={setGameMode}
              onChangeSettings={game.saveSettings}
              onEditList={onOpenEditor}
              onClose={() => setConfigOpen(false)}
            />
          </>
        ) : null}
      </div>

      <footer className="room-footer">
        {myRole && round ? <RoleBanner role={myRole} /> : <p className="room-hint">{hint}</p>}
        <p className="room-status">{status}</p>
      </footer>
    </section>
  )
}
