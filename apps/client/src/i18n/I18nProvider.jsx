import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LANG_NAME, STRINGS } from './strings.js'
import { readStore, writeStore } from '../lib/storage.js'

const I18nContext = createContext(null)

function initialLang() {
  const saved = readStore('gw.lang')
  if (saved === 'en' || saved === 'es') return saved
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(initialLang)

  const setLang = useCallback((next) => {
    if (next !== 'en' && next !== 'es') return
    setLangState(next)
    writeStore('gw.lang', next)
  }, [])

  const has = useCallback((key) => key in STRINGS[lang] || key in STRINGS.en, [lang])

  const t = useCallback(
    (key, vars) => {
      let text = STRINGS[lang][key] ?? STRINGS.en[key] ?? key
      if (vars) {
        for (const [name, value] of Object.entries(vars)) text = text.split(`{${name}}`).join(String(value))
      }
      return text
    },
    [lang],
  )

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(
    () => ({ lang, setLang, t, has, langName: LANG_NAME[lang] }),
    [lang, setLang, t, has],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}
