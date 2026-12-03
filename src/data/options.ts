/**
 * The complete product catalogue for the configurator.
 *
 * Every price used by the app lives in this file so the bakery can adjust
 * the menu without touching any component or pricing logic.
 * All prices are in the currency configured in `CURRENCY`.
 */
import type {
  BorderStyleId,
  CandleType,
  CoatingTypeId,
  DecorationColorKey,
  DecorationId,
  ExtraId,
  FinishId,
  FlavorId,
  FrostingStyleId,
  InscriptionFont,
  InscriptionPlacement,
  ShapeId,
  SizeId,
  TierCount,
} from '../types'

export const CURRENCY = 'USD'
export const LOCALE = 'en-US'

export interface Option<T extends string | number> {
  id: T
  label: string
  description: string
  price: number
}

export interface Swatch {
  id: string
  label: string
  hex: string
}

/* ------------------------------------------------------------------ */
/* Step 1 — Structure                                                  */
/* ------------------------------------------------------------------ */

export const SHAPES: Option<ShapeId>[] = [
  { id: 'round', label: 'Round', description: 'Timeless and elegant', price: 0 },
  { id: 'square', label: 'Square', description: 'Clean, modern lines', price: 6 },
  { id: 'heart', label: 'Heart', description: 'Romantic vintage style', price: 12 },
]

export interface SizeOption extends Option<SizeId> {
  diameterCm: number
  servings: number
  /** Multiplier applied to the price of additional tiers. */
  tierFactor: number
}

export const SIZES: SizeOption[] = [
  { id: 'small', label: 'Petite', description: 'Intimate celebrations', price: 48, diameterCm: 15, servings: 8, tierFactor: 0.8 },
  { id: 'medium', label: 'Classic', description: 'Our most loved size', price: 68, diameterCm: 20, servings: 14, tierFactor: 1 },
  { id: 'large', label: 'Grand', description: 'For a crowd', price: 92, diameterCm: 25, servings: 22, tierFactor: 1.25 },
]

export const TIERS: Option<TierCount>[] = [
  { id: 1, label: 'One tier', description: 'Simple & chic', price: 0 },
  { id: 2, label: 'Two tiers', description: 'A statement cake', price: 42 },
  { id: 3, label: 'Three tiers', description: 'The showstopper', price: 76 },
]

/** Price of the 2nd and 3rd tier before the size factor is applied. */
export const EXTRA_TIER_PRICES = [42, 34]
/** Extra servings that the 2nd and 3rd tier add, relative to the base size. */
export const EXTRA_TIER_SERVINGS = [0.6, 0.35]

export interface FlavorOption extends Option<FlavorId> {
  /** Main allergens, shown to the customer before ordering. */
  allergens: string
}

/** Cake fillings. The price is a surcharge charged once per tier. */
export const FLAVORS: FlavorOption[] = [
  { id: 'vanilla-berries', label: 'Vanilla Berries', description: 'Vanilla sponge, mixed-berry jelly, white chocolate cheesecake, vanilla cream', price: 0, allergens: 'milk, eggs, gluten' },
  { id: 'black-forest', label: 'Black Forest', description: 'Chocolate sponge, cherry confit, milk chocolate cheesecake, chocolate cream', price: 0, allergens: 'milk, eggs, gluten, gelatine' },
  { id: 'honey', label: 'Honey Cake', description: 'Buckwheat-honey layers soaked in a light sour cream frosting', price: 0, allergens: 'milk, eggs, gluten' },
  { id: 'nutella', label: 'Nutella', description: 'Chocolate sponge, crunchy chocolate layer, rich Nutella cream', price: 2, allergens: 'milk, eggs, gluten, hazelnuts, soy' },
  { id: 'napoleon', label: 'Napoleon', description: 'Crisp puff pastry layered with vanilla custard cream', price: 3, allergens: 'milk, eggs, gluten' },
  { id: 'banana-caramel', label: 'Banana Caramel', description: 'Banana sponge, salted caramel with fresh banana, chocolate crunch, vanilla cream', price: 3, allergens: 'milk, eggs, gluten, gelatine' },
  { id: 'snickers', label: 'Snickers', description: 'Chocolate sponge, vanilla cheesecake, salted peanut caramel, caramel cream', price: 4, allergens: 'milk, eggs, gluten, peanuts, gelatine' },
  { id: 'tropical', label: 'Tropical', description: 'Coconut sponge, mango–passion fruit jelly with pineapple, coconut crunch and cream', price: 4, allergens: 'milk, eggs, gluten, coconut, gelatine' },
  { id: 'pistachio-raspberry', label: 'Pistachio Raspberry', description: 'Pistachio sponge, raspberry jelly, pistachio cheesecake, pistachio cream', price: 8, allergens: 'milk, eggs, gluten, pistachios' },
]

