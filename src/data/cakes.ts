import type { CakeDesign, FlavorId } from '../types'
import { DEFAULT_DESIGN } from './defaults'
import { en, type T } from '../i18n'

/** A finished cake from the catalogue, ordered as it is shown in the photo. */
export interface ReadyCake {
  id: string
  name: string
  description: string
  /** Photo in public/cakes. */
  photo: string
  /** Price of the cake in roubles, before any filling surcharge. */
  price: number
  diameterCm: number
  /** Width × length for square and rectangular cakes, shown instead of the diameter. */
  sizeCm?: string
  servings: number
  /** Filling it comes with unless the customer picks another one. */
  flavor: FlavorId
  /** The cake described as a design, kept with the order. */
  design: CakeDesign
}

const design = (patch: Partial<CakeDesign>): CakeDesign => ({
  ...DEFAULT_DESIGN,
  shape: 'round',
  tiers: 1,
  size: 'medium',
  ...patch,
  inscription: { ...DEFAULT_DESIGN.inscription, ...patch.inscription },
})

export const READY_CAKES: ReadyCake[] = [
  {
    id: 'navy-pearl',
    name: 'Navy Pearl',
    description: 'Vanilla buttercream, navy piped swirls, sugar pearls and a hand-piped “Happy Birthday”.',
    photo: 'cakes/navy-pearl.webp',
    price: 6500,
    diameterCm: 20,
    servings: 14,
    flavor: 'vanilla-berries',
    design: design({
      pipingColor: '#1F2C55',
      borderTop: 'shell',
      borderBottom: 'shell',
      inscription: { text: 'Happy Birthday', color: '#1F2C55', placement: 'top', font: 'script' },
    }),
  },
  {
    id: 'pink-garden',
    name: 'Pink Garden',
    description: 'Vanilla buttercream with hand-piped flowers, pearls and a pink “Happy Birthday”.',
    photo: 'cakes/pink-garden.webp',
    price: 6900,
    diameterCm: 20,
    servings: 14,
    flavor: 'vanilla-berries',
    design: design({
      inscription: { text: 'Happy Birthday', color: '#B8325E', placement: 'top', font: 'script' },
    }),
  },
  {
    id: 'orchid-princess',
    name: 'Orchid Princess',
    description: 'Cream rosettes and combed sides, sugar orchids with gold centres and a pink inscription of your choice.',
    photo: 'cakes/orchid-princess.webp',
    price: 7900,
    diameterCm: 20,
    servings: 14,
    flavor: 'vanilla-berries',
    design: design({
      frosting: 'combed',
      pipingColor: '#FFF6E8',
      borderTop: 'rosettes',
      borderBottom: 'shell',
      decorations: ['flowers'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, flowers: '#C2307A' },
      inscription: { text: 'Нашей принцессе 1 годик', color: '#D0337A', placement: 'top', font: 'script' },
    }),
  },
  {
    id: 'blue-cloud',
    name: 'Blue Cloud',
    description: 'A tall petite cake in powder-blue buttercream, crowned with swirled cream rosettes.',
    photo: 'cakes/blue-cloud.webp',
    price: 4900,
    diameterCm: 15,
    servings: 8,
    flavor: 'vanilla-berries',
    design: design({
      size: 'small',
      tierColors: ['#A9C4DE', '#A9C4DE', '#A9C4DE'],
      pipingColor: '#A9C4DE',
      borderTop: 'rosettes',
      borderBottom: 'shell',
    }),
  },
  {
    id: 'little-hearts',
    name: 'Little Hearts',
    description: 'Heart-shaped cake in rustic white cream, scattered with tiny red hearts and an inscription of your choice.',
    photo: 'cakes/little-hearts.webp',
    price: 5900,
    diameterCm: 20,
    servings: 12,
    flavor: 'vanilla-berries',
    design: design({
      shape: 'heart',
      tierColors: ['#FCFBF8', '#FCFBF8', '#FCFBF8'],
      frosting: 'palette',
      inscription: { text: 'С возвращением!', color: '#8E1B2E', placement: 'top', font: 'script' },
    }),
  },
  {
    id: 'photo-roses',
    name: 'Photo Cake',
    description: 'Square cake with your photo printed on top, framed by red cream rosettes.',
    photo: 'cakes/photo-roses.webp',
    price: 7500,
    diameterCm: 20,
    sizeCm: '20 × 20',
    servings: 14,
    flavor: 'black-forest',
    design: design({
      shape: 'square',
      tierColors: ['#2A1A1A', '#2A1A1A', '#2A1A1A'],
      pipingColor: '#B3121F',
      borderTop: 'rosettes',
      borderBottom: 'shell',
    }),
  },
  {
    id: 'strawberry-field',
    name: 'Strawberry Field',
    description: 'Big rectangular cake under a layer of fresh strawberries, with whipped cream roses all round.',
    photo: 'cakes/strawberry-field.webp',
    price: 9500,
    diameterCm: 30,
    sizeCm: '30 × 20',
    servings: 24,
    flavor: 'vanilla-berries',
    design: design({
      shape: 'square',
      size: 'large',
      tierColors: ['#FCFBF8', '#FCFBF8', '#FCFBF8'],
      borderTop: 'rosettes',
      borderBottom: 'shell',
      decorations: ['strawberries'],
    }),
  },
  {
    id: 'butterflies-gold',
    name: 'Butterflies & Gold',
    description: 'Half ivory with pink butterflies and pearls, half navy with sugar banknotes, split by a seam of gold leaf.',
    photo: 'cakes/butterflies-gold.webp',
    price: 8900,
    diameterCm: 18,
    servings: 12,
    flavor: 'vanilla-berries',
    design: design({
      size: 'small',
      decorations: ['butterflies', 'pearls', 'gold-leaf'],
      decorationColors: { ...DEFAULT_DESIGN.decorationColors, butterflies: '#E9A2B4' },
    }),
  },
]

/** "Ø 20 cm" for round cakes, "30 × 20 cm" for square and rectangular ones. */
export function cakeSize(cake: Pick<ReadyCake, 'diameterCm' | 'sizeCm'>, t: T = en): string {
  return cake.sizeCm ? t('{d} cm', { d: cake.sizeCm }) : t('Ø {n} cm', { n: cake.diameterCm })
}
