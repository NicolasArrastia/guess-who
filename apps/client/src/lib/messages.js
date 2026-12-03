export function errorText(t, has, error) {
  if (!error) return ''
  if (error.key) return t(error.key)
  if (error.code && has(`err.${error.code}`)) return t(`err.${error.code}`)
  return error.message ?? ''
}

export function toastText(t, has, toast) {
  if (!toast) return ''
  if (toast.key) {
    const vars = { ...(toast.vars ?? {}) }
    if (toast.mode) vars.name = t(`mode.${toast.mode}`)
    return t(toast.key, vars)
  }
  if (toast.code && has(`err.${toast.code}`)) return t(`err.${toast.code}`)
  return toast.message ?? ''
}
