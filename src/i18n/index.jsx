import { createContext, useContext, useMemo } from 'react'
import en from './en.json'
import id from './id.json'

const dicts = { en, id }
export const LANGS = [['en', 'English'], ['id', 'Indonesia']]

export function deviceLang() {
  const code = (navigator.language ?? 'en').slice(0, 2).toLowerCase()
  return code === 'id' || code === 'in' ? 'id' : 'en'
}

export function makeI18n(lang) {
  const dict = dicts[lang] ?? en
  const number = new Intl.NumberFormat(lang)
  const fmt = v => (typeof v === 'number' ? number.format(v) : v)
  return {
    lang,
    /** Interface text by key, falling back to English. */
    t: (key, vars) => (dict[key] ?? en[key] ?? key).replace(/\{(\w+)\}/g, (_, k) => fmt(vars?.[k]) ?? ''),
    /** Content text: a plain string or {en, id}. */
    tr: v => (typeof v === 'string' ? v : v?.[lang] ?? v?.en ?? ''),
  }
}

const Ctx = createContext(makeI18n('en'))
export const useI18n = () => useContext(Ctx)
export function I18nProvider({ lang, children }) {
  return <Ctx value={useMemo(() => makeI18n(lang), [lang])}>{children}</Ctx>
}
