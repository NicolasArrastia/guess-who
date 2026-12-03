export function readStore(key) {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

export function writeStore(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* private mode or a full quota: the game still works without persistence */
  }
}

export function forgetStore(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}
