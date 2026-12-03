import {
  BORDER_STYLES,
  CAKE_COLORS,
  CANDLES,
  COATINGS,
  CUSTOM_COLOR_PRICE,
  DECORATIONS,
  DELIVERY_FEE,
  EXTRAS,
  EXTRA_TIER_PRICES,
  EXTRA_TIER_SERVINGS,
  FINISHES,
  FLAVORS,
  FROSTING_STYLES,
  INSCRIPTION_PRICE,
  SHAPES,
  SIZES,
} from '../data/options'
import type { CakeDesign, FulfillmentMethod, PriceBreakdown, PriceLine } from '../types'

const round2 = (n: number) => Math.round(n * 100) / 100
const find = <T extends { id: unknown }>(list: T[], id: unknown): T => {
  const item = list.find((o) => o.id === id)
  if (!item) throw new Error(`Unknown option: ${String(id)}`)
  return item
}
const tierWord = (n: number) => (n === 1 ? '1 tier' : `${n} tiers`)

export function isStandardColor(hex: string): boolean {
  return CAKE_COLORS.some((c) => c.hex.toLowerCase() === hex.toLowerCase())
}

export function servingsFor(design: Pick<CakeDesign, 'size' | 'tiers'>): number {
  const size = find(SIZES, design.size)
  let factor = 1
  for (let i = 1; i < design.tiers; i++) factor += EXTRA_TIER_SERVINGS[i - 1]
  return Math.round(size.servings * factor)
}

/** Number of digits rendered by number candles (max 3). */
export function candleDigits(number: string): string {
  return number.replace(/\D/g, '').slice(0, 3)
}

/** Number of candles actually placed on the cake. */
export function candleUnits(design: CakeDesign): number {
  const { type, count, number } = design.candles
  if (type === 'none') return 0
  if (type === 'number') return candleDigits(number).length
  return count
}

/**
 * Calculates the itemised price of a cake design.
 * Pure function: the same design always produces the same breakdown.
 */
export function calculatePrice(design: CakeDesign, fulfillment?: FulfillmentMethod): PriceBreakdown {
  const lines: PriceLine[] = []
  const add = (line: PriceLine) => {
    if (line.amount !== 0) lines.push({ ...line, amount: round2(line.amount) })
  }
  const tiers = design.tiers
  const size = find(SIZES, design.size)
  const shape = find(SHAPES, design.shape)
  const flavor = find(FLAVORS, design.flavor)

  // Base
  add({ id: 'base', group: 'base', label: `${size.label} cake`, detail: `Ø ${size.diameterCm} cm`, amount: size.price })
  add({ id: 'shape', group: 'base', label: `${shape.label} shape`, amount: shape.price })
  add({ id: 'flavor', group: 'base', label: flavor.label, detail: tierWord(tiers), amount: flavor.price * tiers })

  // Additional tiers
  for (let i = 1; i < tiers; i++) {
    add({
      id: `tier-${i + 1}`,
      group: 'tiers',
      label: i === 1 ? 'Second tier' : 'Third tier',
      amount: EXTRA_TIER_PRICES[i - 1] * size.tierFactor,
    })
  }

  // Colours & frosting
  const customColors = new Set(
    design.tierColors.slice(0, tiers).filter((c) => !isStandardColor(c)).map((c) => c.toLowerCase()),
  ).size
  add({
    id: 'custom-color',
    group: 'design',
    label: 'Custom colour matching',
    detail: customColors > 1 ? `${customColors} colours` : undefined,
    amount: customColors * CUSTOM_COLOR_PRICE,
  })
  const frosting = find(FROSTING_STYLES, design.frosting)
  add({ id: 'frosting', group: 'design', label: `${frosting.label} frosting`, detail: tierWord(tiers), amount: frosting.price * tiers })
  const top = find(BORDER_STYLES, design.borderTop)
  add({ id: 'border-top', group: 'design', label: `${top.label} top border`, detail: tierWord(tiers), amount: top.price * tiers })
  const bottom = find(BORDER_STYLES, design.borderBottom)
  add({ id: 'border-bottom', group: 'design', label: `${bottom.label} base border`, detail: tierWord(tiers), amount: bottom.price * tiers })

  // Coating
  if (design.coating !== 'none') {
    const coating = find(COATINGS, design.coating)
    add({ id: 'coating', group: 'coating', label: coating.label, detail: tierWord(tiers), amount: coating.price * tiers })
    const finish = find(FINISHES, design.finish)
    add({ id: 'finish', group: 'coating', label: `${finish.label} finish`, detail: tierWord(tiers), amount: finish.price * tiers })
  }

  // Decorations
  for (const deco of DECORATIONS) {
    if (!design.decorations.includes(deco.id)) continue
    add({
      id: `deco-${deco.id}`,
      group: 'decorations',
      label: deco.label,
      detail: deco.perTier ? `× ${tierWord(tiers)}` : undefined,
      amount: deco.perTier ? deco.price * tiers : deco.price,
    })
  }

  // Final touches
  const text = design.inscription.text.trim()
  if (text) add({ id: 'inscription', group: 'touches', label: 'Personal inscription', detail: `“${text}”`, amount: INSCRIPTION_PRICE })
  const units = candleUnits(design)
  if (units > 0) {
    const candle = find(CANDLES, design.candles.type)
    const detail = design.candles.type === 'number' ? `“${candleDigits(design.candles.number)}”` : `× ${units}`
    add({ id: 'candles', group: 'touches', label: `${candle.label} candles`, detail, amount: candle.price * units })
  }
  for (const extra of EXTRAS) {
    if (design.extras.includes(extra.id)) add({ id: `extra-${extra.id}`, group: 'touches', label: extra.label, amount: extra.price })
  }

  const subtotal = round2(lines.reduce((sum, l) => sum + l.amount, 0))

  if (fulfillment === 'delivery') add({ id: 'delivery', group: 'fulfillment', label: 'Delivery', amount: DELIVERY_FEE })

  const total = round2(lines.reduce((sum, l) => sum + l.amount, 0))
  return { lines, subtotal, total }
}

export const GROUP_LABELS: Record<PriceLine['group'], string> = {
  base: 'Base cake',
  tiers: 'Additional tiers',
  design: 'Colours & frosting',
  coating: 'Coating',
  decorations: 'Decorations',
  touches: 'Final touches',
  fulfillment: 'Delivery',
}
