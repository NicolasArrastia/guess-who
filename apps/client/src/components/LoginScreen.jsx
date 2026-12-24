import { useEffect, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { errorText } from '../lib/messages.js'
import { BrandMark } from './BrandMark.jsx'
import { Flag } from './Flag.jsx'
import { Icon } from './Icon.jsx'

const MODE_KEYS = ['guess', 'impostor', 'spy', 'questions', 'cards']

export function LoginScreen({
  onCreate,
  onJoin,
  onRejoin,
  onHelp,
  rememberedName,
  lastCode,
  inviteCode,
  onClearInvite,
  error,
  status,
  lang,
  onToggleLang,
  onClearError,
}) {
  const { t, has, langName } = useI18n()
  const [username, setUsername] = useState(rememberedName ?? '')
  const [code, setCode] = useState(lastCode ?? '')

  useEffect(() => {
    if (rememberedName) setUsername((current) => current || rememberedName)
  }, [rememberedName])

  useEffect(() => {
    if (inviteCode) setCode(inviteCode)
    else if (lastCode) setCode((current) => current || lastCode)
  }, [inviteCode, lastCode])

  const visibleError = errorText(t, has, error)
  const connected = status === 'open'

  const handleCreate = (event) => {
    event.preventDefault()
    onCreate(username)
  }

  const handleJoin = (event) => {
    event.preventDefault()
    onJoin(username, code)
  }

  const handleInviteJoin = (event) => {
    event.preventDefault()
    onJoin(username, inviteCode)
  }

  return (
    <section className="login-screen" aria-labelledby="login-title">
      <span className="deco deco-star" aria-hidden="true" />
      <span className="deco deco-burst" aria-hidden="true" />
      <span className="deco deco-ring" aria-hidden="true" />
      <span className="deco deco-dot" aria-hidden="true" />

      <div className="login-stage">
        <div className="login-poster">
          <BrandMark />
          <p className="poster-kicker">{t('login.kicker')}</p>
          <h1 id="login-title" className="poster-title">
            <span>Guess</span>
            <span className="poster-line-2">Who</span>
          </h1>
          <p className="poster-sub">{t('login.sub')}</p>
          <div className="poster-modes" aria-label={t('login.modesLabel')}>
            {MODE_KEYS.map((mode) => (
              <span className="poster-mode" key={mode}>
                <span className="dot" aria-hidden="true" />
                {t(`mode.${mode}`)}
              </span>
            ))}
          </div>
          <p className="poster-note">
            <span className="line" aria-hidden="true" />
            {t('login.footNote')}
          </p>
        </div>

        <div className="ticket">
          <div className="ticket-head">
            <div>
              <p className="ticket-kicker">{t('login.ticketKicker')}</p>
              <h2 className="ticket-title">{t('login.ticketTitle')}</h2>
            </div>
            <button
              className="lang-toggle"
              type="button"
              onClick={onToggleLang}
              title={t('lang.switch')}
              aria-label={t('lang.switch')}
            >
              <Flag lang={lang} />
              <span>{langName}</span>
            </button>
          </div>

          {inviteCode ? (
            <>
              <div className="invite-banner">
                <span className="invite-icon" aria-hidden="true">
                  <Icon name="link" size={18} />
                </span>
                <span className="invite-text">
                  <strong>{t('login.invited')}</strong>
                  <span>{t('login.invitedRoom', { code: inviteCode })}</span>
                </span>
              </div>

              <form className="login-form" onSubmit={handleInviteJoin}>
                <label className="field">
                  <span className="field-label">{t('login.username')}</span>
                  <input
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value)
                      onClearError?.()
                    }}
                    maxLength={20}
                    placeholder={t('login.username')}
                    autoComplete="nickname"
                    autoFocus
                  />
                </label>
                <button className="btn btn-primary btn-block" type="submit" disabled={!connected}>
                  <Icon name="users" size={17} />
                  {t('login.joinRoom', { code: inviteCode })}
                </button>
              </form>

              <button className="btn-link invite-clear" type="button" onClick={onClearInvite}>
                {t('login.createInstead')}
              </button>
            </>
          ) : (
            <>
              <form className="login-form" onSubmit={handleCreate}>
                <label className="field">
                  <span className="field-label">{t('login.username')}</span>
                  <input
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value)
                      onClearError?.()
                    }}
                    maxLength={20}
                    placeholder={t('login.username')}
                    autoComplete="nickname"
                    autoFocus
                  />
                </label>
                <button className="btn btn-primary btn-block" type="submit" disabled={!connected}>
                  <Icon name="plus" size={17} />
                  {t('login.create')}
                </button>
              </form>

              <div className="ticket-divider">
                <span>{t('login.or')}</span>
              </div>

              <form className="join-form" onSubmit={handleJoin}>
                <label className="field">
                  <span className="field-label">{t('login.code')}</span>
                  <input
                    className="code-input"
                    value={code}
                    onChange={(event) => {
                      setCode(event.target.value.toUpperCase())
                      onClearError?.()
                    }}
                    maxLength={4}
                    placeholder="CODE"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </label>
                <button className="btn" type="submit" disabled={!connected}>
                  {t('login.join')}
                  <Icon name="chevronRight" size={15} />
                </button>
              </form>

              {lastCode ? (
                <button
                  className="btn btn-ghost rejoin-btn"
                  type="button"
                  onClick={() => onRejoin(username)}
                  title={t('login.rejoinTitle')}
                  disabled={!connected}
                >
                  <Icon name="clock" size={14} />
                  {t('login.rejoin', { code: lastCode })}
                </button>
              ) : null}
            </>
          )}

          {visibleError ? (
            <p className="form-error" role="alert">
              <Icon name="alert" size={16} />
              <span>{visibleError}</span>
            </p>
          ) : null}

          <div className="ticket-foot">
            <button className="btn-link" type="button" onClick={onHelp}>
              <Icon name="help" size={15} />
              {t('login.help')}
            </button>
            <span className="ticket-foot-right">
              {status === 'connecting' ? <span className="connection-note">{t('net.connect')}</span> : null}
              <span className="secure">
                <Icon name="lock" size={12} />
                {t('login.private')}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
