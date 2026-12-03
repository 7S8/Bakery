import type { CakeDesign } from '../types'

export const DEFAULT_DESIGN: CakeDesign = {
  shape: 'heart',
  size: 'medium',
  tiers: 1,
  flavor: 'vanilla-berries',
  tierColors: ['#F6C9D2', '#F6C9D2', '#F6C9D2'],
  frosting: 'smooth',
  pipingColor: '#FFFFFF',
  borderTop: 'shell',
  borderBottom: 'beads',
  coating: 'none',
  coatingColor: '#3B2018',
  finish: 'smooth',
  decorations: ['cherries'],
  decorationColors: {
    ribbon: '#E9A3B4',
    flowers: '#F4B9C6',
    pearls: '#F7F4EE',
    sprinkles: 'rainbow',
    butterflies: '#D4AF6A',
  },
  inscription: { text: '', color: '#B8325A', placement: 'top', font: 'script' },
  candles: { type: 'none', count: 5, number: '18' },
  extras: [],
  cardMessage: '',
}
