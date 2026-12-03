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
    id: 'ivory-garden',
    name: 'Ivory Garden',
    tagline: 'Two tiers, sugar roses & pearls',
    design: make({
      shape: 'round',
      tiers: 2,
      flavor: 'vanilla-berries',
      tierColors: ['#F4EEE3', '#F4EEE3', '#F4EEE3'],
      pipingColor: '#FFFFFF',
      borderTop: 'beads',
      borderBottom: 'beads',
      decorations: ['flowers', 'pearls'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, flowers: '#F7F0E3', pearls: '#F7F4EE' },
    }),
  },
  {
    id: 'midnight-ganache',
    name: 'Midnight Ganache',
    tagline: 'Dark drip, berries & gold leaf',
    design: make({
      shape: 'round',
      tiers: 1,
      size: 'medium',
      flavor: 'black-forest',
      tierColors: ['#4E3226', '#4E3226', '#4E3226'],
      pipingColor: '#4A2F24',
      borderTop: 'none',
      borderBottom: 'none',
      coating: 'drip',
      coatingColor: '#3B2018',
      decorations: ['strawberries', 'gold-leaf'],
    }),
  },
  {
    id: 'vintage-heart',
    name: 'Vintage Heart',
    tagline: 'Lambeth piping & glazed cherries',
    design: make({
      shape: 'heart',
      tiers: 1,
      flavor: 'pistachio-raspberry',
      tierColors: ['#E9CEC6', '#E9CEC6', '#E9CEC6'],
      pipingColor: '#FFFFFF',
      borderTop: 'lambeth',
      borderBottom: 'shell',
      decorations: ['cherries', 'bow'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, ribbon: '#6E2331' },
      inscription: { text: 'Happy Birthday', color: '#6E2331', placement: 'top', font: 'script' },
    }),
  },
  {
    id: 'champagne-celebration',
    name: 'Champagne Celebration',
    tagline: 'Three tiers, gold & ivory',
    design: make({
      shape: 'round',
      tiers: 3,
      size: 'large',
      flavor: 'napoleon',
      tierColors: ['#E8D9C2', '#F4EEE3', '#E8D9C2'],
      frosting: 'palette',
      pipingColor: '#F6EFE2',
      borderTop: 'none',
      borderBottom: 'beads',
      decorations: ['gold-leaf', 'flowers', 'topper'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, flowers: '#F7F0E3' },
    }),
  },
]
