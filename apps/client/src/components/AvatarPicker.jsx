import { useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { AVATAR_DEFAULTS, Avatar, toneClass } from './Avatar.jsx'
import { Icon } from './Icon.jsx'
import { Modal } from './Modal.jsx'

const TABS = [
  { id: 'body', icon: 'body' },
  { id: 'face', icon: 'face' },
  { id: 'color', icon: 'droplet' },
]

function pick(options, current) {
  const pool = options.filter((item) => item !== current)
  if (pool.length === 0) return current
  return pool[Math.floor(Math.random() * pool.length)]
}

export function AvatarPicker({ palette, me, onClose, onChoose }) {
  const { t } = useI18n()
  const bodyOptions = palette?.bodies?.length ? palette.bodies : AVATAR_DEFAULTS.bodies
  const faceOptions = palette?.faces?.length ? palette.faces : AVATAR_DEFAULTS.faces
  const colorOptions = palette?.colors?.length ? palette.colors : AVATAR_DEFAULTS.colors

  const [draft, setDraft] = useState(() => ({
    body: me.avatar?.body || bodyOptions[0],
    face: me.avatar?.face || faceOptions[0],
    color: me.avatar?.color || colorOptions[0],
  }))
  const [tab, setTab] = useState('body')

  const label = (kind, key) => t(`avatar.${kind}.${key}`)
  const optionsFor = (kind) => (kind === 'body' ? bodyOptions : kind === 'face' ? faceOptions : colorOptions)
  const update = (kind, value) => setDraft((current) => ({ ...current, [kind]: value }))

  const randomize = () => {
    setDraft((current) => ({
      body: pick(bodyOptions, current.body),
      face: pick(faceOptions, current.face),
      color: pick(colorOptions, current.color),
    }))
  }

  const apply = () => {
    onChoose(draft.body, draft.face, draft.color)
    onClose()
  }

  return (
    <Modal title={t('avatar.title')} hint={t('avatar.hint')} onClose={onClose} className="studio-sheet">
      <div className="studio-body">
        <aside className="studio-preview" aria-label={t('avatar.preview')}>
          <p className="preview-label">{t('avatar.preview')}</p>
          <div className="preview-stage">
            <span className={`preview-avatar ${toneClass(draft.color)}`}>
              <Avatar avatar={draft} />
              {me.admin ? (
                <span className="preview-crown" aria-hidden="true">
                  <Icon name="crown" size={15} />
                </span>
              ) : null}
            </span>
            <div className="preview-meta">
              <span className={`preview-name ${me.admin ? 'host' : ''}`}>{me.username}</span>
              <p className="preview-tags" aria-live="polite">
                <span>{label('body', draft.body)}</span>
                <span>{label('face', draft.face)}</span>
                <span>{label('color', draft.color)}</span>
              </p>
            </div>
          </div>
        </aside>

        <div className="studio-controls">
          <div className="studio-tabs" role="tablist" aria-label={t('avatar.parts')}>
            {TABS.map((item) => (
              <button
                key={item.id}
                className="studio-tab"
                type="button"
                role="tab"
                id={`avatar-tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`avatar-panel-${item.id}`}
                onClick={() => setTab(item.id)}
              >
                <Icon name={item.icon} size={16} />
                <span>{t(`avatar.${item.id}`)}</span>
              </button>
            ))}
          </div>

          {TABS.map((item) => (
            <div
              key={item.id}
              className="studio-panel"
              id={`avatar-panel-${item.id}`}
              role="tabpanel"
              aria-labelledby={`avatar-tab-${item.id}`}
              hidden={tab !== item.id}
            >
              <div className="studio-panel-head">
                <p className="picker-label">{t(`avatar.${item.id}`)}</p>
                <span className="studio-current">{label(item.id, draft[item.id])}</span>
              </div>

              {item.id === 'color' ? (
                <div className="color-grid" role="radiogroup" aria-label={t('avatar.color')}>
                  {optionsFor('color').map((key) => {
                    const selected = draft.color === key
                    return (
                      <button
                        key={key}
                        className={`color-tile ${selected ? 'on' : ''}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => update('color', key)}
                      >
                        <span className={`color-dot ${toneClass(key)}`} aria-hidden="true" />
                        <span className="color-label">{label('color', key)}</span>
                        <span className="opt-check" aria-hidden="true">
                          <Icon name="check" size={11} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="opt-grid" role="radiogroup" aria-label={t(`avatar.${item.id}`)}>
                  {optionsFor(item.id).map((key) => {
                    const selected = draft[item.id] === key
                    return (
                      <button
                        key={key}
                        className={`opt-tile ${selected ? 'on' : ''}`}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => update(item.id, key)}
                      >
                        <span className={`opt-avatar ${toneClass(draft.color)}`}>
                          <Avatar avatar={{ ...draft, [item.id]: key }} />
                        </span>
                        <span className="opt-label">{label(item.id, key)}</span>
                        <span className="opt-check" aria-hidden="true">
                          <Icon name="check" size={11} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <footer className="studio-foot">
        <button
          className="btn btn-ghost studio-random"
          type="button"
          onClick={randomize}
          title={t('avatar.random')}
          aria-label={t('avatar.random')}
        >
          <Icon name="shuffle" size={16} />
          <span>{t('avatar.random')}</span>
        </button>
        <div className="studio-foot-right">
          <button className="btn btn-ghost" type="button" onClick={onClose} title={t('avatar.cancel')}>
            <span>{t('avatar.cancel')}</span>
          </button>
          <button className="btn btn-primary" type="button" onClick={apply} title={t('avatar.save')}>
            <Icon name="check" size={15} />
            <span>{t('avatar.save')}</span>
          </button>
        </div>
      </footer>
    </Modal>
  )
}
