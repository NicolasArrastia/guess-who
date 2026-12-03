import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider.jsx'
import { blobFromTransfer, fileAsImage, prepareImage } from '../lib/image.js'
import { Icon } from './Icon.jsx'
import { Modal } from './Modal.jsx'

export function Composer({ target, initialImage = '', onClose, onSubmit, notify }) {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [image, setImage] = useState(initialImage)
  const [busy, setBusy] = useState(false)
  const textRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (initialImage) setImage(initialImage)
  }, [initialImage])

  useEffect(() => {
    if (!initialImage) textRef.current?.focus()
  }, [initialImage])

  const acceptBlob = async (blob) => {
    if (!blob) return
    setBusy(true)
    try {
      setImage(await prepareImage(blob))
    } catch (error) {
      notify({ key: error.message, tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleDrop = async (event) => {
    event.preventDefault()
    try {
      await acceptBlob(await blobFromTransfer(event.dataTransfer))
    } catch (error) {
      notify({ key: error.message, tone: 'error' })
    }
  }

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    try {
      await acceptBlob(fileAsImage(file))
    } catch (error) {
      notify({ key: error.message, tone: 'error' })
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleanText = text.trim()
    if (!cleanText && !image) {
      notify({ key: 'card.needContent', tone: 'error' })
      return
    }
    onSubmit(target.id, { text: cleanText, image })
  }

  return (
    <Modal
      title={`${t('card.titlePrefix')} ${target.username}`}
      hint={t('card.hint')}
      onClose={onClose}
      className="composer-sheet"
    >
      <form onSubmit={handleSubmit}>
        <textarea
          ref={textRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={200}
          rows={3}
          placeholder={t('card.placeholder')}
        />

        <div
          className={`drop ${image ? 'has-image' : ''} ${busy ? 'is-busy' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            event.dataTransfer.dropEffect = 'copy'
          }}
          onDrop={handleDrop}
        >
          {image ? (
            <>
              <img src={image} alt="" />
              <button className="btn btn-ghost drop-remove" type="button" onClick={() => setImage('')}>
                <Icon name="x" size={13} />
                {t('card.removeImage')}
              </button>
            </>
          ) : (
            <div className="drop-empty">
              <Icon name="image" size={22} />
              <span>{t('card.drop')}</span>
              <button className="btn btn-ghost btn-sm" type="button" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={13} />
                {t('card.browse')}
              </button>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
        </div>

        <div className="sheet-actions">
          <button className="btn btn-ghost" type="button" onClick={onClose}>
            {t('card.cancel')}
          </button>
          <button className="btn btn-primary" type="submit" disabled={busy}>
            <Icon name="card" size={15} />
            {t('card.send')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
