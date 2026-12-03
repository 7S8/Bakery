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
import type { CakeDesign } from '../types'
import { candleDigits, servingsFor } from './pricing'

const label = <T extends { id: unknown; label: string }>(list: T[], id: unknown) => list.find((o) => o.id === id)?.label ?? String(id)
export const colorName = (list: Swatch[], hex: string) =>
  list.find((s) => s.hex.toLowerCase() === hex.toLowerCase() || s.id === hex)?.label ?? `Custom ${hex.toUpperCase()}`

export interface SummaryRow {
  label: string
  value: string
}

/** Human-readable description of every choice in a design. */
export function describeDesign(d: CakeDesign): SummaryRow[] {
  const size = SIZES.find((s) => s.id === d.size)!
  const tierNames = d.tiers === 1 ? ['Cake'] : d.tiers === 2 ? ['Bottom', 'Top'] : ['Bottom', 'Middle', 'Top']
  const colors = d.tierColors.slice(0, d.tiers)
  const sameColor = colors.every((c) => c.toLowerCase() === colors[0].toLowerCase())
  const rows: SummaryRow[] = [
    { label: 'Structure', value: `${label(SHAPES, d.shape)} · ${label(TIERS, d.tiers)} · ${size.label} Ø ${size.diameterCm} cm` },
    { label: 'Serves', value: `About ${servingsFor(d)} guests` },
    { label: 'Filling', value: label(FLAVORS, d.flavor) },
    { label: 'Allergens', value: FLAVORS.find((f) => f.id === d.flavor)?.allergens ?? '' },
    {
      label: 'Colours',
      value: sameColor ? colorName(CAKE_COLORS, colors[0]) : colors.map((c, i) => `${tierNames[i]}: ${colorName(CAKE_COLORS, c)}`).join(', '),
    },
    { label: 'Frosting', value: label(FROSTING_STYLES, d.frosting) },
    {
      label: 'Piping',
      value:
        d.borderTop === 'none' && d.borderBottom === 'none'
          ? 'None'
          : `Top: ${label(BORDER_STYLES, d.borderTop)}, base: ${label(BORDER_STYLES, d.borderBottom)} · ${colorName(PIPING_COLORS, d.pipingColor)}`,
    },
  ]
  if (d.coating !== 'none') {
    const palette = d.coating === 'cream' ? CREAM_COLORS : CHOCOLATE_COLORS
    rows.push({ label: 'Coating', value: `${label(COATINGS, d.coating)} · ${colorName(palette, d.coatingColor)} · ${label(FINISHES, d.finish)}` })
  } else rows.push({ label: 'Coating', value: 'Icing only' })

  const decos = DECORATIONS.filter((o) => d.decorations.includes(o.id)).map((o) =>
    o.colorKey ? `${o.label} (${colorName(DECORATION_COLORS[o.colorKey], d.decorationColors[o.colorKey]).toLowerCase()})` : o.label,
  )
  rows.push({ label: 'Decorations', value: decos.length ? decos.join(', ') : 'None' })

  const text = d.inscription.text.trim()
  rows.push({
    label: 'Inscription',
    value: text ? `“${text}” · ${label(INSCRIPTION_FONTS, d.inscription.font)}, ${d.inscription.placement === 'top' ? 'on top' : 'on the front'}` : 'None',
  })
  const candles =
    d.candles.type === 'none'
      ? 'None'
      : d.candles.type === 'number'
        ? candleDigits(d.candles.number)
          ? `Number “${candleDigits(d.candles.number)}”`
          : 'None'
        : `${d.candles.count} × ${label(CANDLES, d.candles.type).toLowerCase()}`
  rows.push({ label: 'Candles', value: candles })
  const extras = EXTRAS.filter((e) => d.extras.includes(e.id)).map((e) => e.label)
  if (extras.length) rows.push({ label: 'Extras', value: extras.join(', ') })
  if (d.extras.includes('card') && d.cardMessage.trim()) rows.push({ label: 'Card message', value: `“${d.cardMessage.trim()}”` })
  return rows
}
