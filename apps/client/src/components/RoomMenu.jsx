import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { Flag } from './Flag.jsx'
import { Icon } from './Icon.jsx'

export function RoomMenu({ mode, lang, onToggleLang, onOpenConfig, onOpenHelp, onLeave }) {
  const { t, langName } = useI18n()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const choose = (action) => {
    setOpen(false)
    action?.()
  }

  return (
    <div className="menu-wrap" ref={wrapRef}>
      <button
        className="icon-btn menu-btn"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t('menu.title')}
        aria-label={t('menu.title')}
      >
        <Icon name="menu" size={19} />
      </button>

      {open ? (
        <div className="menu" role="menu">
          <button className="menu-item menu-config" type="button" role="menuitem" onClick={() => choose(onOpenConfig)}>
            <span className="menu-icon">
              <Icon name="settings" size={17} />
            </span>
            <span className="menu-text">
              <span>{t('menu.configureMode')}</span>
              <small>{t(`mode.${mode}`)}</small>
            </span>
            <Icon name="chevronRight" size={15} className="menu-hint" />
          </button>

          <div className="menu-sep" />

          <button className="menu-item" type="button" role="menuitem" onClick={() => choose(onOpenHelp)}>
            <span className="menu-icon">
              <Icon name="help" size={16} />
            </span>
            <span>{t('menu.help')}</span>
          </button>

          <button className="menu-item" type="button" role="menuitem" onClick={() => choose(onToggleLang)}>
            <Flag lang={lang} className="menu-flag" />
            <span>{langName}</span>
            <span className="menu-hint">⇄</span>
          </button>

          <div className="menu-sep" />

          <button className="menu-item danger" type="button" role="menuitem" onClick={() => choose(onLeave)}>
            <span className="menu-icon">
              <Icon name="exit" size={16} />
            </span>
            <span>{t('menu.leave')}</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
