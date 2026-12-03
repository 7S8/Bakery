/**
 * What each filling looks like inside: the layers of a cut slice, bottom to top.
 * Used by the "Inside" view of the preview and the filling cards.
 */
import type { FlavorId } from '../types'

export type LayerKind = 'sponge' | 'cream' | 'jelly' | 'cheesecake' | 'crunch' | 'caramel' | 'pastry' | 'custard' | 'honey'

export interface FillingLayer {
  kind: LayerKind
  color: string
  /** Relative thickness. */
  h: number
  label: string
}

/** Sponge, then `unit` and sponge again, `repeat` times. */
function stack(sponge: FillingLayer, unit: FillingLayer[], repeat = 2): FillingLayer[] {
  const out: FillingLayer[] = [sponge]
  for (let i = 0; i < repeat; i++) out.push(...unit, sponge)
  return out
}

const L = (kind: LayerKind, color: string, h: number, label: string): FillingLayer => ({ kind, color, h, label })

export const FILLING_LAYERS: Record<FlavorId, FillingLayer[]> = {
  'vanilla-berries': stack(L('sponge', '#EBD3A0', 3, 'Vanilla sponge'), [
    L('jelly', '#9E1F36', 0.9, 'Mixed-berry jelly'),
    L('cheesecake', '#F4EBDA', 1.4, 'White chocolate cheesecake'),
    L('cream', '#FBF5EA', 0.9, 'Vanilla cream'),
  ]),
  'black-forest': stack(L('sponge', '#3E2219', 3, 'Chocolate sponge'), [
    L('jelly', '#5C0E1C', 1, 'Cherry confit'),
    L('cheesecake', '#CFAF8E', 1.4, 'Milk chocolate cheesecake'),
    L('cream', '#6F4433', 0.9, 'Chocolate cream'),
  ]),
  honey: stack(L('honey', '#C88A45', 1.1, 'Honey layer'), [L('cream', '#FBF3E3', 0.75, 'Sour cream frosting')], 5),
  nutella: stack(L('sponge', '#3E2219', 3, 'Chocolate sponge'), [
    L('crunch', '#5A3727', 0.8, 'Chocolate crunch'),
    L('cream', '#86583F', 1.3, 'Nutella cream'),
  ]),
  napoleon: stack(L('pastry', '#E2B874', 1, 'Puff pastry'), [L('custard', '#F6E2AE', 0.85, 'Vanilla custard')], 5),
  'banana-caramel': stack(L('sponge', '#D8B574', 3, 'Banana sponge'), [
    L('caramel', '#A8652A', 0.9, 'Salted caramel & banana'),
    L('crunch', '#5A3727', 0.6, 'Chocolate crunch'),
    L('cream', '#FAF1DE', 0.9, 'Vanilla cream'),
  ]),
  snickers: stack(L('sponge', '#47291D', 3, 'Chocolate sponge'), [
    L('cheesecake', '#F2E7D0', 1.3, 'Vanilla cheesecake'),
    L('caramel', '#B3722F', 0.9, 'Salted peanut caramel'),
    L('cream', '#D6B288', 0.9, 'Caramel cream'),
  ]),
  tropical: stack(L('sponge', '#F1E8D3', 3, 'Coconut sponge'), [
    L('jelly', '#EE9F2E', 1, 'Mango & passion fruit jelly'),
    L('crunch', '#E3D2AA', 0.6, 'Coconut crunch'),
    L('cream', '#FFFBF2', 0.9, 'Coconut cream'),
  ]),
  'pistachio-raspberry': stack(L('sponge', '#9DAE63', 3, 'Pistachio sponge'), [
    L('jelly', '#B2203F', 0.9, 'Raspberry jelly'),
    L('cheesecake', '#D7DDAA', 1.4, 'Pistachio cheesecake'),
    L('cream', '#C4CF91', 0.9, 'Pistachio cream'),
  ]),
}

/** Each distinct layer once, top to bottom, for the legend. */
export function layerLegend(flavor: FlavorId): FillingLayer[] {
  const seen = new Set<string>()
  return [...(FILLING_LAYERS[flavor] ?? [])].reverse().filter((l) => !seen.has(l.label) && seen.add(l.label))
}
