import { useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { Modal } from './Modal.jsx'

export function AvatarPicker({ palette, me, onClose, onChoose }) {
  const { t } = useI18n()
  const [emoji, setEmoji] = useState(me.avatar.emoji)
  const [color, setColor] = useState(me.avatar.color)

  const apply = () => {
    onChoose(emoji, color)
    onClose()
  }

  return (
    <Modal title={t('avatar.title')} hint={t('avatar.hint')} onClose={onClose} className="avatar-sheet">
      <div className="avatar-preview">
        <span className="preview-avatar" style={{ background: color }}>
          {emoji}
        </span>
        <span className="preview-name">{me.username}</span>
      </div>

      <p className="picker-label">{t('avatar.emoji')}</p>
      <div className="picker-grid">
        {palette.avatars.map((item) => (
          <button
            key={item}
            className={`emoji-pick ${item === emoji ? 'on' : ''}`}
            type="button"
            aria-pressed={item === emoji}
            onClick={() => setEmoji(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="picker-label">{t('avatar.color')}</p>
      <div className="picker-grid colors">
        {palette.colors.map((item, index) => (
          <button
            key={item}
            className={`color-pick ${item === color ? 'on' : ''}`}
            type="button"
            style={{ background: item }}
            aria-pressed={item === color}
            aria-label={`${t('avatar.color')} ${index + 1}`}
            title={`${t('avatar.color')} ${index + 1}`}
            onClick={() => setColor(item)}
          />
        ))}
      </div>

      <div className="sheet-actions">
        <button className="btn btn-primary" type="button" onClick={apply}>
          {t('avatar.done')}
        </button>
      </div>
    </Modal>
  )
}