/** Sponge colour shown through a semi-naked finish. */
export const SPONGE_COLORS: Record<FlavorId, string> = {
  'vanilla-berries': '#F1D9A7',
  'black-forest': '#4E2C22',
  honey: '#D9A55A',
  nutella: '#6A4030',
  napoleon: '#E9C98C',
  'banana-caramel': '#E3C78A',
  snickers: '#5A3527',
  tropical: '#F3EAD3',
  'pistachio-raspberry': '#B9C98A',
}

/** Applies to every product, whatever the filling. */
export const ALLERGEN_NOTICE =
  'All cakes may contain traces of peanuts, soy, nuts, sesame, fish, eggs, milk and gluten due to shared kitchen equipment.'

/* ------------------------------------------------------------------ */
/* Step 2 — Colours                                                    */
/* ------------------------------------------------------------------ */

export const CAKE_COLORS: Swatch[] = [
  { id: 'ivory', label: 'Ivory', hex: '#F4EEE3' },
  { id: 'white', label: 'Pure white', hex: '#FCFBF8' },
  { id: 'champagne', label: 'Champagne', hex: '#E8D9C2' },
  { id: 'blush', label: 'Dusty blush', hex: '#E9CEC6' },
  { id: 'rose', label: 'Antique rose', hex: '#D4ABA3' },
  { id: 'sage', label: 'Sage', hex: '#C7D0BB' },
  { id: 'blue', label: 'Powder blue', hex: '#C5D2DB' },
  { id: 'lavender', label: 'Lavender grey', hex: '#D2CBD8' },
  { id: 'mocha', label: 'Mocha', hex: '#A88466' },
  { id: 'chocolate', label: 'Dark chocolate', hex: '#4E3226' },
]

/** Surcharge for a colour that is not one of the standard swatches. */
export const CUSTOM_COLOR_PRICE = 5

/* ------------------------------------------------------------------ */
/* Step 3 — Frosting & cream                                           */
/* ------------------------------------------------------------------ */

/** Frosting styles are priced per tier. */
export const FROSTING_STYLES: Option<FrostingStyleId>[] = [
  { id: 'smooth', label: 'Smooth', description: 'Sharp edges, satin finish', price: 0 },
  { id: 'combed', label: 'Combed', description: 'Fine textured lines', price: 4 },
  { id: 'palette', label: 'Palette knife', description: 'Soft rustic strokes', price: 6 },
  { id: 'ruffles', label: 'Buttercream ruffles', description: 'Layered piped petals', price: 14 },
  { id: 'semi-naked', label: 'Semi-naked', description: 'Sponge peeks through', price: 0 },
]

/** Piped borders are priced per tier and per edge. */
export const BORDER_STYLES: Option<BorderStyleId>[] = [
  { id: 'none', label: 'None', description: 'Let the cake speak', price: 0 },
  { id: 'shell', label: 'Shell', description: 'Classic piped shells', price: 5 },
  { id: 'beads', label: 'Cream beads', description: 'Delicate round dots', price: 4 },
  { id: 'ruffle', label: 'Frill', description: 'Soft ruffled edge', price: 7 },
  { id: 'rosettes', label: 'Rosettes', description: 'Swirled cream roses', price: 8 },
  { id: 'lambeth', label: 'Vintage Lambeth', description: 'Shells with garland swags', price: 15 },
]

export const PIPING_COLORS: Swatch[] = [
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'ivory', label: 'Ivory', hex: '#F6EFE2' },
  { id: 'champagne', label: 'Champagne', hex: '#E3D2B8' },
  { id: 'blush', label: 'Dusty blush', hex: '#E7C9C1' },
  { id: 'sage', label: 'Sage', hex: '#B9C6AE' },
  { id: 'mocha', label: 'Mocha', hex: '#9C7A5E' },
  { id: 'chocolate', label: 'Chocolate', hex: '#4A2F24' },
]

/* ------------------------------------------------------------------ */
/* Step 4 — Coating                                                    */
/* ------------------------------------------------------------------ */

