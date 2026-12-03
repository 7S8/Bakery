import { useState } from 'react'
import { CAKE_COLORS, CUSTOM_COLOR_PRICE } from '../../data/options'
import { formatPrice } from '../../lib/format'
import type { ColorTarget } from '../../state/designReducer'
import { Segmented } from '../ui/Segmented'
import { Section } from '../ui/Section'
import { Swatches } from '../ui/Swatches'
import type { StepProps } from './types'

export function ColorStep({ design, dispatch }: StepProps) {
  const [target, setTarget] = useState<ColorTarget>('all')
  const effective: ColorTarget = target !== 'all' && target >= design.tiers ? 'all' : target
  const value = effective === 'all' ? design.tierColors[0] : design.tierColors[effective]
  const coated = design.coating === 'ganache' || design.coating === 'cream'

  const targets: { id: ColorTarget; label: string }[] = [{ id: 'all', label: 'All tiers' }]
  if (design.tiers >= 2) targets.push({ id: 0, label: 'Bottom' })
  if (design.tiers === 3) targets.push({ id: 1, label: 'Middle' })
  if (design.tiers >= 2) targets.push({ id: (design.tiers - 1) as ColorTarget, label: 'Top' })

  return (
    <div className="space-y-8">
      {design.tiers > 1 && (
        <Section title="Which tiers?" hint="Colour every tier the same, or mix and match.">
          <Segmented label="Tier to colour" options={targets} value={effective} onChange={setTarget} />
          <div className="flex items-center gap-2 pt-1 text-xs text-cocoa-500">
            {design.tierColors.slice(0, design.tiers).map((c, i) => (
              <span key={i} className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-soft">
                <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: c }} />
                {targets.find((t) => t.id === i)?.label ?? `Tier ${i + 1}`}
              </span>
            ))}
          </div>
        </Section>
      )}

      <Section title="Cake colour" hint="Tap a colour — your cake updates instantly.">
        <Swatches
          label="Cake colour"
          swatches={CAKE_COLORS}
          value={value}
          onChange={(hex) => dispatch({ type: 'tierColor', target: effective, hex })}
          custom={{ label: 'Choose a custom colour', note: `${formatPrice(CUSTOM_COLOR_PRICE, { signed: true })} colour matching` }}
        />
      </Section>

      {coated && (
        <p className="rounded-2xl border border-blush-200 bg-blush-50 px-4 py-3 text-sm text-cocoa-700">
          Your full {design.coating === 'ganache' ? 'ganache' : 'whipped cream'} coating covers the icing colour. You can change it in the{' '}
          <strong className="font-medium">Coating</strong> step.
        </p>
      )}
    </div>
  )
}
