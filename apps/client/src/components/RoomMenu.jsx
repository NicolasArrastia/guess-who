import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { MODES } from '../lib/modes.js'
import { Flag } from './Flag.jsx'
import { Icon } from './Icon.jsx'

export function RoomMenu({
  mode,
  isAdmin,
  lang,
  onToggleLang,
  onSelectMode,
  onEditList,
  onOpenSettings,
  onOpenHelp,
  onLeave,
}) {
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

  const canEditList = isAdmin && (mode === 'impostor' || mode === 'spy')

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
          <p className="menu-label">{t('menu.mode')}</p>

          {MODES.map((item) => {
            const active = item.id === mode
            return (
              <button
                key={item.id}
                className={`menu-item ${active ? 'on' : ''}`}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                disabled={!isAdmin}
                title={isAdmin ? undefined : t('menu.hostOnly')}
                onClick={() => choose(() => onSelectMode(item.id))}
              >
                <span className="menu-icon">
                  <Icon name={item.icon} size={17} />
                </span>
                <span className="menu-text">
                  <span>{t(item.label)}</span>
                  <small>{t(item.hint)}</small>
                </span>
                <Icon name="check" size={15} className="menu-check" />
              </button>
            )
          })}

          {isAdmin ? <div className="menu-sep" /> : null}

          {canEditList ? (
            <button className="menu-item host-entry" type="button" role="menuitem" onClick={() => choose(onEditList)}>
              <span className="menu-icon">
                <Icon name="edit" size={16} />
              </span>
              <span>{t(mode === 'impostor' ? 'menu.editWords' : 'menu.editPlaces')}</span>
            </button>
          ) : null}

          {isAdmin ? (
            <button className="menu-item host-entry" type="button" role="menuitem" onClick={() => choose(onOpenSettings)}>
              <span className="menu-icon">
                <Icon name="settings" size={16} />
              </span>
              <span>{t('menu.settings')}</span>
            </button>
          ) : null}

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
