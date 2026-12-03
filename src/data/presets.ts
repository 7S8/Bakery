import type { CakeDesign } from '../types'
import { DEFAULT_DESIGN } from './defaults'

export interface Preset {
  id: string
  name: string
  tagline: string
  design: CakeDesign
}

const make = (patch: Partial<CakeDesign>): CakeDesign => ({
  ...DEFAULT_DESIGN,
  ...patch,
  decorationColors: { ...DEFAULT_DESIGN.decorationColors, ...patch.decorationColors },
  inscription: { ...DEFAULT_DESIGN.inscription, ...patch.inscription },
  candles: { ...DEFAULT_DESIGN.candles, ...patch.candles },
})

/** Ready-made designs customers can start from. Rendered live — no photos. */
export const PRESETS: Preset[] = [
  {
    id: 'vintage-cherry',
    name: 'Vintage Cherry Heart',
    tagline: 'Lambeth piping & glazed cherries',
    design: make({
      shape: 'heart',
      tierColors: ['#F6C9D2', '#F6C9D2', '#F6C9D2'],
      pipingColor: '#FFFFFF',
      borderTop: 'lambeth',
      borderBottom: 'shell',
      decorations: ['cherries', 'bow'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, ribbon: '#B8325A' },
      inscription: { text: 'Happy Birthday', color: '#B8325A', placement: 'top', font: 'script' },
    }),
  },
  {
    id: 'chocolate-drip',
    name: 'Midnight Drip',
    tagline: 'Dark ganache, berries & gold',
    design: make({
      shape: 'round',
      tiers: 2,
      flavor: 'black-forest',
      tierColors: ['#F6E7CF', '#F6E7CF', '#F6E7CF'],
      pipingColor: '#FBF0DC',
      borderTop: 'rosettes',
      borderBottom: 'none',
      coating: 'drip',
      coatingColor: '#3B2018',
      decorations: ['strawberries', 'macarons', 'gold-leaf'],
      candles: { type: 'gold', count: 5, number: '30' },
    }),
  },
  {
    id: 'lavender-garden',
    name: 'Lavender Garden',
    tagline: 'Sugar roses & butterflies',
    design: make({
      shape: 'round',
      tiers: 3,
      flavor: 'tropical',
      tierColors: ['#D9CBEB', '#FFFDFB', '#D9CBEB'],
      frosting: 'palette',
      pipingColor: '#FFFFFF',
      borderTop: 'beads',
      borderBottom: 'beads',
      decorations: ['flowers', 'butterflies', 'pearls'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, flowers: '#FBF3E6', butterflies: '#FFFFFF', pearls: '#F7F4EE' },
    }),
  },
  {
    id: 'party-confetti',
    name: 'Confetti Party',
    tagline: 'Sprinkles, candles & a sparkler',
    design: make({
      shape: 'square',
      tiers: 1,
      size: 'large',
      tierColors: ['#C9DDF0', '#C9DDF0', '#C9DDF0'],
      pipingColor: '#FFFFFF',
      borderTop: 'ruffle',
      borderBottom: 'shell',
      decorations: ['sprinkles', 'ribbon'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, ribbon: '#FFFFFF', sprinkles: 'rainbow' },
      candles: { type: 'number', count: 5, number: '7' },
      extras: ['sparkler'],
    }),
  },
]
