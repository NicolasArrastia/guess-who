import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'
import { Modal } from './Modal.jsx'

export function ZoomModal({ card, caption, onClose }) {
  const { t } = useI18n()

  return (
    <Modal onClose={onClose} className="zoom-sheet" showClose={false}>
      <figure className="zoom-card">
        {card.image ? <img src={card.image} alt="" /> : null}
        {card.text ? <p className="zoom-text">{card.text}</p> : null}
        <figcaption className="zoom-caption">{caption}</figcaption>
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          <Icon name="x" size={14} />
          {t('zoom.close')}
        </button>
      </figure>
    </Modal>
  )
}
