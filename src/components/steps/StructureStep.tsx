import { motion } from 'framer-motion'
import { ALLERGEN_NOTICE, FLAVORS, SHAPES, SIZES, SPONGE_COLORS, TIERS } from '../../data/options'
import { PRESETS } from '../../data/presets'
import { formatPrice } from '../../lib/format'
import { calculatePrice, servingsFor } from '../../lib/pricing'
import { CakeThumb } from '../preview/Thumbs'
import { OptionCard } from '../ui/OptionCard'
import { Grid, Section } from '../ui/Section'
import type { StepProps } from './types'

export function StructureStep({ design, dispatch }: StepProps) {
  return (
    <div className="space-y-8">
      <Section title="Start from a signature" hint="Pick one of ours and make it yours — or build from scratch below.">
        <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
          {PRESETS.map((p) => (
            <motion.button
              key={p.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => dispatch({ type: 'load', design: p.design })}
              className="group w-40 shrink-0 snap-start overflow-hidden rounded-2xl border border-blush-100 bg-white text-left shadow-soft transition hover:-translate-y-0.5 hover:border-blush-300 sm:w-auto"
            >
              <div className="h-32 bg-gradient-to-b from-blush-50 to-blush-100">
                <CakeThumb design={p.design} />
              </div>
              <div className="px-3 py-2.5">
                <p className="text-sm font-medium leading-tight">{p.name}</p>
                <p className="mt-0.5 text-xs text-cocoa-500">from {formatPrice(calculatePrice(p.design).total)}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </Section>

      <Section title="Shape">
        <Grid cols={3}>
          {SHAPES.map((s) => (
            <OptionCard
              key={s.id}
              selected={design.shape === s.id}
              onClick={() => dispatch({ type: 'patch', patch: { shape: s.id } })}
              label={s.label}
              description={s.description}
              price={s.price}
              visual={<CakeThumb design={{ ...design, shape: s.id }} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title="Tiers">
        <Grid cols={3}>
          {TIERS.map((t) => (
            <OptionCard
              key={t.id}
              selected={design.tiers === t.id}
              onClick={() => dispatch({ type: 'patch', patch: { tiers: t.id } })}
              label={t.label}
              description={t.description}
              price={Math.round(t.price * (SIZES.find((s) => s.id === design.size)?.tierFactor ?? 1) * 100) / 100}
              visual={<CakeThumb design={{ ...design, tiers: t.id }} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title="Size" hint="Diameter of the bottom tier.">
        <Grid cols={3}>
          {SIZES.map((s) => (
            <OptionCard
              key={s.id}
              compact
              selected={design.size === s.id}
              onClick={() => dispatch({ type: 'patch', patch: { size: s.id } })}
              label={`${s.label} · Ø ${s.diameterCm} cm`}
              description={`Serves about ${servingsFor({ size: s.id, tiers: design.tiers })}`}
              priceNote={formatPrice(s.price)}
              visual={<SizeIcon cm={s.diameterCm} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title="Filling" hint="Priced per tier. Every tier gets the same filling.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {FLAVORS.map((f) => {
            const selected = design.flavor === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => dispatch({ type: 'patch', patch: { flavor: f.id } })}
                className={[
                  'flex items-center gap-3 rounded-2xl border bg-white px-3.5 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-raspberry-500',
                  selected ? 'border-raspberry-400 ring-1 ring-raspberry-400 shadow-lift' : 'border-blush-100 shadow-soft hover:border-blush-300',
                ].join(' ')}
              >
                <span className="h-9 w-9 shrink-0 rounded-full border-4 border-cream-200" style={{ background: SPONGE_COLORS[f.id] }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium leading-tight">{f.label}</span>
                  <span className="block text-xs text-cocoa-500">{f.description}</span>
                  <span className="mt-0.5 block text-[11px] text-cocoa-300">Contains: {f.allergens}</span>
                </span>
                <span className="shrink-0 self-start text-xs font-medium text-raspberry-500">{f.price ? `${formatPrice(f.price, { signed: true })}/tier` : ''}</span>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-cocoa-500">{ALLERGEN_NOTICE}</p>
      </Section>
    </div>
  )
}

function SizeIcon({ cm }: { cm: number }) {
  const r = 8 + (cm - 15) * 1.3
  return (
    <svg viewBox="0 0 80 60" className="h-16 w-20" aria-hidden>
      <ellipse cx="40" cy="34" rx={r + 6} ry={(r + 6) * 0.42} fill="#fff" stroke="#f2b8c6" />
      <ellipse cx="40" cy="31" rx={r} ry={r * 0.42} fill="#f6c9d2" />
      <path d={`M${40 - r} 52 H${40 + r}`} stroke="#b8325a" strokeWidth="1.2" />
      <path d={`M${40 - r} 49 v6 M${40 + r} 49 v6`} stroke="#b8325a" strokeWidth="1.2" />
    </svg>
  )
}
