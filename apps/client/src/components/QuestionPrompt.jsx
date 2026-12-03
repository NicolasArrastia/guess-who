import { useI18n } from '../i18n/I18nProvider.jsx'

export function QuestionPrompt({ prompt, me, nameOf, onDraw }) {
  const { t } = useI18n()

  if (!prompt) {
    return (
      <div className="question-prompt empty">
        <p className="prompt-text">{t('questions.empty')}</p>
        <button className="btn btn-primary center-btn" type="button" onClick={onDraw}>
          {t('questions.draw')}
        </button>
        <p className="prompt-voice">{t('questions.voice')}</p>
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
    <div className={`question-prompt ${prompt.assignment}`}>
      <div className="prompt-meta">
        <span className="prompt-type">{t(prompt.type === 'comment' ? 'questions.comment' : 'questions.question')}</span>
        {prompt.drawerId !== me.id ? (
          <span className="prompt-drawer">{t('questions.drawer', { name: nameOf(prompt.drawerId) })}</span>
        ) : null}
      </div>
      <p className="prompt-text">{prompt.text}</p>
      <p className="prompt-assignment">{assignment}</p>
      <button className="btn btn-primary center-btn" type="button" onClick={onDraw}>
        {t('questions.redraw')}
      </button>
      <p className="prompt-voice">{t('questions.voice')}</p>
    </div>
  )
}
