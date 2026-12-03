# Deployment

Guess Who is an npm-workspaces monorepo with two workspaces:

- `apps/client` — React + Vite, built to `apps/client/dist`.
- `apps/server` — Node HTTP + WebSocket server, serving that build in the same process.

Rooms are in memory. There is no database, auth service, or persistent storage to configure.

Recommended production setup:

1. **Render** runs the Node + WebSocket server **and** serves the built client.
2. **Vercel** (optional) serves only the static client and connects to the Render server through `VITE_SERVER_URL`.

You can also use Render alone. In that case the client and server share one origin.

---

## Requirements

- Node.js **20.19+**, 22, or 24 (Vite 7 requirement). The included `render.yaml` uses Node 24.
- npm. `package-lock.json` is the committed lockfile, so use `npm ci`.

---

## Render — full stack (recommended)

The repository includes `render.yaml` as a Blueprint. Create a new Blueprint from the
repo, or configure a Web Service manually with these values:

| Setting | Value |
| --- | --- |
| Runtime | Node |
| Root directory | repository root |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/` |
| Node version | `24` (`NODE_VERSION=24`) |

`npm start` runs `apps/server/index.js`, which:

- serves `apps/client/dist` on `/`,
- accepts WebSockets on `/ws`,
- uses `PORT` from Render automatically.

Do **not** set `VITE_SERVER_URL` on Render. The client uses the same origin by default.

After the first deploy, open the Render URL. Rooms and invite links use that same origin.

### Render notes

- The server sends a WebSocket ping every 25 seconds to survive Render’s proxy timeout.
- Free instances sleep. The client retries with backoff and shows the offline toast.
- A restart clears every room because state is in memory.
- `npm ci --include=dev` is intentional: Vite is a dev dependency and the build needs it.

---

## Vercel — static client only

Vercel cannot host the WebSocket server. Use Render for the server and Vercel only for
the client.

Project settings:

| Setting | Value |
| --- | --- |
| Root Directory | repository root |
| Framework Preset | Vite |
| Install Command | `npm ci --include=dev` |
| Build Command | `npm run build` |
| Output Directory | `apps/client/dist` |
| Node version | 22.x or 24.x |

The committed `vercel.json` already sets install, build, and output. Do not set the
Vercel root directory to `apps/client`: the build relies on the root workspace scripts.

### Required environment variable

Set this in **Vercel → Project → Settings → Environment Variables** for Production and
Preview:

```text
VITE_SERVER_URL=https://<your-render-service>.onrender.com
```

Use the Render service origin, without `/ws` and without a trailing slash. The client
turns it into `wss://.../ws` automatically.

This is a **build-time** variable. Changing it requires a new deployment.

When the client is on Vercel:

- Invite links point at the Vercel domain: `https://<project>.vercel.app/?room=CODE`.
- The game connection goes to `VITE_SERVER_URL`.
- No Vercel rewrites are needed for invite links because the code is a query parameter.

---

## Invite links

The room header has an **Invite link** button. It copies:

```text
https://<current-client-origin>/?room=CODE
```

Opening that URL shows the invite landing page with the code already filled in. The
guest enters a username and joins with one click.

- If you use Render only, the link uses the Render URL.
- If you use Vercel + Render, the link uses the Vercel URL while the game socket uses
  `VITE_SERVER_URL`.
- Any current `?room=` or `?code=` parameter is replaced when copying a new invite.
- “Create a new room instead” removes the invite parameter and returns to the normal login.

---

## Local commands

```bash
npm ci
npm run dev      # server :3001 + Vite :5173 (proxies /ws)
npm run build    # apps/client/dist
npm start        # production server on :3001 (PORT overrides)
```

`npm start` requires a build. Without it, `/` returns:

```text
Client not built. Run `npm run build`, or use `npm run dev`.
```

---

## Deployment checklist

- [ ] Render build command includes `--include=dev`.
- [ ] Render start command is `npm start`.
- [ ] Render health check is `/`.
- [ ] Vercel output directory is `apps/client/dist`.
- [ ] Vercel `VITE_SERVER_URL` points to the Render origin.
- [ ] `npm run build` succeeds locally.
- [ ] Open the deployed `/` and check that the login renders.
- [ ] Open two tabs, create a room in one, join with the invite link in the other.
- [ ] Confirm the browser shows no WebSocket errors.

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `Client not built` on `/` | Run `npm run build`; on Render, verify the build command runs in the repo root. |
| Vercel login works but join fails | `VITE_SERVER_URL` is missing, wrong, or was not set for the current environment. Redeploy after changing it. |
| WebSocket closes after a while | The server heartbeat should prevent this; check the Render service is awake and reachable over HTTPS/WSS. |
| Invite URL returns 404 | The server root handler must serve `index.html` while ignoring the query string. It is fixed in `apps/server/src/http.js`; make sure the current server is deployed. |
| Room disappears after a while | Render free instances sleep/restart; rooms are in memory by design. |
| Build fails on Vercel/Render with missing Vite | Use `npm ci --include=dev`; the build needs dev dependencies. |