/** Coatings are priced per tier. */
export const COATINGS: Option<CoatingTypeId>[] = [
  { id: 'none', label: 'Icing only', description: 'Keep your chosen colours', price: 0 },
  { id: 'drip', label: 'Chocolate drip', description: 'Glossy ganache drips', price: 10 },
  { id: 'ganache', label: 'Full ganache', description: 'Mirror chocolate coat', price: 16 },
  { id: 'cream', label: 'Whipped cream', description: 'Light cloud of cream', price: 8 },
]

export const CHOCOLATE_COLORS: Swatch[] = [
  { id: 'dark', label: 'Dark 70%', hex: '#3B2018' },
  { id: 'milk', label: 'Milk', hex: '#7A4A32' },
  { id: 'white', label: 'White', hex: '#F6EBD9' },
  { id: 'ruby', label: 'Ruby', hex: '#D9667F' },
  { id: 'caramel', label: 'Salted caramel', hex: '#C8843E' },
]

export const CREAM_COLORS: Swatch[] = [
  { id: 'vanilla', label: 'Vanilla', hex: '#FFF6E8' },
  { id: 'blush', label: 'Blush', hex: '#FADDE3' },
  { id: 'strawberry', label: 'Strawberry', hex: '#F4B6C2' },
  { id: 'mocha', label: 'Mocha', hex: '#D9B79C' },
]

/** Textured finish surcharge, per tier, only when a coating is selected. */
export const FINISHES: Option<FinishId>[] = [
  { id: 'smooth', label: 'Smooth', description: 'Glossy & polished', price: 0 },
  { id: 'textured', label: 'Textured', description: 'Velvet, hand-worked', price: 4 },
]

/* ------------------------------------------------------------------ */
/* Step 5 — Decorations                                                */
/* ------------------------------------------------------------------ */

export interface DecorationOption extends Option<DecorationId> {
  category: 'classic' | 'ornaments'
  /** If true the price is charged once per tier. */
  perTier?: boolean
  colorKey?: DecorationColorKey
}

export const DECORATIONS: DecorationOption[] = [
  { id: 'cherries', category: 'classic', label: 'Cherries', description: 'Glazed cherries on top', price: 9 },
  { id: 'cream-crown', category: 'classic', label: 'Cream crown', description: 'Piped swirls on the top edge', price: 8 },
  { id: 'ribbon', category: 'classic', label: 'Satin ribbon', description: 'Around every tier', price: 4, perTier: true, colorKey: 'ribbon' },
  { id: 'bow', category: 'classic', label: 'Bow', description: 'A sweet satin bow', price: 6, colorKey: 'ribbon' },
  { id: 'pearls', category: 'classic', label: 'Sugar pearls', description: 'Draped pearl strands', price: 6, perTier: true, colorKey: 'pearls' },
  { id: 'flowers', category: 'classic', label: 'Sugar roses', description: 'Hand-made flower cascade', price: 18, colorKey: 'flowers' },
  { id: 'sprinkles', category: 'classic', label: 'Sprinkles', description: 'Confetti on every surface', price: 5, colorKey: 'sprinkles' },
  { id: 'strawberries', category: 'ornaments', label: 'Strawberries', description: 'Fresh, hand-picked', price: 10 },
  { id: 'macarons', category: 'ornaments', label: 'Macarons', description: 'Three French macarons', price: 14 },
  { id: 'butterflies', category: 'ornaments', label: 'Butterflies', description: 'Wafer paper butterflies', price: 12, colorKey: 'butterflies' },
  { id: 'gold-leaf', category: 'ornaments', label: 'Gold leaf', description: 'Edible 24k flakes', price: 11 },
  { id: 'topper', category: 'ornaments', label: 'Heart topper', description: 'Golden acrylic topper', price: 15 },
]

