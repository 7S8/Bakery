import { DEFAULT_DESIGN } from '../data/defaults'
import { FLAVORS, INSCRIPTION_MAX_LENGTH, MAX_CANDLES } from '../data/options'
import type { CakeDesign, DecorationColorKey, DecorationId, ExtraId } from '../types'

export type ColorTarget = 'all' | 0 | 1 | 2

export type DesignAction =
  | { type: 'patch'; patch: Partial<CakeDesign> }
  | { type: 'tierColor'; target: ColorTarget; hex: string }
  | { type: 'toggleDecoration'; id: DecorationId }
  | { type: 'decorationColor'; key: DecorationColorKey; value: string }
  | { type: 'inscription'; patch: Partial<CakeDesign['inscription']> }
  | { type: 'candles'; patch: Partial<CakeDesign['candles']> }
  | { type: 'toggleExtra'; id: ExtraId }
  | { type: 'load'; design: CakeDesign }
  | { type: 'reset' }
  | { type: 'undo' }

export interface DesignState {
  design: CakeDesign
  history: CakeDesign[]
}

const HISTORY_LIMIT = 40
const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item])
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

function apply(design: CakeDesign, action: DesignAction): CakeDesign {
  switch (action.type) {
    case 'patch':
      return { ...design, ...action.patch }
    case 'tierColor': {
      const colors = [...design.tierColors] as CakeDesign['tierColors']
      if (action.target === 'all') colors.fill(action.hex)
      else colors[action.target] = action.hex
      return { ...design, tierColors: colors }
    }
    case 'toggleDecoration':
      return { ...design, decorations: toggle(design.decorations, action.id) }
    case 'decorationColor':
      return { ...design, decorationColors: { ...design.decorationColors, [action.key]: action.value } }
    case 'inscription': {
      const next = { ...design.inscription, ...action.patch }
      next.text = next.text.slice(0, INSCRIPTION_MAX_LENGTH)
      return { ...design, inscription: next }
    }
    case 'candles': {
      const next = { ...design.candles, ...action.patch }
      next.count = clamp(Math.round(next.count) || 1, 1, MAX_CANDLES)
      next.number = next.number.replace(/\D/g, '').slice(0, 3)
      return { ...design, candles: next }
    }
    case 'toggleExtra':
      return { ...design, extras: toggle(design.extras, action.id) }
    case 'load':
      return normalizeDesign(action.design)
    case 'reset':
      return DEFAULT_DESIGN
    default:
      return design
  }
}

export function designReducer(state: DesignState, action: DesignAction): DesignState {
  if (action.type === 'undo') {
    if (state.history.length === 0) return state
    return { design: state.history[state.history.length - 1], history: state.history.slice(0, -1) }
  }
  const next = apply(state.design, action)
  if (JSON.stringify(next) === JSON.stringify(state.design)) return state
  return { design: next, history: [...state.history, state.design].slice(-HISTORY_LIMIT) }
}

/** Merges a possibly partial / outdated design (e.g. from storage) with the defaults. */
export function normalizeDesign(input: unknown): CakeDesign {
  const d = (input && typeof input === 'object' ? input : {}) as Partial<CakeDesign>
  const colors = Array.isArray(d.tierColors) && d.tierColors.length === 3 ? d.tierColors : DEFAULT_DESIGN.tierColors
  return {
    ...DEFAULT_DESIGN,
    ...d,
    tierColors: [...colors] as CakeDesign['tierColors'],
    flavor: FLAVORS.some((f) => f.id === d.flavor) ? (d.flavor as CakeDesign['flavor']) : DEFAULT_DESIGN.flavor,
    // Decorations are no longer offered: drafts saved earlier start without them.
    decorations: [],
    extras: Array.isArray(d.extras) ? d.extras : DEFAULT_DESIGN.extras,
    decorationColors: { ...DEFAULT_DESIGN.decorationColors, ...d.decorationColors },
    inscription: { ...DEFAULT_DESIGN.inscription, ...d.inscription },
    candles: { ...DEFAULT_DESIGN.candles, ...d.candles },
  }
}
