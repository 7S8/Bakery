import { describe, expect, it } from 'vitest'
import { DEFAULT_DESIGN } from '../data/defaults'
import { designReducer, normalizeDesign } from './designReducer'

const init = { design: DEFAULT_DESIGN, history: [] }

describe('designReducer', () => {
  it('colours all tiers or a single tier', () => {
    let s = designReducer(init, { type: 'tierColor', target: 'all', hex: '#000000' })
    expect(s.design.tierColors).toEqual(['#000000', '#000000', '#000000'])
    s = designReducer(s, { type: 'tierColor', target: 2, hex: '#ffffff' })
    expect(s.design.tierColors).toEqual(['#000000', '#000000', '#ffffff'])
  })
  it('toggles decorations on and off', () => {
    let s = designReducer(init, { type: 'toggleDecoration', id: 'bow' })
    expect(s.design.decorations).toContain('bow')
    s = designReducer(s, { type: 'toggleDecoration', id: 'bow' })
    expect(s.design.decorations).not.toContain('bow')
  })
  it('undoes changes and resets', () => {
    let s = designReducer(init, { type: 'patch', patch: { tiers: 3 } })
    s = designReducer(s, { type: 'patch', patch: { shape: 'round' } })
    s = designReducer(s, { type: 'undo' })
    expect(s.design.shape).toBe(DEFAULT_DESIGN.shape)
    expect(s.design.tiers).toBe(3)
    s = designReducer(s, { type: 'reset' })
    expect(s.design).toEqual(DEFAULT_DESIGN)
  })
  it('ignores no-op changes in history', () => {
    const s = designReducer(init, { type: 'patch', patch: { shape: DEFAULT_DESIGN.shape } })
    expect(s).toBe(init)
  })
  it('clamps candles and inscription', () => {
    let s = designReducer(init, { type: 'candles', patch: { count: 99, number: '12a345' } })
    expect(s.design.candles.count).toBe(12)
    expect(s.design.candles.number).toBe('123')
    s = designReducer(s, { type: 'inscription', patch: { text: 'x'.repeat(50) } })
    expect(s.design.inscription.text).toHaveLength(28)
  })
  it('normalises stored designs', () => {
    expect(normalizeDesign({ shape: 'round', tierColors: ['#fff'] }).tierColors).toEqual(DEFAULT_DESIGN.tierColors)
    expect(normalizeDesign(null)).toEqual(DEFAULT_DESIGN)
    expect(normalizeDesign({ flavor: 'red-velvet' }).flavor).toBe(DEFAULT_DESIGN.flavor)
  })
})
