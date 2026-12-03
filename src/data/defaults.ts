import type { CakeDesign } from '../types'

export const DEFAULT_DESIGN: CakeDesign = {
  shape: 'round',
  size: 'medium',
  tiers: 2,
  flavor: 'vanilla-berries',
  tierColors: ['#F4EEE3', '#F4EEE3', '#F4EEE3'],
  frosting: 'smooth',
  pipingColor: '#FFFFFF',
  borderTop: 'beads',
  borderBottom: 'beads',
  coating: 'none',
  coatingColor: '#3B2018',
  finish: 'smooth',
  decorations: ['flowers'],
  decorationColors: {
    ribbon: '#F2E9DB',
    flowers: '#E9C2BA',
    pearls: '#F7F4EE',
    sprinkles: 'blush-gold',
    butterflies: '#D4AF6A',
  },
  inscription: { text: '', color: '#3E2820', placement: 'top', font: 'script' },
  candles: { type: 'none', count: 5, number: '18' },
  extras: [],
  cardMessage: '',
}
