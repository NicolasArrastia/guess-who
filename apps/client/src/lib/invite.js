const INVITE_PARAM = 'room'
const CODE_PATTERN = /^[A-Z0-9]{4}$/

export function readInviteCode() {
  try {
    const params = new URLSearchParams(location.search)
    const raw = (params.get(INVITE_PARAM) || params.get('code') || '').trim().toUpperCase()
    return CODE_PATTERN.test(raw) ? raw : ''
  } catch {
    return ''
  }
}

export function buildInviteUrl(code) {
  const url = new URL(location.href)
  url.hash = ''
  url.search = ''
  url.searchParams.set(INVITE_PARAM, String(code || '').toUpperCase())
  return url.toString()
}

export function clearInviteParam() {
  try {
    const url = new URL(location.href)
    url.searchParams.delete(INVITE_PARAM)
    url.searchParams.delete('code')
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  } catch {
    /* ignore */
  }
}
