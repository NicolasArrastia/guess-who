import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'

export function QuestionPrompt({ prompt, me, nameOf, onDraw }) {
  const { t } = useI18n()

  if (!prompt) {
    return (
      <div className="question-card empty">
        <span className="tape" aria-hidden="true" />
        <p className="q-text">{t('questions.empty')}</p>
        <button className="btn btn-primary" type="button" onClick={onDraw}>
          <Icon name="message" size={14} />
          {t('questions.draw')}
        </button>
        <p className="q-voice">{t('questions.voice')}</p>
      </div>
    )
  }

  let assignment
  if (prompt.assignment === 'order') {
    assignment = t('questions.to', { name: nameOf(prompt.assigneeId) })
  } else if (prompt.assignment === 'target') {
    assignment = prompt.assigneeId
      ? t('questions.answers', { name: nameOf(prompt.assigneeId) })
      : prompt.drawerId === me.id
        ? t('questions.chooseTarget')
        : t('questions.waitingTarget', { name: nameOf(prompt.drawerId) })
  } else {
    assignment = t('questions.everyone')
  }

  return (
    <div className={`question-card ${prompt.assignment}`}>
      <span className="tape" aria-hidden="true" />
      <span className="q-tab">
        <Icon name={prompt.type === 'comment' ? 'message' : 'help'} size={11} />
        {t(prompt.type === 'comment' ? 'questions.comment' : 'questions.question')}
      </span>
      <p className="q-text">{prompt.text}</p>
      <span className="q-assign">
        <Icon name="users" size={14} />
        {assignment}
      </span>
      <button className="btn btn-primary" type="button" onClick={onDraw}>
        <Icon name="refresh" size={14} />
        {t('questions.redraw')}
      </button>
      <p className="q-voice">{t('questions.voice')}</p>
      {prompt.drawerId !== me.id ? (
        <span className="q-drawer">{t('questions.drawer', { name: nameOf(prompt.drawerId) })}</span>
      ) : null}
    </div>
  )
}
