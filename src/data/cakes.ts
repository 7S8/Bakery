import type { CakeDesign, FlavorId } from '../types'
import { DEFAULT_DESIGN } from './defaults'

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
]
