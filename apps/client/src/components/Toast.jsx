import { useI18n } from '../i18n/I18nProvider.jsx'
import { toastText } from '../lib/messages.js'
import { Icon } from './Icon.jsx'

const TONE_ICON = { info: 'info', success: 'check', error: 'alert' }

export function Toast({ toast, onClose }) {
  const { t, has } = useI18n()
  if (!toast) return null
  const text = toastText(t, has, toast)
  if (!text) return null
  const tone = toast.tone ?? 'info'

  return (
    <div className={`toast toast-${tone}`} role="status" aria-live="polite">
      <span className="toast-icon">
        <Icon name={TONE_ICON[tone] ?? 'info'} size={16} />
      </span>
      <span className="toast-text">{text}</span>
      <button className="toast-close" type="button" onClick={onClose} aria-label={t('common.close')}>
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}
