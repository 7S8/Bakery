import { describe, expect, it } from 'vitest'
import { DEFAULT_DESIGN } from '../data/defaults'
import { calculatePrice, candleUnits, servingsFor } from './pricing'
import type { CakeDesign } from '../types'

const plain: CakeDesign = {
  ...DEFAULT_DESIGN,
  shape: 'round',
  size: 'medium',
  tiers: 1,
  flavor: 'vanilla-berries',
  frosting: 'smooth',
  borderTop: 'none',
  borderBottom: 'none',
  coating: 'none',
  decorations: [],
  extras: [],
  inscription: { ...DEFAULT_DESIGN.inscription, text: '' },
  candles: { type: 'none', count: 5, number: '' },
}
const total = (d: Partial<CakeDesign>, f?: 'pickup' | 'delivery') => calculatePrice({ ...plain, ...d }, f).total

describe('calculatePrice', () => {
  it('prices a plain classic cake at the base price', () => {
    expect(total({})).toBe(68)
    expect(calculatePrice(plain).lines.map((l) => l.id)).toEqual(['base'])
  })

  it('adds shape and size', () => {
    expect(total({ shape: 'heart' })).toBe(80)
    expect(total({ size: 'small' })).toBe(48)
    expect(total({ size: 'large', shape: 'square' })).toBe(98)
  })

  it('scales additional tiers with size', () => {
    expect(total({ tiers: 2 })).toBe(68 + 42)
    expect(total({ tiers: 3 })).toBe(68 + 42 + 34)
    expect(total({ tiers: 3, size: 'large' })).toBe(92 + 52.5 + 42.5)
    expect(total({ tiers: 2, size: 'small' })).toBe(48 + 33.6)
  })

  it('charges per-tier items once per tier', () => {
    expect(total({ tiers: 3, frosting: 'ruffles' }) - total({ tiers: 3 })).toBe(42)
    expect(total({ tiers: 2, decorations: ['ribbon'] }) - total({ tiers: 2 })).toBe(8)
    expect(total({ tiers: 2, borderTop: 'lambeth', borderBottom: 'shell' }) - total({ tiers: 2 })).toBe(40)
    expect(total({ tiers: 2, flavor: 'pistachio-raspberry' }) - total({ tiers: 2 })).toBe(16)
    expect(total({ tiers: 3, flavor: 'nutella' }) - total({ tiers: 3 })).toBe(6)
  })

  it('only charges the finish when a coating is chosen', () => {
    expect(total({ finish: 'textured' })).toBe(68)
    expect(total({ coating: 'drip', finish: 'textured' })).toBe(68 + 10 + 4)
  })

  it('charges custom colours once per distinct colour on visible tiers', () => {
    expect(total({ tierColors: ['#123456', '#123456', '#abcdef'], tiers: 2 }) - total({ tiers: 2 })).toBe(5)
    expect(total({ tierColors: ['#123456', '#abcdef', '#F4EEE3'], tiers: 2 }) - total({ tiers: 2 })).toBe(10)
    expect(total({ tierColors: ['#f4eee3', '#F4EEE3', '#F4EEE3'] })).toBe(68)
  })

  it('prices decorations, inscription, candles and extras', () => {
    expect(total({ decorations: ['cherries', 'bow', 'topper'] })).toBe(68 + 9 + 6 + 15)
    expect(total({ inscription: { ...plain.inscription, text: '  ' } })).toBe(68)
    expect(total({ inscription: { ...plain.inscription, text: 'Hi' } })).toBe(74)
    expect(total({ candles: { type: 'classic', count: 8, number: '' } })).toBe(74)
    expect(total({ candles: { type: 'number', count: 1, number: '30' } })).toBe(77)
    expect(total({ extras: ['gift-box', 'card'] })).toBe(80)
  })

  it('adds delivery to the total but not the subtotal', () => {
    const p = calculatePrice(plain, 'delivery')
    expect(p.subtotal).toBe(68)
    expect(p.total).toBe(80)
    expect(total({}, 'pickup')).toBe(68)
  })

  it('total always equals the sum of the lines', () => {
    const d: CakeDesign = { ...DEFAULT_DESIGN, tiers: 3, size: 'large', coating: 'ganache', finish: 'textured', decorations: ['ribbon', 'pearls', 'flowers'], extras: ['shimmer'] }
    const p = calculatePrice(d, 'delivery')
    expect(p.total).toBeCloseTo(p.lines.reduce((s, l) => s + l.amount, 0), 6)
  })
})

describe('helpers', () => {
  it('computes servings', () => {
    expect(servingsFor({ size: 'medium', tiers: 1 })).toBe(14)
    expect(servingsFor({ size: 'medium', tiers: 3 })).toBe(27)
  })
  it('counts candle units', () => {
    expect(candleUnits({ ...plain, candles: { type: 'number', count: 3, number: 'a1b2' } })).toBe(2)
    expect(candleUnits({ ...plain, candles: { type: 'gold', count: 3, number: '' } })).toBe(3)
  })
})
