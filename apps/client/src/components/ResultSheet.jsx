import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'
import { Modal } from './Modal.jsx'

export function ResultSheet({ result, players, onClose }) {
  const { t } = useI18n()
  const nameOf = (id) => players.find((player) => player.id === id)?.username ?? t('name.left')
  const kind = result.kind

  let title
  let body

  if (result.reason === 'ejected') {
    const name = nameOf(result.ejectedId)
    title = t('result.ejected', { name })
    body =
      result.winner === 'honest'
        ? t(`result.catch.${kind}`, { name })
        : t(`result.innocent.${kind}`, { name })
  } else if (result.reason === 'left') {
    title = t('result.roundOver')
    body = t(`result.left.${kind}`)
  } else {
    title = t('result.roundOver')
    body = t(`result.forfeit.${kind}`, { name: nameOf(result.impostorId) })
  }

  return (
    <Modal onClose={onClose} className="result-sheet">
      <span className={`result-emblem ${result.winner === 'honest' ? 'good' : 'bad'}`} aria-hidden="true">
        <Icon name={kind === 'spy' ? 'eye' : 'mask'} size={28} />
      </span>
      <h2 className="sheet-title">{title}</h2>
      <p className="result-body">{body}</p>
      <div className="sheet-actions center">
        <button className="btn btn-primary" type="button" onClick={onClose}>
          {t('result.close')}
        </button>
      </div>
    </Modal>
  )
}
