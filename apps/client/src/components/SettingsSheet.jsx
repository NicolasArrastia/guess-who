import { useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { TURN_SECONDS } from '../lib/clock.js'
import { Modal } from './Modal.jsx'

export function SettingsSheet({ settings, onClose, onSave }) {
  const { t } = useI18n()
  const [draft, setDraft] = useState(() => ({ ...settings.turnClock }))

  const save = () => {
    onSave({ turnClock: draft })
    onClose()
  }

  return (
    <Modal title={t('settings.title')} hint={t('settings.hint')} onClose={onClose} className="settings-sheet">
      <div className="setting-row">
        <div className="setting-text">
          <strong>{t('settings.turnClock')}</strong>
          <span>{t('settings.turnClockNote')}</span>
        </div>
        <button
          className={`switch ${draft.enabled ? 'on' : ''}`}
          type="button"
          role="switch"
          aria-checked={draft.enabled}
          aria-label={t('settings.turnClock')}
          onClick={() => setDraft((current) => ({ ...current, enabled: !current.enabled }))}
        >
          <span className="knob" />
        </button>
      </div>

      <div className="setting-row">
        <div className="setting-text">
          <strong>{t('settings.turnSeconds')}</strong>
        </div>
        <select
          value={draft.seconds}
          onChange={(event) => setDraft((current) => ({ ...current, seconds: Number(event.target.value) }))}
          disabled={!draft.enabled}
          aria-label={t('settings.turnSeconds')}
        >
          {TURN_SECONDS.map((seconds) => (
            <option key={seconds} value={seconds}>
              {seconds}s
            </option>
          ))}
        </select>
      </div>

      <div className="sheet-actions">
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          {t('card.cancel')}
        </button>
        <button className="btn btn-primary" type="button" onClick={save}>
          {t('editor.done')}
        </button>
      </div>
    </Modal>
  )
}
