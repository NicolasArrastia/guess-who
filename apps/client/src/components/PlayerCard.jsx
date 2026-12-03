import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'

function CardBody({ card }) {
  return (
    <div className="card-body">
      {card.image ? <img src={card.image} alt="" draggable="false" /> : null}
      {card.text ? <p className="card-text">{card.text}</p> : null}
    </div>
  )
}

export function PlayerCard({
  card,
  isMine,
  isUp,
  over,
  canRemove,
  caption,
  position,
  onZoom,
  onFlip,
  onRemove,
}) {
  const { t } = useI18n()

  const toggle = () => {
    if (isUp) onZoom?.()
    else onFlip?.()
  }

  const onKeyDown = (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    toggle()
  }

  return (
    <div
      className={`table-card ${isUp ? (isMine ? 'open' : 'shown') : 'closed'} ${over ? 'over' : ''}`}
      style={{ left: position.left, top: position.top }}
      data-player-id={card.toId}
      role="button"
      tabIndex={0}
      aria-label={caption}
      onClick={toggle}
      onKeyDown={onKeyDown}
    >
      {isUp ? (
        <>
          <CardBody card={card} />
          <span className="card-caption">{caption}</span>
          {isMine ? (
            <button
              className="card-btn"
              type="button"
              title={t('card.hideTitle')}
              onClick={(event) => {
                event.stopPropagation()
                onFlip?.()
              }}
            >
              <Icon name="eyeOff" size={12} />
              {t('card.hide')}
            </button>
          ) : null}
        </>
      ) : (
        <>
          <span className="back-glyph" aria-hidden="true">
            GW
          </span>
          <button
            className="card-btn"
            type="button"
            title={t('card.watchTitle')}
            onClick={(event) => {
              event.stopPropagation()
              onFlip?.()
            }}
          >
            <Icon name="eye" size={12} />
            {t('card.watch')}
          </button>
        </>
      )}

      {canRemove ? (
        <button
          className="card-x"
          type="button"
          title={t('card.removeTitle')}
          aria-label={t('card.removeTitle')}
          onClick={(event) => {
            event.stopPropagation()
            onRemove?.()
          }}
        >
          <Icon name="x" size={11} />
        </button>
      ) : null}
    </div>
  )
}
