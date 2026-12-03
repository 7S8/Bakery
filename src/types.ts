export type ShapeId = 'round' | 'square' | 'heart'
export type SizeId = 'small' | 'medium' | 'large'
export type TierCount = 1 | 2 | 3
export type FlavorId =
  | 'vanilla-berries'
  | 'black-forest'
  | 'pistachio-raspberry'
  | 'tropical'
  | 'snickers'
  | 'nutella'
  | 'banana-caramel'
export type FrostingStyleId = 'smooth' | 'combed' | 'palette' | 'ruffles' | 'semi-naked'
export type BorderStyleId = 'none' | 'shell' | 'beads' | 'ruffle' | 'rosettes' | 'lambeth'
export type CoatingTypeId = 'none' | 'drip' | 'ganache' | 'cream'
export type FinishId = 'smooth' | 'textured'
export type DecorationId =
  | 'cherries'
  | 'ribbon'
  | 'bow'
  | 'pearls'
  | 'flowers'
  | 'sprinkles'
  | 'cream-crown'
  | 'butterflies'
  | 'strawberries'
  | 'macarons'
  | 'gold-leaf'
  | 'topper'
export type CandleType = 'none' | 'classic' | 'gold' | 'number'
export type ExtraId = 'sparkler' | 'shimmer' | 'gift-box' | 'card'
export type InscriptionPlacement = 'top' | 'front'
export type InscriptionFont = 'script' | 'serif' | 'modern'

/** Colour keys for decorations that come in variants. */
export type DecorationColorKey = 'ribbon' | 'flowers' | 'pearls' | 'sprinkles' | 'butterflies'

export interface CakeDesign {
  shape: ShapeId
  size: SizeId
  tiers: TierCount
  flavor: FlavorId
  /** Icing colour per tier, index 0 is the bottom tier. Always three entries. */
  tierColors: [string, string, string]
  frosting: FrostingStyleId
  pipingColor: string
  borderTop: BorderStyleId
  borderBottom: BorderStyleId
  coating: CoatingTypeId
  coatingColor: string
  finish: FinishId
  decorations: DecorationId[]
  decorationColors: Record<DecorationColorKey, string>
  inscription: {
    text: string
    color: string
    placement: InscriptionPlacement
    font: InscriptionFont
  }
  candles: {
    type: CandleType
    count: number
    number: string
  }
  extras: ExtraId[]
  cardMessage: string
}

export type FulfillmentMethod = 'pickup' | 'delivery'

export interface CustomerDetails {
  name: string
  phone: string
  email: string
  date: string
  timeSlot: string
  method: FulfillmentMethod
  address: string
  comments: string
}

export type PriceGroup = 'base' | 'tiers' | 'design' | 'coating' | 'decorations' | 'touches' | 'fulfillment'

export interface PriceLine {
  id: string
  group: PriceGroup
  label: string
  detail?: string
  amount: number
}

export interface PriceBreakdown {
  lines: PriceLine[]
  subtotal: number
  total: number
}

export interface OrderRecord {
  id: string
  createdAt: string
  design: CakeDesign
  customer: CustomerDetails
  pricing: PriceBreakdown
  status: 'saved-locally' | 'sent'
  /** Set when a ready-made cake from the catalogue was ordered. */
  cake?: { id: string; name: string; photo: string }
}
