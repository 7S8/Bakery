import { CURRENCY, LOCALE, PRICE_LOCALE } from '../data/options'

const formatter = new Intl.NumberFormat(PRICE_LOCALE, { style: 'currency', currency: CURRENCY, minimumFractionDigits: 2 })
const formatterWhole = new Intl.NumberFormat(PRICE_LOCALE, { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 })

/** Formats a price; whole amounts are shown without decimals. */
export function formatPrice(amount: number, { signed = false } = {}): string {
  const rounded = Math.round(amount * 100) / 100
  const text = Number.isInteger(rounded) ? formatterWhole.format(Math.abs(rounded)) : formatter.format(Math.abs(rounded))
  if (rounded < 0) return `−${text}`
  return signed ? `+${text}` : text
}

export function formatDate(iso: string, locale = LOCALE): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
}
