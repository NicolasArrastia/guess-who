import { useCallback, useEffect, useRef, useState } from 'react'
import { forgetStore, readStore, writeStore } from '../lib/storage.js'

const DEFAULT_SETTINGS = {
  turnClock: { enabled: false, seconds: 60 },
  questions: { assignment: 'order', content: 'mixed' },
  cards: { allowSelfVote: false, tieRule: 'both', timer: 0 },
  lists: { publicAdd: false },
}
const EMPTY_PALETTE = { bodies: [], faces: [], colors: [] }

/* Same-origin by default: that is what the Render deployment (server + client together)
   and `npm run dev` use. When the client is hosted somewhere else — e.g. Vercel — set
   VITE_SERVER_URL to the game server and it connects there instead. */
const server = import.meta.env.VITE_SERVER_URL || location.origin
const WS_URL = (() => {
  const target = new URL('/ws', server)
  target.protocol = target.protocol === 'https:' ? 'wss:' : 'ws:'
  return target.href
})()

export function useGame() {
  const [status, setStatus] = useState('connecting')
  const [screen, setScreen] = useState('login')
  const [me, setMe] = useState(null)
  const [code, setCode] = useState('')
  const [players, setPlayers] = useState([])
  const [cards, setCards] = useState([])
  const [palette, setPalette] = useState(EMPTY_PALETTE)
  const [mode, setMode] = useState('guess')
  const [round, setRound] = useState(null)
  const [prompt, setPrompt] = useState(null)
  const [cardRound, setCardRound] = useState(null)
  const [scores, setScores] = useState({})
  const [ownCard, setOwnCard] = useState(null)
  const [myRole, setMyRole] = useState(null)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [turn, setTurn] = useState(null)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [flipped, setFlipped] = useState(() => new Set())
  const [lists, setLists] = useState({})
  const [toast, setToast] = useState(null)
  const [rememberedName, setRememberedName] = useState(() => readStore('gw.name'))
  const [lastCode, setLastCode] = useState(() => readStore('gw.code'))

  const wsRef = useRef(null)
  const sessionRef = useRef(null)
  const pendingRef = useRef(null)
  const leftByUserRef = useRef(false)
  const attemptsRef = useRef(0)
  const retryRef = useRef(null)
  const offlineToastRef = useRef(false)
  const disposedRef = useRef(false)
  const seenStateRef = useRef(false)
  const shownResultRef = useRef(null)
  const previousModeRef = useRef('guess')
  const meRef = useRef(null)
  const playersRef = useRef([])
  const roundRef = useRef(null)
  const myRoleRef = useRef(null)
  const lastCodeRef = useRef(lastCode)
  const toastSeqRef = useRef(0)
  const connectRef = useRef(null)

  useEffect(() => {
    meRef.current = me
  }, [me])
  useEffect(() => {
    playersRef.current = players
  }, [players])
  useEffect(() => {
    roundRef.current = round
  }, [round])
  useEffect(() => {
    myRoleRef.current = myRole
  }, [myRole])
  useEffect(() => {
    lastCodeRef.current = lastCode
  }, [lastCode])

  const showToast = useCallback((payload) => {
    toastSeqRef.current += 1
    setToast({ id: toastSeqRef.current, tone: 'info', duration: 3000, ...payload })
  }, [])

  const hideToast = useCallback(() => setToast(null), [])

  const showOfflineToast = useCallback(() => {
    if (offlineToastRef.current) return
    offlineToastRef.current = true
    showToast({ key: 'net.offline', duration: 0, tone: 'error' })
  }, [showToast])

  useEffect(() => {
    if (!toast || toast.duration === 0) return
    const timer = setTimeout(() => setToast(null), toast.duration ?? 3000)
    return () => clearTimeout(timer)
  }, [toast])

  /* If the handshake hangs (e.g. a sleeping host), warn without waiting for a close. */
  useEffect(() => {
    if (status !== 'connecting') return
    const timer = setTimeout(showOfflineToast, 4000)
    return () => clearTimeout(timer)
  }, [status, showOfflineToast])

  const resetRoom = useCallback(() => {
    setMe(null)
    setCode('')
    setPlayers([])
    setCards([])
    setPalette(EMPTY_PALETTE)
    setMode('guess')
    setRound(null)
    setPrompt(null)
    setCardRound(null)
    setScores({})
    setOwnCard(null)
    setMyRole(null)
    setSettings(DEFAULT_SETTINGS)
    setTurn(null)
    setResult(null)
    setFlipped(new Set())
    setLists({})
    seenStateRef.current = false
    shownResultRef.current = null
    previousModeRef.current = 'guess'
    meRef.current = null
    playersRef.current = []
    roundRef.current = null
    myRoleRef.current = null
  }, [])

  const handleMessage = useCallback(
    (socket, msg) => {
      if (msg?.t === 'ping') {
        socket.send(JSON.stringify({ t: 'pong' }))
        return
      }

      if (msg?.t === 'welcome') {
        meRef.current = msg.you
        setMe(msg.you)
        setPalette(msg.palette ?? EMPTY_PALETTE)
        setCode(msg.code)
        setScreen('room')
        setStatus('open')
        setError(null)
        setRememberedName(msg.you.username)
        setLastCode(msg.code)
        lastCodeRef.current = msg.code
        writeStore('gw.name', msg.you.username)
        writeStore('gw.code', msg.code)
        if (pendingRef.current) {
          sessionRef.current = pendingRef.current
          pendingRef.current = null
        }
        clearTimeout(retryRef.current)
        return
      }

      if (msg?.t === 'state') {
        const nextMode = msg.mode || 'guess'
        const nextRound = msg.round || null
        const previousMode = previousModeRef.current

        playersRef.current = msg.players
        setPlayers(msg.players)
        setCards(msg.cards)
        setMode(nextMode)
        roundRef.current = nextRound
        setRound(nextRound)
        setPrompt(msg.prompt || null)
        const nextCardRound = msg.cardRound || null
        setCardRound(nextCardRound)
        setScores(msg.scores ?? {})
        setOwnCard((previous) => {
          if (!nextCardRound || !previous || previous.roundId !== nextCardRound.id) return null
          if (nextCardRound.phase === 'writing' || nextCardRound.phase === 'results') return null
          return previous
        })
        if (msg.settings) setSettings(msg.settings)
        setTurn(msg.turn || null)
        if (!nextRound) {
          myRoleRef.current = null
          setMyRole(null)
        }

        const self = msg.players.find((player) => player.id === meRef.current?.id)
        if (self) {
          meRef.current = self
          setMe(self)
        }

        /* Forget flips for cards that were removed or replaced. */
        setFlipped((previous) => new Set([...previous].filter((id) => msg.cards.some((card) => card.id === id))))

        if (seenStateRef.current && previousMode !== nextMode) {
          showToast({ key: 'mode.changed', mode: nextMode })
        }
        seenStateRef.current = true
        previousModeRef.current = nextMode

        if (nextRound?.status === 'ended' && nextRound.id !== shownResultRef.current) {
          shownResultRef.current = nextRound.id
          setResult(nextRound)
        } else if (!nextRound || nextRound.status === 'active') {
          setResult(null)
        }
        return
      }

      if (msg?.t === 'role') {
        myRoleRef.current = msg
        setMyRole(msg)
        return
      }

      if (msg?.t === 'cardOwn') {
        setOwnCard(msg.optionId ? { roundId: msg.roundId, optionId: msg.optionId } : null)
        return
      }

      if (msg?.t === 'lists') {
        setLists((previous) => ({
          ...previous,
          [msg.kind]: { items: msg.items, loaded: true },
        }))
        if (Number.isInteger(msg.added)) {
          showToast({ key: msg.added ? 'editor.imported' : 'editor.importNone', vars: { n: msg.added } })
        }
        return
      }

      if (msg?.t === 'error') {
        if (meRef.current) {
          showToast({ code: msg.code, message: msg.message, tone: 'error', duration: 4200 })
          return
        }
        pendingRef.current = null
        sessionRef.current = null
        if (msg.code === 'roomNotFound') {
          lastCodeRef.current = ''
          setLastCode('')
          forgetStore('gw.code')
        }
        setError({ code: msg.code, message: msg.message })
      }
    },
    [showToast],
  )

  const reconnect = useCallback(
    (key) => {
      const delay = Math.min(8000, 1000 * 2 ** attemptsRef.current++)
      /* A couple of quick failures mean the server is down or still waking up. */
      if (attemptsRef.current > 2) showOfflineToast()
      setError({ key })
      setStatus('connecting')
      clearTimeout(retryRef.current)
      retryRef.current = setTimeout(() => {
        if (sessionRef.current) {
          connectRef.current?.(() => {
            const socket = wsRef.current
            if (socket) socket.send(JSON.stringify(sessionRef.current))
          })
        } else if (!leftByUserRef.current) {
          connectRef.current?.()
        }
      }, delay)
    },
    [showOfflineToast],
  )

  const connect = useCallback(
    (resume) => {
      if (disposedRef.current) return
      setStatus('connecting')

      let socket
      try {
        socket = new WebSocket(WS_URL)
      } catch {
        reconnect('net.offline')
        return
      }
      wsRef.current = socket

      socket.addEventListener('open', () => {
        if (wsRef.current !== socket) return
        attemptsRef.current = 0
        setStatus('open')
        if (offlineToastRef.current) {
          offlineToastRef.current = false
          hideToast()
        }
        if (!resume && !sessionRef.current) setError(null)
        resume?.()
      })

      socket.addEventListener('message', (event) => {
        let msg
        try {
          msg = JSON.parse(event.data)
        } catch {
          return
        }
        handleMessage(socket, msg)
      })

      socket.addEventListener('close', () => {
        if (wsRef.current !== socket) return
        wsRef.current = null
        resetRoom()
        setScreen('login')
        setStatus('closed')
        if (leftByUserRef.current) {
          /* Leaving closes the room socket. Open a fresh one so the login
             screen can create or join again without a page reload. */
          leftByUserRef.current = false
          attemptsRef.current = 0
          clearTimeout(retryRef.current)
          setError(null)
          connectRef.current?.()
          return
        }
        if (sessionRef.current) {
          reconnect('net.reconnect')
          return
        }
        reconnect('net.connect')
      })
    },
    [handleMessage, hideToast, reconnect, resetRoom],
  )
  connectRef.current = connect

  useEffect(() => {
    disposedRef.current = false
    connect()
    return () => {
      disposedRef.current = true
      clearTimeout(retryRef.current)
      const socket = wsRef.current
      wsRef.current = null
      socket?.close()
    }
  }, [connect])

  const send = useCallback((payload) => {
    const socket = wsRef.current
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError({ key: 'err.notConnected' })
      return false
    }
    socket.send(JSON.stringify(payload))
    return true
  }, [])

  const startSession = useCallback(
    (payload) => {
      if (!send(payload)) return false
      pendingRef.current = payload
      leftByUserRef.current = false
      setError(null)
      return true
    },
    [send],
  )

  const createRoom = useCallback(
    (username) => {
      const name = String(username ?? '').trim()
      if (!name) {
        setError({ key: 'err.username' })
        return false
      }
      return startSession({ t: 'create', username: name })
    },
    [startSession],
  )

  const joinRoom = useCallback(
    (username, roomCode) => {
      const name = String(username ?? '').trim()
      if (!name) {
        setError({ key: 'err.username' })
        return false
      }
      const cleanCode = String(roomCode ?? '').trim().toUpperCase()
      if (!cleanCode) {
        setError({ key: 'err.code' })
        return false
      }
      return startSession({ t: 'join', username: name, code: cleanCode })
    },
    [startSession],
  )

  const rejoin = useCallback(
    (username) => {
      if (!lastCodeRef.current) return false
      const name = String(username ?? '').trim() || rememberedName
      return joinRoom(name, lastCodeRef.current)
    },
    [joinRoom, rememberedName],
  )

  const leaveRoom = useCallback(() => {
    leftByUserRef.current = true
    sessionRef.current = null
    pendingRef.current = null
    clearTimeout(retryRef.current)
    const socket = wsRef.current
    if (socket) {
      socket.close()
    } else {
      resetRoom()
      setScreen('login')
      setStatus('closed')
    }
    setError(null)
  }, [resetRoom])

  const sendCard = useCallback(
    (toId, { text, image }) => {
      const target = playersRef.current.find((player) => player.id === toId)
      if (!send({ t: 'addCard', toId, text, image })) return false
      showToast({ key: 'card.given', vars: { name: target?.username ?? '' } })
      return true
    },
    [send, showToast],
  )

  const removeCard = useCallback(
    (id) => {
      send({ t: 'removeCard', id })
    },
    [send],
  )

  const clearCards = useCallback(() => {
    if (send({ t: 'clearCards' })) showToast({ key: 'card.cleared' })
  }, [send, showToast])

  const changeAvatar = useCallback(
    (body, face, color) => {
      send({ t: 'avatar', body, face, color })
    },
    [send],
  )

  const setGameMode = useCallback(
    (nextMode) => {
      if (nextMode === previousModeRef.current) return
      send({ t: 'setMode', mode: nextMode })
    },
    [send],
  )

  const startRound = useCallback(() => send({ t: 'startRound' }), [send])
  const endRound = useCallback(() => send({ t: 'endRound' }), [send])

  const vote = useCallback(
    (targetId) => {
      const activeRound = roundRef.current
      if (!activeRound || activeRound.status !== 'active') {
        showToast({ key: 'vote.none' })
        return
      }
      if (!myRoleRef.current) {
        showToast({ key: 'vote.spectator' })
        return
      }
      const mine = activeRound.votes?.[meRef.current?.id]
      const next = mine === targetId ? null : targetId
      if (!send({ t: 'vote', targetId: next })) return
      if (next) {
        const target = playersRef.current.find((player) => player.id === targetId)
        showToast({ key: 'vote.voted', vars: { name: target?.username ?? '' } })
      } else {
        showToast({ key: 'vote.cleared' })
      }
    },
    [send, showToast],
  )

  const drawPrompt = useCallback(() => send({ t: 'drawPrompt' }), [send])
  const assignPrompt = useCallback((targetId) => send({ t: 'assignPrompt', targetId }), [send])
  const startCardsRound = useCallback(() => send({ t: 'startCardsRound' }), [send])
  const submitCardAnswer = useCallback((text) => send({ t: 'submitCardAnswer', text }), [send])
  const castCardVote = useCallback((optionId) => send({ t: 'castCardVote', optionId }), [send])
  const advanceCards = useCallback(() => send({ t: 'advanceCards' }), [send])

  const getLists = useCallback(
    (kind) => {
      send({ t: 'getLists', kind })
    },
    [send],
  )

  const saveLists = useCallback(
    (kind, items) => {
      send({ t: 'setLists', kind, items })
    },
    [send],
  )

  const addListEntries = useCallback(
    (kind, entries) => {
      send({ t: 'addListEntries', kind, entries })
    },
    [send],
  )

  const clearList = useCallback(
    (kind) => {
      send({ t: 'clearList', kind })
    },
    [send],
  )

  const resetList = useCallback(
    (kind) => {
      send({ t: 'resetList', kind })
    },
    [send],
  )

  const importList = useCallback(
    (kind, text) => {
      send({ t: 'importList', kind, text })
    },
    [send],
  )

  const saveSettings = useCallback(
    (nextSettings) => {
      send({ t: 'setSettings', settings: nextSettings })
    },
    [send],
  )

  const startClock = useCallback(() => send({ t: 'startTurnClock' }), [send])
  const pauseClock = useCallback(() => send({ t: 'pauseTurnClock' }), [send])
  const nextTurn = useCallback(() => send({ t: 'nextTurn' }), [send])

  const toggleFlip = useCallback((cardId) => {
    setFlipped((previous) => {
      const next = new Set(previous)
      if (next.has(cardId)) next.delete(cardId)
      else next.add(cardId)
      return next
    })
  }, [])

  const dismissResult = useCallback(() => setResult(null), [])
  const clearError = useCallback(() => setError(null), [])

  return {
    status,
    screen,
    me,
    code,
    players,
    cards,
    palette,
    mode,
    round,
    prompt,
    cardRound,
    scores,
    ownCard,
    myRole,
    settings,
    turn,
    error,
    result,
    flipped,
    lists,
    toast,
    rememberedName,
    lastCode,
    createRoom,
    joinRoom,
    rejoin,
    leaveRoom,
    sendCard,
    removeCard,
    clearCards,
    changeAvatar,
    setGameMode,
    startRound,
    endRound,
    vote,
    drawPrompt,
    assignPrompt,
    startCardsRound,
    submitCardAnswer,
    castCardVote,
    advanceCards,
    getLists,
    saveLists,
    addListEntries,
    clearList,
    resetList,
    importList,
    saveSettings,
    startClock,
    pauseClock,
    nextTurn,
    toggleFlip,
    dismissResult,
    clearError,
    hideToast,
    notify: showToast,
  }
}
