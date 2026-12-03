import { createServer } from 'node:http'
import { WebSocketServer } from 'ws'
import { DIST, PORT } from './config.js'
import { fail, handleGameMessage, leaveRoom, tickTurnClocks } from './game.js'
import { createStaticHandler } from './http.js'

const onListenError = (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is already in use.` : err.message)
  process.exit(1)
}

export function createGameServer() {
  const server = createServer(createStaticHandler(DIST))
  server.on('error', onListenError)

  const wss = new WebSocketServer({ server, path: '/ws' })
  wss.on('error', onListenError)

  /* Render's front proxy closes WebSockets after ~100s without traffic.
     A beat every 25s keeps the connection (and the room) alive. */
  setInterval(() => {
    const beat = JSON.stringify({ t: 'ping' })
    for (const client of wss.clients) if (client.readyState === 1) client.send(beat)
  }, 25_000)

  /* One ticker drives every room's turn clock: when the current player's time
     runs out the turn advances and the fresh state goes out. */
  setInterval(tickTurnClocks, 250)

  wss.on('connection', (ws) => {
    ws.on('message', (raw) => {
      let msg
      try {
        msg = JSON.parse(raw)
      } catch {
        return fail(ws, 'Invalid message.', 'invalid')
      }
      handleGameMessage(ws, msg)
    })

    ws.on('close', () => leaveRoom(ws))
  })

  server.listen(PORT, () => {
    console.log(`[server] ws://localhost:${PORT}/ws  (serving ${DIST})`)
  })

  return { server, wss }
}
