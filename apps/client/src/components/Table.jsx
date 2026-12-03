import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { PlayerCard } from './PlayerCard.jsx'
import { Seat } from './Seat.jsx'
import { TableCenter } from './TableCenter.jsx'

const SEAT_RADIUS = 42
const CARD_RADIUS = 24.5

function pointAt(index, count, radius) {
  const angle = (index / Math.max(count, 1)) * Math.PI * 2 - Math.PI / 2
  return {
    left: `${50 + Math.cos(angle) * radius}%`,
    top: `${50 + Math.sin(angle) * radius}%`,
  }
}

export function Table({
  players,
  me,
  cards,
  mode,
  round,
  prompt,
  cardRound,
  scores,
  ownCard,
  settings,
  turn,
  flipped,
  onSeatClick,
  onCardZoom,
  onFlip,
  onRemoveCard,
  onImageDrop,
  onStartRound,
  onEndRound,
  onClockStart,
  onClockPause,
  onClockNext,
  onDrawPrompt,
  onStartCards,
  onSubmitCardAnswer,
  onVoteCard,
  onAdvanceCards,
}) {
  const { t } = useI18n()
  const stageRef = useRef(null)
  const [width, setWidth] = useState(600)
  const [dropTarget, setDropTarget] = useState(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    setWidth(stage.clientWidth || 600)
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width || 600))
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const count = Math.max(players.length, 1)
  const byCount = count <= 4 ? 158 : count <= 6 ? 138 : count <= 8 ? 118 : 100
  const cardWidth = Math.max(76, Math.min(byCount, Math.floor(width * 0.2)))
  const cardFont = Math.max(9, Math.round(cardWidth * 0.105))

  const nameOf = (id) => players.find((player) => player.id === id)?.username ?? t('name.left')
  const votes = round?.votes ?? {}

  const votersFor = (playerId) =>
    Object.keys(votes).filter((voterId) => votes[voterId] === playerId)

  const holderAt = (event) => event.target.closest?.('[data-player-id]') ?? null

  const handleDragOver = (event) => {
    if (mode !== 'guess') return
    const holder = holderAt(event)
    if (!holder || holder.dataset.playerId === me.id) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    setDropTarget(holder.dataset.playerId)
  }

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setDropTarget(null)
  }

  const handleDrop = (event) => {
    if (mode !== 'guess') return
    event.preventDefault()
    const holder = holderAt(event)
    const targetId = holder?.dataset.playerId ?? dropTarget
    setDropTarget(null)
    if (!targetId || targetId === me.id) return
    onImageDrop(targetId, event.dataTransfer)
  }

  return (
    <div className="table-wrap">
      <div
        ref={stageRef}
        className="table-stage"
        style={{ '--card-w': `${cardWidth}px`, '--card-fs': `${cardFont}px` }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="table" aria-hidden="true" />

        <TableCenter
          mode={mode}
          round={round}
          prompt={prompt}
          cardRound={cardRound}
          scores={scores}
          ownCard={ownCard}
          players={players}
          me={me}
          settings={settings}
          turn={turn}
          nameOf={nameOf}
          onStartRound={onStartRound}
          onEndRound={onEndRound}
          onClockStart={onClockStart}
          onClockPause={onClockPause}
          onClockNext={onClockNext}
          onDrawPrompt={onDrawPrompt}
          onStartCards={onStartCards}
          onSubmitCardAnswer={onSubmitCardAnswer}
          onVoteCard={onVoteCard}
          onAdvanceCards={onAdvanceCards}
        />

        <div className="table-cards">
          {players.map((player, index) => {
            const card = cards.find((entry) => entry.toId === player.id)
            if (!card) return null
            const isMine = player.id === me.id
            const isUp = !isMine || flipped.has(card.id)
            const caption = isMine
              ? t('card.mine', { name: nameOf(card.fromId) })
              : t('card.theirs', { name: player.username, from: nameOf(card.fromId) })
            return (
              <PlayerCard
                key={card.id}
                card={card}
                isMine={isMine}
                isUp={isUp}
                over={dropTarget === player.id}
                canRemove={isMine || Boolean(me.admin)}
                caption={caption}
                position={pointAt(index, count, CARD_RADIUS)}
                onZoom={() => onCardZoom(card)}
                onFlip={() => onFlip(card.id)}
                onRemove={() => onRemoveCard(card.id)}
              />
            )
          })}
        </div>

        <div className="seats">
          {players.map((player, index) => {
            const isMe = player.id === me.id
            const card = cards.find((entry) => entry.toId === player.id)
            const held = isMe && Boolean(card)
            const voters = votersFor(player.id)
            const canTarget =
              mode === 'questions' &&
              prompt?.assignment === 'target' &&
              prompt.drawerId === me.id &&
              !isMe
            const title = isMe
              ? `${t('seat.self')}${held ? ` · ${t('seat.selfCard')}` : ''}`
              : mode === 'questions'
                ? canTarget
                  ? t('seat.ask', { name: player.username })
                  : prompt?.assigneeId === player.id
                    ? t('seat.asking', { name: player.username })
                    : t('seat.questionsWait')
                : mode === 'cards'
                  ? t('seat.cardsIdle', { name: player.username })
                  : mode !== 'guess'
                    ? t('seat.vote', { name: player.username })
                    : card
                      ? t('seat.replace', { name: player.username })
                      : t('seat.give', { name: player.username })

            return (
              <Seat
                key={player.id}
                player={player}
                isMe={isMe}
                active={Boolean(
                  mode !== 'questions' &&
                    mode !== 'cards' &&
                    settings?.turnClock?.enabled &&
                    turn?.playerId === player.id,
                )}
                spotlight={Boolean(mode === 'questions' && prompt?.assigneeId === player.id)}
                targetable={canTarget}
                score={mode === 'cards' ? (scores?.[player.id] ?? 0) : null}
                myVote={votes[me.id] === player.id}
                held={held}
                over={dropTarget === player.id}
                voters={voters.length}
                voterNames={t('votes.by', { names: voters.map(nameOf).join(', ') })}
                position={pointAt(index, count, SEAT_RADIUS)}
                title={title}
                onClick={() => onSeatClick(player)}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
