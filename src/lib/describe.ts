import {
  BORDER_STYLES,
  CAKE_COLORS,
  CANDLES,
  CHOCOLATE_COLORS,
  COATINGS,
  CREAM_COLORS,
  DECORATIONS,
  DECORATION_COLORS,
  EXTRAS,
  FINISHES,
  FLAVORS,
  FROSTING_STYLES,
  INSCRIPTION_FONTS,
  PIPING_COLORS,
  SHAPES,
  SIZES,
  TIERS,
  type Swatch,
} from '../data/options'
import { allergens, en, type T } from '../i18n'
import type { CakeDesign } from '../types'
import { candleDigits, servingsFor } from './pricing'

const pick = <O extends { id: unknown; label: string }>(list: O[], id: unknown) => list.find((o) => o.id === id)?.label ?? String(id)
export const colorName = (list: Swatch[], hex: string, t: T = en) => {
  const s = list.find((s) => s.hex.toLowerCase() === hex.toLowerCase() || s.id === hex)
  return s ? t(s.label) : t('Custom {hex}', { hex: hex.toUpperCase() })
}

/** Which step each summary row is changed in. */
export type SummaryKey =
  | 'structure' | 'serves' | 'filling' | 'allergens' | 'colours' | 'frosting' | 'piping' | 'coating'
  | 'decorations' | 'inscription' | 'candles' | 'extras' | 'card'

export interface SummaryRow {
  key: SummaryKey
  label: string
  value: string
}

/** Human-readable description of every choice in a design. */
export function describeDesign(d: CakeDesign, t: T = en): SummaryRow[] {
  const label = <O extends { id: unknown; label: string }>(list: O[], id: unknown) => t(pick(list, id))
  const size = SIZES.find((s) => s.id === d.size)!
  const tierNames = (d.tiers === 1 ? ['Cake'] : d.tiers === 2 ? ['Bottom', 'Top'] : ['Bottom', 'Middle', 'Top']).map((n) => t(n))
  const colors = d.tierColors.slice(0, d.tiers)
  const sameColor = colors.every((c) => c.toLowerCase() === colors[0].toLowerCase())
  const rows: SummaryRow[] = [
    { key: 'structure', label: t('Structure'), value: `${label(SHAPES, d.shape)} · ${label(TIERS, d.tiers)} · ${t(size.label)} ${t('Ø {n} cm', { n: size.diameterCm })}` },
    { key: 'serves', label: t('Serves'), value: t('About {n} guests', { n: servingsFor(d) }) },
    { key: 'filling', label: t('Filling'), value: label(FLAVORS, d.flavor) },
    { key: 'allergens', label: t('Allergens'), value: allergens(t, FLAVORS.find((f) => f.id === d.flavor)?.allergens ?? '') },
    {
      key: 'colours',
      label: t('Colours'),
      value: sameColor ? colorName(CAKE_COLORS, colors[0], t) : colors.map((c, i) => `${tierNames[i]}: ${colorName(CAKE_COLORS, c, t)}`).join(', '),
    },
    { key: 'frosting', label: t('Frosting'), value: label(FROSTING_STYLES, d.frosting) },
    {
      key: 'piping',
      label: t('Piping'),
      value:
        d.borderTop === 'none' && d.borderBottom === 'none'
          ? t('None')
          : t('Top: {top}, base: {base} · {color}', {
              top: label(BORDER_STYLES, d.borderTop),
              base: label(BORDER_STYLES, d.borderBottom),
              color: colorName(PIPING_COLORS, d.pipingColor, t),
            }),
    },
  ]
  if (d.coating !== 'none') {
    const palette = d.coating === 'cream' ? CREAM_COLORS : CHOCOLATE_COLORS
    rows.push({ key: 'coating', label: t('Coating'), value: `${label(COATINGS, d.coating)} · ${colorName(palette, d.coatingColor, t)} · ${label(FINISHES, d.finish)}` })
  } else rows.push({ key: 'coating', label: t('Coating'), value: t('Icing only') })

  const decos = DECORATIONS.filter((o) => d.decorations.includes(o.id)).map((o) =>
    o.colorKey ? `${t(o.label)} (${colorName(DECORATION_COLORS[o.colorKey], d.decorationColors[o.colorKey], t).toLowerCase()})` : t(o.label),
  )
  if (decos.length) rows.push({ key: 'decorations', label: t('Decorations'), value: decos.join(', ') })

  const text = d.inscription.text.trim()
  rows.push({
    key: 'inscription',
    label: t('Inscription'),
    value: text
      ? t(d.inscription.placement === 'top' ? '{text} · {font}, on top' : '{text} · {font}, on the front', { text: `“${text}”`, font: label(INSCRIPTION_FONTS, d.inscription.font) })
      : t('None'),
  })
  const digits = candleDigits(d.candles.number)
  const candles =
    d.candles.type === 'none'
      ? t('None')
      : d.candles.type === 'number'
        ? digits
          ? t('Number “{n}”', { n: digits })
          : t('None')
        : `${d.candles.count} × ${label(CANDLES, d.candles.type).toLowerCase()}`
  rows.push({ key: 'candles', label: t('Candles'), value: candles })
  const extras = EXTRAS.filter((e) => d.extras.includes(e.id)).map((e) => t(e.label))
  if (extras.length) rows.push({ key: 'extras', label: t('Extras'), value: extras.join(', ') })
  if (d.extras.includes('card') && d.cardMessage.trim()) rows.push({ key: 'card', label: t('Card message'), value: `“${d.cardMessage.trim()}”` })
  return rows
}
