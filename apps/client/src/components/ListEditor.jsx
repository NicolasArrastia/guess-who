import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { IMPORT_MAX_CHARS } from '../lib/image.js'
import { Icon } from './Icon.jsx'
import { Modal } from './Modal.jsx'

const TITLES = {
  words: 'editor.wordsTitle',
  places: 'editor.placesTitle',
  questions: 'editor.questionsTitle',
  comments: 'editor.commentsTitle',
  prompts: 'editor.promptsTitle',
}

const HINTS = {
  questions: 'editor.questionsHint',
  comments: 'editor.commentsHint',
  prompts: 'editor.promptsHint',
}

export function ListEditor({
  kind,
  items,
  loading,
  isAdmin,
  canAdd,
  onClose,
  onGetLists,
  onSaveLists,
  onAddEntries,
  onImportList,
  onClearList,
  onResetList,
  notify,
}) {
  const { t } = useI18n()
  const [entry, setEntry] = useState('')
  const [pending, setPending] = useState(null)
  const fileRef = useRef(null)
  const inputRef = useRef(null)
  const isPrompt = kind === 'questions' || kind === 'comments' || kind === 'prompts'
  const isBlankCard = kind === 'prompts'

  useEffect(() => {
    onGetLists(kind)
  }, [kind, onGetLists])

  const add = (event) => {
    event.preventDefault()
    const value = entry.trim()
    if (!value) {
      notify({ key: isPrompt ? 'editor.needEntry' : 'editor.needWord', tone: 'error' })
      return
    }
    onAddEntries(kind, [value])
    setEntry('')
    inputRef.current?.focus()
  }

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > IMPORT_MAX_CHARS) {
      notify({ key: 'editor.importTooBig', tone: 'error' })
      return
    }
    onImportList(kind, await file.text())
  }

  const confirmPending = () => {
    if (pending === 'clear') onClearList(kind)
    else if (pending === 'reset') onResetList(kind)
    setPending(null)
  }

  const title = t(TITLES[kind] ?? 'editor.wordsTitle')
  const hint = t(HINTS[kind] ?? 'editor.hint')

  return (
    <Modal title={title} hint={hint} onClose={onClose} wide className="editor-sheet">
      <div className="editor-meta">
        <span className="pill">{t('editor.count', { n: items.length })}</span>
      </div>

      {canAdd && !isAdmin ? (
        <p className="editor-public-note">
          <Icon name="info" size={14} />
          {t('editor.publicNote')}
        </p>
      ) : null}

      <div className="editor-list">
        {loading ? (
          <p className="editor-empty">{t('editor.loading')}</p>
        ) : items.length === 0 ? (
          <p className="editor-empty">{t('editor.empty')}</p>
        ) : (
          items.map((item, index) => (
            <div className="editor-row" key={`${item}-${index}`}>
              <span className="editor-pair" title={item}>
                {item}
              </span>
              {isAdmin ? (
                <button
                  className="icon-btn editor-x"
                  type="button"
                  title={t('editor.remove')}
                  aria-label={t('editor.remove')}
                  onClick={() => onSaveLists(kind, items.filter((_, position) => position !== index))}
                >
                  <Icon name="trash" size={14} />
                </button>
              ) : null}
            </div>
          ))
        )}
      </div>

      {isAdmin ? (
        <div className="editor-tools">
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setPending('reset')}>
            <Icon name="refresh" size={14} />
            {t('editor.resetDefaults')}
          </button>
          <button className="btn btn-danger btn-sm" type="button" onClick={() => setPending('clear')}>
            <Icon name="trash" size={14} />
            {t('editor.clearAll')}
          </button>
        </div>
      ) : null}

      {pending ? (
        <div className="editor-confirm">
          <span>{t(pending === 'clear' ? 'editor.confirmClear' : 'editor.confirmReset')}</span>
          <div className="editor-confirm-actions">
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setPending(null)}>
              {t('card.cancel')}
            </button>
            <button className={`btn btn-sm ${pending === 'clear' ? 'btn-danger' : 'btn-primary'}`} type="button" onClick={confirmPending}>
              {t('editor.confirm')}
            </button>
          </div>
        </div>
      ) : null}

      <form className="editor-add" onSubmit={add}>
        <input
          ref={inputRef}
          value={entry}
          onChange={(event) => setEntry(event.target.value)}
          maxLength={isPrompt ? 200 : 40}
          autoComplete="off"
          placeholder={t(isBlankCard ? 'editor.phBlank' : isPrompt ? 'editor.phPrompt' : 'editor.ph')}
          disabled={loading || !canAdd}
        />
        <button className="btn btn-primary" type="submit" disabled={loading || !canAdd}>
          <Icon name="plus" size={15} />
          {t('editor.add')}
        </button>
      </form>
      <p className="editor-enter-hint">{t('editor.enterHint')}</p>

      <div className="editor-import">
        <button
          className="btn btn-ghost btn-sm"
          type="button"
          disabled={!canAdd}
          onClick={() => fileRef.current?.click()}
        >
          <Icon name="upload" size={14} />
          {t('editor.import')}
        </button>
        <span className="import-hint">{t('editor.importHint')}</span>
        <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={handleImport} />
      </div>

      <div className="sheet-actions">
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          {t('editor.done')}
        </button>
      </div>
    </Modal>
  )
}
