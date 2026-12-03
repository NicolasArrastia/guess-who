import { useI18n } from '../i18n/I18nProvider.jsx'
import { MODES } from '../lib/modes.js'
import { Icon } from './Icon.jsx'
import { Modal } from './Modal.jsx'

export function HelpSheet({ onClose }) {
  const { t } = useI18n()

  return (
    <Modal title={t('help.title')} hint={t('help.intro')} onClose={onClose} wide className="help-sheet">
      <div className="help-modes">
        {MODES.map((mode) => (
          <article className="help-mode" key={mode.id}>
            <span className="help-icon">
              <Icon name={mode.icon} size={21} />
            </span>
            <div>
              <h3>{t(`help.${mode.id}Title`)}</h3>
              <p>{t(`help.${mode.id}Body`)}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="help-tips">
        <h3>{t('help.tipsTitle')}</h3>
        <p>{t('help.tipsBody')}</p>
      </div>

      <div className="sheet-actions">
        <button className="btn btn-primary" type="button" onClick={onClose}>
          {t('help.close')}
        </button>
      </div>
    </Modal>
  )
}
