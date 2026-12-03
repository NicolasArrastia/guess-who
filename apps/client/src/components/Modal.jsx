import { useEffect, useId, useRef } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { Icon } from './Icon.jsx'

export function Modal({ title, hint, children, onClose, className = '', wide = false, showClose = true }) {
  const { t } = useI18n()
  const titleId = useId()
  const panelRef = useRef(null)

  useEffect(() => {
    const previous = document.activeElement
    const panel = panelRef.current
    if (panel && !panel.contains(document.activeElement)) panel.focus()
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])

  return (
    <div
      className="overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <section
        ref={panelRef}
        className={`sheet ${wide ? 'sheet-wide' : ''} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
      >
        {showClose && onClose ? (
          <button className="sheet-close" type="button" onClick={onClose} aria-label={t('common.close')}>
            <Icon name="x" size={16} />
          </button>
        ) : null}
        {title ? (
          <h2 id={titleId} className="sheet-title">
            {title}
          </h2>
        ) : null}
        {hint ? <p className="sheet-hint">{hint}</p> : null}
        {children}
      </section>
    </div>
  )
}
