import { BORDER_STYLES, FROSTING_STYLES, PIPING_COLORS } from '../../data/options'
import type { BorderStyleId, CakeDesign } from '../../types'
import { CakeThumb } from '../preview/Thumbs'
import { OptionCard } from '../ui/OptionCard'
import { Grid, Section } from '../ui/Section'
import { Swatches } from '../ui/Swatches'
import type { StepProps } from './types'
import { useT } from '../../i18n'

/** A clean single tier so thumbnails show the texture clearly. */
const sample = (d: CakeDesign, patch: Partial<CakeDesign>): CakeDesign => ({
  ...d,
  tiers: 1,
  decorations: [],
  extras: [],
  candles: { ...d.candles, type: 'none' },
  inscription: { ...d.inscription, text: '' },
  coating: d.coating === 'drip' ? 'drip' : 'none',
  ...patch,
})

export function FrostingStep({ design, dispatch }: StepProps) {
  const t = useT()
  const coated = design.coating === 'ganache' || design.coating === 'cream'
  const border = (which: 'borderTop' | 'borderBottom') => (
    <Grid cols={3}>
      {BORDER_STYLES.map((b) => (
        <OptionCard
          key={b.id}
          compact
          selected={design[which] === b.id}
          onClick={() => dispatch({ type: 'patch', patch: { [which]: b.id as BorderStyleId } })}
          label={t(b.label)}
          description={t(b.description)}
          price={b.price}
          priceNote={b.price ? t('/tier') : undefined}
          visual={<CakeThumb crop="detail" design={sample(design, { [which]: b.id, [which === 'borderTop' ? 'borderBottom' : 'borderTop']: 'none' })} />}
        />
      ))}
    </Grid>
  )
  return (
    <div className="space-y-8">
      <Section title={t('Frosting finish')} hint={coated ? t('Hidden under your full coating — remove it in the Coating step to see this.') : t('How the buttercream is worked on the sides.')}>
        <Grid cols={3}>
          {FROSTING_STYLES.map((f) => (
            <OptionCard
              key={f.id}
              selected={design.frosting === f.id}
              onClick={() => dispatch({ type: 'patch', patch: { frosting: f.id } })}
              label={t(f.label)}
              description={t(f.description)}
              price={f.price}
              priceNote={f.price ? t('/tier') : undefined}
              visual={<CakeThumb crop="detail" design={sample(design, { frosting: f.id, borderTop: 'none', borderBottom: 'none' })} />}
            />
          ))}
        </Grid>
      </Section>

      <Section title={t('Piping colour')} hint={t('Used for borders, swags and the cream crown.')}>
        <Swatches label={t('Piping colour')} swatches={PIPING_COLORS} value={design.pipingColor} onChange={(hex) => dispatch({ type: 'patch', patch: { pipingColor: hex } })} />
      </Section>

      <Section title={t('Top border')} hint={t('Decorative cream piped along the top edge.')}>
        {border('borderTop')}
      </Section>

      <Section title={t('Base border')} hint={t('Finishes the bottom of every tier.')}>
        {border('borderBottom')}
      </Section>
    </div>
  )
}