export const DECORATION_COLORS: Record<DecorationColorKey, Swatch[]> = {
  ribbon: [
    { id: 'ivory', label: 'Ivory silk', hex: '#F2E9DB' },
    { id: 'champagne', label: 'Champagne', hex: '#D9C3A0' },
    { id: 'blush', label: 'Dusty blush', hex: '#DDB5AC' },
    { id: 'sage', label: 'Sage', hex: '#A9B79B' },
    { id: 'navy', label: 'Midnight', hex: '#2E3442' },
    { id: 'black', label: 'Black velvet', hex: '#1F1B19' },
    { id: 'burgundy', label: 'Burgundy', hex: '#6E2331' },
  ],
  flowers: [
    { id: 'ivory', label: 'Ivory', hex: '#F7F0E3' },
    { id: 'blush', label: 'Garden blush', hex: '#E9C2BA' },
    { id: 'burgundy', label: 'Burgundy', hex: '#7A2333' },
    { id: 'peach', label: 'Apricot', hex: '#EBC3A2' },
    { id: 'lavender', label: 'Dusty lilac', hex: '#C3B6CF' },
  ],
  pearls: [
    { id: 'white', label: 'Pearl white', hex: '#F7F4EE' },
    { id: 'gold', label: 'Gold', hex: '#D9B56C' },
    { id: 'champagne', label: 'Champagne', hex: '#E4D3B5' },
    { id: 'silver', label: 'Silver', hex: '#D6D8DD' },
  ],
  sprinkles: [
    { id: 'blush-gold', label: 'Gold & ivory', hex: '#D9B56C' },
    { id: 'pastel', label: 'Soft pastel', hex: '#D9CFE0' },
    { id: 'rainbow', label: 'Party colours', hex: '#E07A8E' },
  ],
  butterflies: [
    { id: 'gold', label: 'Gold', hex: '#D4AF6A' },
    { id: 'white', label: 'White', hex: '#FFFFFF' },
    { id: 'blush', label: 'Dusty blush', hex: '#DDB5AC' },
    { id: 'black', label: 'Black', hex: '#2A2522' },
  ],
}

export const SPRINKLE_PALETTES: Record<string, string[]> = {
  rainbow: ['#F28AA0', '#F7D36B', '#8ACB9E', '#7FB2E5', '#B99BE0', '#FFFFFF'],
  'blush-gold': ['#D9B56C', '#F3EBDD', '#C9A35A', '#FFFFFF'],
  pastel: ['#D9CFE0', '#E9CEC6', '#C7D3DC', '#CDD6C3', '#F1E6CC'],
}

/* ------------------------------------------------------------------ */
/* Step 6 — Final touches                                              */
/* ------------------------------------------------------------------ */

export const INSCRIPTION_PRICE = 6
export const INSCRIPTION_MAX_LENGTH = 28

export const INSCRIPTION_COLORS: Swatch[] = [
  { id: 'chocolate', label: 'Chocolate', hex: '#3E2820' },
  { id: 'gold', label: 'Gold', hex: '#B8954F' },
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'black', label: 'Black', hex: '#1F1B19' },
  { id: 'burgundy', label: 'Burgundy', hex: '#7A2333' },
  { id: 'rose', label: 'Antique rose', hex: '#B77F78' },
]

export const INSCRIPTION_FONTS: { id: InscriptionFont; label: string; family: string }[] = [
  { id: 'script', label: 'Script', family: '"Great Vibes", cursive' },
  { id: 'serif', label: 'Serif', family: '"Cormorant Garamond", serif' },
  { id: 'modern', label: 'Modern', family: '"Jost", sans-serif' },
]

export const INSCRIPTION_PLACEMENTS: { id: InscriptionPlacement; label: string }[] = [
  { id: 'top', label: 'On top' },
  { id: 'front', label: 'On the front' },
]

/** Candle prices: per candle for classic & gold, per digit for number candles. */
export const CANDLES: Option<CandleType>[] = [
  { id: 'none', label: 'No candles', description: 'Keep it clean', price: 0 },
  { id: 'classic', label: 'Striped', description: 'Classic birthday candles', price: 0.75 },
  { id: 'gold', label: 'Tall gold', description: 'Elegant tapered candles', price: 1.5 },
  { id: 'number', label: 'Number', description: 'Celebrate the age', price: 4.5 },
]
export const MAX_CANDLES = 12

export const EXTRAS: Option<ExtraId>[] = [
  { id: 'sparkler', label: 'Sparkler', description: 'A golden fountain sparkler', price: 4 },
  { id: 'shimmer', label: 'Edible shimmer', description: 'Pearlescent glitter dust', price: 7 },
  { id: 'gift-box', label: 'Luxury gift box', description: 'Ribboned boutique box', price: 9 },
  { id: 'card', label: 'Greeting card', description: 'Hand-written message', price: 3 },
]

/* ------------------------------------------------------------------ */
/* Ordering                                                            */
/* ------------------------------------------------------------------ */

export const DELIVERY_FEE = 12
/** Minimum number of days between ordering and the collection date. */
export const LEAD_TIME_DAYS = 2
export const TIME_SLOTS = ['10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00']
