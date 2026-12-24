import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { formatClock } from '../lib/clock.js'
import { Icon } from './Icon.jsx'

function CardsTimer({ endsAt }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!endsAt) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [endsAt])

  if (!endsAt) return null
  const left = Math.max(0, endsAt - now)
  return (
    <span className={`cards-timer ${left <= 5000 ? 'low' : ''}`}>
      <Icon name="clock" size={12} />
      {formatClock(left)}
    </span>
  )
}

function Scoreboard({ players, scores }) {
  const { t } = useI18n()
  const ranking = players
    .map((player) => ({ ...player, score: scores?.[player.id] ?? 0 }))
    .sort((left, right) => right.score - left.score)

  return (
    <div className="cards-scoreboard">
      <span className="cards-scoreboard-label">{t('cards.scores')}</span>
      <div className="cards-score-list">
        {ranking.map((player) => (
          <span className="cards-score" key={player.id}>
            <span className="cards-score-name">{player.username}</span>
            <strong>{player.score}</strong>
          </span>
        ))}
      </div>
    </div>
  )
}

export function CardsGame({
  cardRound,
  me,
  players,
  scores,
  ownCard,
  allowSelfVote,
  nameOf,
  onStart,
  onSubmit,
  onVote,
  onAdvance,
}) {
  const { t } = useI18n()
  const [answer, setAnswer] = useState('')

  useEffect(() => {
    setAnswer('')
  }, [cardRound?.id, cardRound?.phase])

  if (!cardRound) {
    return (
      <div className="cards-board cards-lobby">
        <span className="cards-kicker">{t('mode.cards')}</span>
        <p className="cards-copy">{t('cards.intro')}</p>
        {me.admin ? (
          <button className="btn btn-primary cards-start" type="button" onClick={onStart} disabled={players.length < 2}>
            {t('cards.start')}
          </button>
        ) : (
          <p className="cards-hint">{t('cards.waitHost')}</p>
        )}
        {players.length < 2 ? <p className="cards-hint">{t('cards.needPlayers')}</p> : null}
        <Scoreboard players={players} scores={scores} />
      </div>
    )
  }

  const submitted = cardRound.submittedIds?.includes(me.id)
  const done = cardRound.submittedIds?.length ?? 0
  const total = cardRound.totalPlayers ?? players.length
  const myVote = cardRound.votes?.[me.id]
  const isWriting = cardRound.phase === 'writing'
  const isVoting = cardRound.phase === 'voting' || cardRound.phase === 'tiebreak'
  const isResults = cardRound.phase === 'results'
  const result = cardRound.result
  const resultWinners = new Set(result?.winners ?? [])
  const resultCounts = result?.counts ?? {}
  const tiebreakCounts = cardRound.tiebreakCounts ?? {}
  const voteLabel = (n) => t(n === 1 ? 'cards.voteOne' : 'cards.votes', { n })
  const resultOptions = isResults
    ? [...cardRound.options].sort((left, right) => (resultCounts[right.id] ?? 0) - (resultCounts[left.id] ?? 0))
    : cardRound.options

  const submit = (event) => {
    event.preventDefault()
    const text = answer.trim()
    if (!text) return
    onSubmit(text)
  }

  let summary = ''
  if (isResults) {
    if (result?.reason === 'notEnoughAnswers') summary = t('cards.notEnoughAnswers')
    else if (result?.reason === 'noVotes') summary = t('cards.noVotes')
    else if (!result?.winners?.length) summary = t('cards.noWinner')
    else if (result.winners.length === 1) summary = t('cards.winner', { name: nameOf(result.winners[0]) })
    else summary = t('cards.winners', { names: result.winners.map(nameOf).join(', ') })
  }

  let footer = null
  const votesDone = Object.keys(cardRound.votes ?? {}).length
  if (isWriting && me.admin) {
    footer = (
      <button className="btn btn-ghost cards-footer-btn" type="button" onClick={onAdvance}>
        {t('cards.reveal')}
      </button>
    )
  } else if (isVoting) {
    footer = (
      <>
        <span className="cards-progress">
          <span className="progress-dots" aria-hidden="true">
            {Array.from({ length: total }, (_, index) => (
              <i key={index} className={index < votesDone ? 'on' : ''} />
            ))}
          </span>
          {t('cards.votesProgress', { done: votesDone, total })}
        </span>
        {me.admin ? (
          <button className="btn btn-ghost cards-footer-btn" type="button" onClick={onAdvance}>
            {t('cards.closeVoting')}
          </button>
        ) : null}
      </>
    )
  } else if (isResults) {
    footer = me.admin ? (
      <button className="btn btn-primary cards-footer-btn" type="button" onClick={onStart}>
        {t('cards.newRound')}
      </button>
    ) : (
      <span className="cards-hint">{t('cards.waitHost')}</span>
    )
  }

  return (
    <div className="cards-board">
      <div className="cards-scroll">
        <div className="cards-head">
          <div className="cards-head-text">
            <span className="cards-kicker">{t('cards.round', { n: cardRound.roundNumber })}</span>
            <span className={`cards-phase phase-${cardRound.phase}`}>
              {t(`cards.phase.${cardRound.phase}`)}
            </span>
          </div>
          <CardsTimer endsAt={cardRound.endsAt} />
        </div>

        <p className="cards-prompt">{cardRound.prompt}</p>

        {isWriting ? (
          <>
            {submitted ? (
              <div className="cards-waiting">
                <Icon name="check" size={18} />
                <strong>{t('cards.answerSent')}</strong>
                <span>{t('cards.waitingAnswers')}</span>
                <span className="cards-progress">{t('cards.progress', { done, total })}</span>
              </div>
            ) : (
              <form className="cards-form" onSubmit={submit}>
                <input
                  className="cards-answer-input"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  maxLength={200}
                  placeholder={t('cards.answerPlaceholder')}
                  autoComplete="off"
                  autoFocus
                />
                <button className="btn btn-primary" type="submit">
                  {t('cards.submit')}
                </button>
                <span className="cards-progress">{t('cards.progress', { done, total })}</span>
              </form>
            )}
          </>
        ) : null}

        {isVoting ? (
          <>
            <p className="cards-hint">
              {cardRound.phase === 'tiebreak' ? t('cards.tiebreakHint') : t('cards.voteHint')}
            </p>
            <div className="cards-options">
              {cardRound.options.map((option, index) => {
                const own = ownCard?.optionId === option.id
                const disabled = own && !allowSelfVote
                const selected = myVote === option.id
                const count = cardRound.phase === 'tiebreak' ? tiebreakCounts[option.id] : null
                return (
                  <button
                    key={option.id}
                    className={`cards-option ${selected ? 'on' : ''}`}
                    type="button"
                    data-option-id={option.id}
                    disabled={disabled}
                    title={disabled ? t('cards.selfVoteOff') : undefined}
                    onClick={() => onVote(option.id)}
                  >
                    <span className="opt-letter" aria-hidden="true">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="cards-option-text">{option.text}</span>
                    <span className="cards-option-meta">
                      {own ? <span className="cards-own">{t('cards.yourCard')}</span> : null}
                      {count !== null ? <span>{voteLabel(count)}</span> : null}
                      {selected ? <Icon name="check" size={14} /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        ) : null}

        {isResults ? (
          <>
            {cardRound.tiebreak ? <span className="cards-tiebreak-badge">{t('cards.tiebreak')}</span> : null}
            <p className={`cards-summary ${resultWinners.size ? 'has-winner' : ''}`}>{summary}</p>
            <div className="cards-options results">
              {resultOptions.map((option) => {
                const authorId = result?.authors?.[option.id]
                const winner = authorId ? resultWinners.has(authorId) : false
                return (
                  <div className={`cards-result ${winner ? 'winner' : ''}`} key={option.id} data-option-id={option.id}>
                    <div className="cards-result-main">
                      <span className="cards-option-text">{option.text}</span>
                      <span className="cards-result-author">{t('cards.author', { name: nameOf(authorId) })}</span>
                    </div>
                    <span className="cards-result-count">{voteLabel(resultCounts[option.id] ?? 0)}</span>
                    {winner ? (
                      <span className="cards-result-crown" aria-hidden="true">
                        <Icon name="crown" size={15} />
                      </span>
                    ) : null}
                  </div>
                )
              })}
            </div>
            <Scoreboard players={players} scores={scores} />
          </>
        ) : null}
      </div>

      {footer ? <div className="cards-footer">{footer}</div> : null}
    </div>
  )
}
