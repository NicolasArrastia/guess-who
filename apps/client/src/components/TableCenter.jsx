import { useI18n } from '../i18n/I18nProvider.jsx'
import { CardsGame } from './CardsGame.jsx'
import { QuestionPrompt } from './QuestionPrompt.jsx'
import { TurnClock } from './TurnClock.jsx'

export function TableCenter({
  mode,
  round,
  prompt,
  cardRound,
  scores,
  ownCard,
  players,
  me,
  settings,
  turn,
  nameOf,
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
  const clock = settings?.turnClock?.enabled ? (
    <TurnClock
      turn={turn}
      settings={settings}
      me={me}
      nameOf={nameOf}
      onStart={onClockStart}
      onPause={onClockPause}
      onNext={onClockNext}
    />
  ) : null

  if (mode === 'questions') {
    return (
      <div className="table-center question-center">
        <span className="center-mode">{t('mode.questions')}</span>
        <QuestionPrompt prompt={prompt} me={me} nameOf={nameOf} onDraw={onDrawPrompt} />
      </div>
    )
  }

  if (mode === 'cards') {
    return (
      <div className="table-center cards-center">
        <CardsGame
          cardRound={cardRound}
          me={me}
          players={players}
          scores={scores}
          ownCard={ownCard}
          allowSelfVote={settings?.cards?.allowSelfVote ?? false}
          nameOf={nameOf}
          onStart={onStartCards}
          onSubmit={onSubmitCardAnswer}
          onVote={onVoteCard}
          onAdvance={onAdvanceCards}
        />
      </div>
    )
  }

  if (mode === 'guess') {
    return (
      <div className="table-center">
        <p className="table-brand">
          <span>Guess</span>
          <span>Who</span>
        </p>
        {clock}
      </div>
    )
  }

  return (
    <div className="table-center">
      <span className="center-mode">{t(`mode.${mode}`)}</span>

      {!round ? (
        me?.admin ? (
          <button className="btn btn-primary center-btn" type="button" onClick={onStartRound}>
            {t('center.start')}
          </button>
        ) : (
          <p className="center-note">{t('center.waitHost')}</p>
        )
      ) : round.status === 'active' ? (
        <>
          <p className="center-note">{t('center.inProgress')}</p>
          {me?.admin ? (
            <button className="btn btn-ghost center-btn" type="button" onClick={onEndRound}>
              {t('center.end')}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <p className="center-note">{t('center.over')}</p>
          {me?.admin ? (
            <button className="btn btn-primary center-btn" type="button" onClick={onStartRound}>
              {t('center.start')}
            </button>
          ) : null}
        </>
      )}

      {clock}
    </div>
  )
}
