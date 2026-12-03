import { motion } from 'framer-motion'
import { ALLERGEN_NOTICE, FLAVORS, SHAPES, SIZES, TIERS } from '../../data/options'
import { PRESETS } from '../../data/presets'
import { formatPrice } from '../../lib/format'
import { calculatePrice, servingsFor } from '../../lib/pricing'
import { FillingPhoto } from '../preview/FillingPhoto'
import { CakeThumb } from '../preview/Thumbs'
import { OptionCard } from '../ui/OptionCard'
import { Grid, Section } from '../ui/Section'
import type { StepProps } from './types'
import { allergens, useT } from '../../i18n'

export function StructureStep({ design, dispatch }: StepProps) {
  const t = useT()
  return (
    <div className="space-y-8">
      <Section title={t('Start from a signature')} hint={t('Pick one of ours and make it yours — or build from scratch below.')}>
        <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0">
          {PRESETS.map((p) => (
            <motion.button
              key={p.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => dispatch({ type: 'load', design: p.design })}
              className="group w-40 shrink-0 snap-start overflow-hidden rounded-xl border border-sand-100 bg-white text-left shadow-soft transition hover:-translate-y-0.5 hover:border-sand-300 sm:w-auto"
            >
              <div className="h-32 bg-gradient-to-b from-white to-sand-100">
                <CakeThumb design={p.design} />
              </div>
              <div className="px-3 py-2.5">
                <p className="text-sm font-medium leading-tight">{t(p.name)}</p>
                <p className="mt-0.5 text-xs text-ink-500">{t('from {price}', { price: formatPrice(calculatePrice(p.design).total) })}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </Section>

      <Section title={t('Shape')}>
        <Grid cols={3}>
          {SHAPES.map((s) => (
            <OptionCard
              key={s.id}
              selected={design.shape === s.id}
              onClick={() => dispatch({ type: 'patch', patch: { shape: s.id } })}
              label={t(s.label)}
              description={t(s.description)}
              price={s.price}
              visual={<CakeThumb design={{ ...design, shape: s.id }} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title={t('Tiers')}>
        <Grid cols={3}>
          {TIERS.map((tier) => (
            <OptionCard
              key={tier.id}
              selected={design.tiers === tier.id}
              onClick={() => dispatch({ type: 'patch', patch: { tiers: tier.id } })}
              label={t(tier.label)}
              description={t(tier.description)}
              price={Math.round(tier.price * (SIZES.find((s) => s.id === design.size)?.tierFactor ?? 1) * 100) / 100}
              visual={<CakeThumb design={{ ...design, tiers: tier.id }} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title={t('Size')} hint={t('Diameter of the bottom tier.')}>
        <Grid cols={3}>
          {SIZES.map((s) => (
            <OptionCard
              key={s.id}
              compact
              selected={design.size === s.id}
              onClick={() => dispatch({ type: 'patch', patch: { size: s.id } })}
              label={`${t(s.label)} · ${t('Ø {n} cm', { n: s.diameterCm })}`}
              description={t('Serves about {n}', { n: servingsFor({ size: s.id, tiers: design.tiers }) })}
              priceNote={formatPrice(s.price)}
              visual={<SizeIcon cm={s.diameterCm} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title={t('Filling')} hint={t('Priced per tier. Every tier gets the same filling.')}>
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
                  'flex items-center gap-3 rounded-xl border bg-white px-3.5 py-3 text-left transition focus-visible:outline-2 focus-visible:outline-accent-500',
                  selected ? 'border-accent-400 ring-1 ring-accent-400 shadow-lift' : 'border-sand-100 shadow-soft hover:border-sand-300',
                ].join(' ')}
              >
                <FillingPhoto flavor={f.id} decorative radius={36} className="h-16 w-16 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium leading-tight">{t(f.label)}</span>
                  <span className="block text-xs text-ink-500">{t(f.description)}</span>
                  <span className="mt-0.5 block text-[11px] text-ink-300">{t('Contains: {list}', { list: allergens(t, f.allergens) })}</span>
                </span>
                <span className="shrink-0 self-start text-xs font-medium text-accent-500">{f.price ? t('{price}/tier', { price: formatPrice(f.price, { signed: true }) }) : ''}</span>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-ink-500">{t(ALLERGEN_NOTICE)}</p>
      </Section>
    </div>
  )
}

function SizeIcon({ cm }: { cm: number }) {
  const r = 8 + (cm - 15) * 1.3
  return (
    <svg viewBox="0 0 80 60" className="h-16 w-20" aria-hidden>
      <ellipse cx="40" cy="34" rx={r + 6} ry={(r + 6) * 0.42} fill="#fff" stroke="#cdbfac" />
      <ellipse cx="40" cy="31" rx={r} ry={r * 0.42} fill="#efe7db" />
      <path d={`M${40 - r} 52 H${40 + r}`} stroke="#a8895f" strokeWidth="1.2" />
      <path d={`M${40 - r} 49 v6 M${40 + r} 49 v6`} stroke="#a8895f" strokeWidth="1.2" />
    </svg>
  )
}
