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
              price={Math.round((tier.price * (SIZES.find((s) => s.id === design.size)?.tierFactor ?? 1)) / 10) * 10}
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
        <div role="radiogroup" aria-label={t('Filling')} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FLAVORS.map((f) => {
            const selected = design.flavor === f.id
            return (
              <motion.button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={selected}
                whileTap={{ scale: 0.97 }}
                onClick={() => dispatch({ type: 'patch', patch: { flavor: f.id } })}
                className={[
                  'relative flex flex-col overflow-hidden rounded-xl border bg-white text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500',
                  selected ? 'border-accent-400 ring-2 ring-accent-400 shadow-lift' : 'border-sand-100 shadow-soft hover:-translate-y-0.5 hover:border-sand-300',
                ].join(' ')}
              >
                <FillingPhoto flavor={f.id} decorative cover radius={0} className="aspect-square w-full" />
                <span className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
                  <span className="font-display text-[19px] font-medium leading-tight">{t(f.label)}</span>
                  <span className="mt-1 line-clamp-2 text-xs leading-snug text-ink-500">{t(f.description)}</span>
                  <span className="mt-auto pt-2 text-[13px] font-semibold text-accent-500">
                    {f.price ? t('{price}/tier', { price: formatPrice(f.price, { signed: true }) }) : t('Included')}
                  </span>
                </span>
                {selected && (
                  <span aria-hidden className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-accent-500 text-white shadow-soft">
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                  </span>
                )}
              </motion.button>
            )
          })}
        </div>
        <p className="text-[13px] text-ink-500">
          {t('Contains: {list}', { list: allergens(t, FLAVORS.find((f) => f.id === design.flavor)?.allergens ?? '') })}. {t(ALLERGEN_NOTICE)}
        </p>
      </Section>
    </div>
  )
}

function SizeIcon({ cm }: { cm: number }) {
  const r = 8 + (cm - 15) * 1.3
  return (
    <svg viewBox="0 0 80 60" className="h-16 w-20" aria-hidden>
      <ellipse cx="40" cy="34" rx={r + 6} ry={(r + 6) * 0.42} fill="#fff" stroke="#e3bcc6" />
      <ellipse cx="40" cy="31" rx={r} ry={r * 0.42} fill="#f8e4e9" />
      <path d={`M${40 - r} 52 H${40 + r}`} stroke="#c77a8d" strokeWidth="1.2" />
      <path d={`M${40 - r} 49 v6 M${40 + r} 49 v6`} stroke="#c77a8d" strokeWidth="1.2" />
    </svg>
  )
}
