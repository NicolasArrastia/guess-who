import { useI18n } from '../i18n/I18nProvider.jsx'
import { TURN_SECONDS } from '../lib/clock.js'
import {
  CARD_TIE_OPTIONS,
  CARD_TIMER_OPTIONS,
  MODES,
  PROMPT_ASSIGNMENTS,
  PROMPT_CONTENTS,
} from '../lib/modes.js'
import { Icon } from './Icon.jsx'

export function GameConfigPanel({
  mode,
  isAdmin,
  settings,
  onSelectMode,
  onChangeSettings,
  onEditList,
  onClose,
}) {
  const { t } = useI18n()
  const turnClock = settings.turnClock ?? { enabled: false, seconds: 60 }
  const questions = settings.questions ?? { assignment: 'order', content: 'mixed' }
  const cards = settings.cards ?? { allowSelfVote: false, tieRule: 'both', timer: 0 }
  const lists = settings.lists ?? { publicAdd: false }
  const canEditLists = isAdmin || lists.publicAdd

  const updateClock = (patch) => onChangeSettings({ turnClock: { ...turnClock, ...patch } })
  const updateQuestions = (patch) => onChangeSettings({ questions: { ...questions, ...patch } })
  const updateCards = (patch) => onChangeSettings({ cards: { ...cards, ...patch } })
  const updateLists = (patch) => onChangeSettings({ lists: { ...lists, ...patch } })

  return (
    <aside className="config-panel" aria-label={t('config.title')}>
      <div className="config-head">
        <div>
          <h2>{t('config.title')}</h2>
          <p>{t('config.subtitle')}</p>
        </div>
        <button className="icon-btn config-close" type="button" onClick={onClose} aria-label={t('common.close')}>
          <Icon name="x" size={16} />
        </button>
      </div>

      {!isAdmin ? (
        <p className="config-note">
          <Icon name="info" size={14} />
          {t('settings.hint')}
        </p>
      ) : null}

      <section className="config-section">
        <p className="config-label">{t('config.games')}</p>
        <div className="game-list">
          {MODES.map((game) => {
            const active = game.id === mode
            return (
              <button
                key={game.id}
                className={`game-option ${active ? 'on' : ''}`}
                type="button"
                aria-pressed={active}
                disabled={!isAdmin}
                onClick={() => onSelectMode(game.id)}
              >
                <span className="game-icon">
                  <Icon name={game.icon} size={18} />
                </span>
                <span className="game-text">
                  <strong>{t(game.label)}</strong>
                  <small>{t(game.hint)}</small>
                </span>
                {active ? <Icon name="check" size={15} className="game-check" /> : null}
              </button>
            )
          })}
        </div>
      </section>

      <section className="config-section">
        <p className="config-label">{t('config.options')}</p>

        {mode === 'guess' ? <p className="config-copy">{t('config.guessNote')}</p> : null}

        {mode === 'impostor' ? (
          <>
            <p className="config-copy">{t('config.wordsNote')}</p>
            <button className="config-action" type="button" disabled={!canEditLists} onClick={() => onEditList('words')}>
              <Icon name="edit" size={15} />
              {t('config.editWords')}
            </button>
          </>
        ) : null}

        {mode === 'spy' ? (
          <>
            <p className="config-copy">{t('config.placesNote')}</p>
            <button className="config-action" type="button" disabled={!canEditLists} onClick={() => onEditList('places')}>
              <Icon name="edit" size={15} />
              {t('config.editPlaces')}
            </button>
          </>
        ) : null}

        {mode === 'questions' ? (
          <>
            <p className="config-copy">{t('config.questionsNote')}</p>

            <p className="config-sublabel">{t('config.assignment')}</p>
            <div className="config-options" role="radiogroup" aria-label={t('config.assignment')}>
              {PROMPT_ASSIGNMENTS.map((option) => {
                const active = questions.assignment === option.id
                return (
                  <button
                    key={option.id}
                    className={`config-option ${active ? 'on' : ''}`}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={!isAdmin}
                    onClick={() => updateQuestions({ assignment: option.id })}
                  >
                    <span className="config-radio" aria-hidden="true" />
                    <span>
                      <strong>{t(option.label)}</strong>
                      <small>{t(option.note)}</small>
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="config-sublabel">{t('config.content')}</p>
            <div className="segmented" role="radiogroup" aria-label={t('config.content')}>
              {PROMPT_CONTENTS.map((option) => {
                const active = questions.content === option.id
                return (
                  <button
                    key={option.id}
                    className={active ? 'on' : ''}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={!isAdmin}
                    onClick={() => updateQuestions({ content: option.id })}
                  >
                    {t(option.label)}
                  </button>
                )
              })}
            </div>

            <div className="config-actions">
              <button className="config-action" type="button" disabled={!canEditLists} onClick={() => onEditList('questions')}>
                <Icon name="edit" size={15} />
                {t('config.editQuestions')}
              </button>
              <button className="config-action" type="button" disabled={!canEditLists} onClick={() => onEditList('comments')}>
                <Icon name="edit" size={15} />
                {t('config.editComments')}
              </button>
            </div>
          </>
        ) : null}

        {mode === 'cards' ? (
          <>
            <p className="config-copy">{t('config.cardsNote')}</p>
            <p className="config-copy subtle">{t('config.cardsMinPlayers')}</p>

            <div className="config-row">
              <div className="config-row-text">
                <strong>{t('config.allowSelfVote')}</strong>
                <span>{t('config.allowSelfVoteNote')}</span>
              </div>
              <button
                className={`switch ${cards.allowSelfVote ? 'on' : ''}`}
                type="button"
                role="switch"
                aria-checked={cards.allowSelfVote}
                aria-label={t('config.allowSelfVote')}
                disabled={!isAdmin}
                onClick={() => updateCards({ allowSelfVote: !cards.allowSelfVote })}
              >
                <span className="knob" />
              </button>
            </div>

            <p className="config-sublabel">{t('config.tieRule')}</p>
            <div className="segmented two" role="radiogroup" aria-label={t('config.tieRule')}>
              {CARD_TIE_OPTIONS.map((option) => {
                const active = cards.tieRule === option.id
                return (
                  <button
                    key={option.id}
                    className={active ? 'on' : ''}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={!isAdmin}
                    onClick={() => updateCards({ tieRule: option.id })}
                  >
                    {t(option.label)}
                  </button>
                )
              })}
            </div>

            <div className="config-row">
              <div className="config-row-text">
                <strong>{t('config.timer')}</strong>
              </div>
              <select
                value={cards.timer}
                disabled={!isAdmin}
                aria-label={t('config.timer')}
                onChange={(event) => updateCards({ timer: Number(event.target.value) })}
              >
                {CARD_TIMER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {t(option.label)}
                  </option>
                ))}
              </select>
            </div>

            <div className="config-actions">
              <button className="config-action" type="button" disabled={!canEditLists} onClick={() => onEditList('prompts')}>
                <Icon name="edit" size={15} />
                {t('config.editPromptCards')}
              </button>
            </div>
          </>
        ) : null}

        {mode === 'guess' || mode === 'impostor' || mode === 'spy' ? (
          <>
            {mode === 'impostor' || mode === 'spy' ? <p className="config-copy subtle">{t('config.minPlayers')}</p> : null}

            <div className="config-row">
              <div className="config-row-text">
                <strong>{t('settings.turnClock')}</strong>
                <span>{t('settings.turnClockNote')}</span>
              </div>
              <button
                className={`switch ${turnClock.enabled ? 'on' : ''}`}
                type="button"
                role="switch"
                aria-checked={turnClock.enabled}
                aria-label={t('settings.turnClock')}
                disabled={!isAdmin}
                onClick={() => updateClock({ enabled: !turnClock.enabled })}
              >
                <span className="knob" />
              </button>
            </div>

            <div className="config-row">
              <div className="config-row-text">
                <strong>{t('settings.turnSeconds')}</strong>
              </div>
              <select
                value={turnClock.seconds}
                disabled={!isAdmin || !turnClock.enabled}
                aria-label={t('settings.turnSeconds')}
                onChange={(event) => updateClock({ seconds: Number(event.target.value) })}
              >
                {TURN_SECONDS.map((seconds) => (
                  <option key={seconds} value={seconds}>
                    {seconds}s
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : null}
      </section>

      <section className="config-section">
        <p className="config-label">{t('config.lists')}</p>
        <div className="config-row">
          <div className="config-row-text">
            <strong>{t('config.publicLists')}</strong>
            <span>{t('config.publicListsNote')}</span>
          </div>
          <button
            className={`switch ${lists.publicAdd ? 'on' : ''}`}
            type="button"
            role="switch"
            aria-checked={lists.publicAdd}
            aria-label={t('config.publicLists')}
            disabled={!isAdmin}
            onClick={() => updateLists({ publicAdd: !lists.publicAdd })}
          >
            <span className="knob" />
          </button>
        </div>
      </section>
    </aside>
  )
}
