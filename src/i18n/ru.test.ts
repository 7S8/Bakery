import { describe, expect, it } from 'vitest'
import { READY_CAKES } from '../data/cakes'
import { FILLING_LAYERS } from '../data/fillings'
import * as options from '../data/options'
import { PRESETS } from '../data/presets'
import { STEPS } from '../data/steps'
import { GROUP_LABELS } from '../lib/pricing'
import { RU } from './ru'

const SOURCES = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../**/*.test.ts'], { query: '?raw', import: 'default', eager: true })

describe('Russian texts', () => {
  it('cover every text passed to t()', () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThan(20)
    const missing: string[] = []
    for (const [f, code] of Object.entries(SOURCES)) {
      for (const m of code.matchAll(/\bt\(\s*(['"])((?:(?!\1).)+)\1/g)) if (!(m[2] in RU)) missing.push(`${f}: ${m[2]}`)
    }
    expect(missing).toEqual([])
  })

  it('cover the catalogue', () => {
    const texts = new Set<string>()
    const add = (o: unknown) => {
      if (Array.isArray(o)) o.forEach(add)
      else if (o && typeof o === 'object') {
        const r = o as Record<string, unknown>
        for (const k of ['label', 'description']) if (typeof r[k] === 'string' && r[k]) texts.add(r[k] as string)
        if (typeof r.allergens === 'string') r.allergens.split(', ').forEach((a) => texts.add(a))
        if (!('label' in r)) Object.values(r).forEach(add)
      }
    }
    add(Object.values(options))
    add(Object.values(FILLING_LAYERS))
    PRESETS.forEach((p) => texts.add(p.name))
    READY_CAKES.forEach((c) => [c.name, c.description].forEach((x) => texts.add(x)))
    STEPS.forEach((s) => [s.short, s.title, s.subtitle].forEach((x) => texts.add(x)))
    Object.values(GROUP_LABELS).forEach((x) => texts.add(x))
    texts.add(options.ALLERGEN_NOTICE)
    expect([...texts].filter((x) => !(x in RU))).toEqual([])
  })
})
