import { useEffect, useState } from 'react'
import { useI18n } from './i18n/I18nProvider.jsx'
import { useGame } from './game/useGame.js'
import { AvatarDefs } from './components/Avatar.jsx'
import { AvatarPicker } from './components/AvatarPicker.jsx'
import { Composer } from './components/Composer.jsx'
import { HelpSheet } from './components/HelpSheet.jsx'
import { ListEditor } from './components/ListEditor.jsx'
import { LoginScreen } from './components/LoginScreen.jsx'
import { ResultSheet } from './components/ResultSheet.jsx'
import { RoomScreen } from './components/RoomScreen.jsx'
import { Toast } from './components/Toast.jsx'
import { ZoomModal } from './components/ZoomModal.jsx'
import { blobFromTransfer, prepareImage } from './lib/image.js'
import { clearInviteParam, readInviteCode } from './lib/invite.js'

export default function App() {
  const { t, lang, setLang } = useI18n()
  const game = useGame()
  const {
    screen,
    me,
    players,
    cards,
    palette,
    mode,
    settings,
    lists,
    toast,
    result,
    error,
    status,
    rememberedName,
    lastCode,
    notify,
    hideToast,
    dismissResult,
    sendCard,
    changeAvatar,
  } = game

  const [composer, setComposer] = useState(null)
  const [zoomCard, setZoomCard] = useState(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [editorKind, setEditorKind] = useState(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [inviteCode, setInviteCode] = useState(() => readInviteCode())

  const target = composer ? players.find((player) => player.id === composer.playerId) : null
  const nameOf = (id) => players.find((player) => player.id === id)?.username ?? t('name.left')

  const zoomCaption = zoomCard
    ? zoomCard.toId === me?.id
      ? t('card.mine', { name: nameOf(zoomCard.fromId) })
      : t('card.theirs', { name: nameOf(zoomCard.toId), from: nameOf(zoomCard.fromId) })
    : ''

  useEffect(() => {
    if (mode !== 'guess' && composer) setComposer(null)
  }, [mode, composer])

  useEffect(() => {
    if (composer && !players.some((player) => player.id === composer.playerId)) setComposer(null)
  }, [players, composer])

  useEffect(() => {
    if (zoomCard && !cards.some((card) => card.id === zoomCard.id)) setZoomCard(null)
  }, [cards, zoomCard])

  useEffect(() => {
    if (screen !== 'room') {
      setComposer(null)
      setZoomCard(null)
      setPickerOpen(false)
      setEditorKind(null)
    }
  }, [screen])

  useEffect(() => {
    if (!me?.admin && !settings.lists?.publicAdd) setEditorKind(null)
  }, [me?.admin, settings.lists?.publicAdd])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setComposer(null)
      setZoomCard(null)
      setPickerOpen(false)
      setEditorKind(null)
      setHelpOpen(false)
      dismissResult()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [dismissResult])

  useEffect(() => {
    const prevent = (event) => {
      if (!event.target.closest?.('.table-stage, .drop, .overlay')) event.preventDefault()
    }
    for (const type of ['dragover', 'drop']) document.addEventListener(type, prevent)
    return () => {
      for (const type of ['dragover', 'drop']) document.removeEventListener(type, prevent)
    }
  }, [])

  const handleImageDrop = async (playerId, dataTransfer) => {
    try {
      const blob = await blobFromTransfer(dataTransfer)
      const image = await prepareImage(blob)
      hideToast()
      setComposer({ playerId, image })
    } catch (dropError) {
      notify({ key: dropError.message, tone: 'error' })
    }
  }

  const openComposer = (playerId) => {
    hideToast()
    setComposer({ playerId, image: '' })
  }

  const openPicker = () => {
    hideToast()
    setPickerOpen(true)
  }

  const openZoom = (card) => {
    hideToast()
    setZoomCard(card)
  }

  const openEditor = (kind) => {
    hideToast()
    setEditorKind(kind)
  }

  const openHelp = () => {
    hideToast()
    setHelpOpen(true)
  }

  const handleComposerSubmit = (playerId, payload) => {
    if (sendCard(playerId, payload)) setComposer(null)
  }

  const toggleLang = () => setLang(lang === 'en' ? 'es' : 'en')

  const clearInvite = () => {
    clearInviteParam()
    setInviteCode('')
  }

  return (
    <div className="app">
      <AvatarDefs />
      {screen === 'room' && me ? (
        <RoomScreen
          game={game}
          onOpenComposer={openComposer}
          onOpenPicker={openPicker}
          onCardZoom={openZoom}
          onImageDrop={handleImageDrop}
          onOpenEditor={openEditor}
          onOpenHelp={openHelp}
        />
      ) : (
        <LoginScreen
          onCreate={game.createRoom}
          onJoin={game.joinRoom}
          onRejoin={game.rejoin}
          onHelp={openHelp}
          rememberedName={rememberedName}
          lastCode={lastCode}
          inviteCode={inviteCode}
          onClearInvite={clearInvite}
          error={error}
          status={status}
          lang={lang}
          onToggleLang={toggleLang}
          onClearError={game.clearError}
        />
      )}

      {composer && target && mode === 'guess' ? (
        <Composer
          key={target.id}
          target={target}
          initialImage={composer.image}
          onClose={() => setComposer(null)}
          onSubmit={handleComposerSubmit}
          notify={notify}
        />
      ) : null}

      {zoomCard ? <ZoomModal card={zoomCard} caption={zoomCaption} onClose={() => setZoomCard(null)} /> : null}

      {pickerOpen && me ? (
        <AvatarPicker
          palette={palette}
          me={me}
          onClose={() => setPickerOpen(false)}
          onChoose={changeAvatar}
        />
      ) : null}

      {editorKind && me && (me.admin || settings.lists?.publicAdd) ? (
        <ListEditor
          key={editorKind}
          kind={editorKind}
          items={lists[editorKind]?.items ?? []}
          loading={!lists[editorKind]?.loaded}
          isAdmin={Boolean(me.admin)}
          canAdd={Boolean(me.admin || settings.lists?.publicAdd)}
          onClose={() => setEditorKind(null)}
          onGetLists={game.getLists}
          onSaveLists={game.saveLists}
          onAddEntries={game.addListEntries}
          onImportList={game.importList}
          onClearList={game.clearList}
          onResetList={game.resetList}
          notify={notify}
        />
      ) : null}

      {helpOpen ? <HelpSheet onClose={() => setHelpOpen(false)} /> : null}

      {screen === 'room' && result ? (
        <ResultSheet result={result} players={players} onClose={dismissResult} />
      ) : null}

      <Toast key={toast?.id ?? 'none'} toast={toast} onClose={hideToast} />
    </div>
  )
}
