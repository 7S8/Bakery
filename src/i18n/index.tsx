import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { RU } from './ru'

export type Lang = 'en' | 'ru'
export type Vars = Record<string, string | number>
/** Translates an English text; `{name}` placeholders are filled from `vars`. */
export type T = (text: string, vars?: Vars) => string

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : s)

/** English: the texts as written in the code. */
export const en: T = fill

export function translator(lang: Lang): T {
  if (lang === 'en') return en
  return (s, vars) => fill(RU[s] ?? s, vars)
}

/** "milk, eggs, gluten" with every word translated. */
export const allergens = (t: T, list: string) =>
  list
    .split(', ')
    .map((a) => t(a))
    .join(', ')

export const LOCALES: Record<Lang, string> = { en: 'en-US', ru: 'ru-RU' }
const KEY = 'amb-lang'

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'ru') return saved
  } catch {
    /* storage unavailable */
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('ru') ? 'ru' : 'en'
}

interface Ctx {
  lang: Lang
  setLang: (l: Lang) => void
  t: T
}
const LangContext = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: en })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const value = useMemo<Ctx>(() => ({ lang, t: translator(lang), setLang: setLangState }), [lang])
  useEffect(() => {
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* storage unavailable */
    }
    document.documentElement.lang = lang
    document.title = value.t('Amirhanova Bakery — Design your cake')
  }, [lang, value])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)
export const useT = () => useContext(LangContext).t
