import { CHOCOLATE_COLORS, COATINGS, CREAM_COLORS, FINISHES } from '../../data/options'
import { formatPrice } from '../../lib/format'
import type { CoatingTypeId } from '../../types'
import { CakeThumb } from '../preview/Thumbs'
import { OptionCard } from '../ui/OptionCard'
import { Grid, Section } from '../ui/Section'
import { Segmented } from '../ui/Segmented'
import { Swatches } from '../ui/Swatches'
import type { StepProps } from './types'

const paletteFor = (c: CoatingTypeId) => (c === 'cream' ? CREAM_COLORS : CHOCOLATE_COLORS)

export function CoatingStep({ design, dispatch }: StepProps) {
  const colorFor = (type: CoatingTypeId) => {
    const palette = paletteFor(type)
    return palette.some((s) => s.hex === design.coatingColor) ? design.coatingColor : palette[0].hex
  }
  const choose = (type: CoatingTypeId) => dispatch({ type: 'patch', patch: { coating: type, coatingColor: colorFor(type) } })
  const textured = FINISHES.find((f) => f.id === 'textured')!

  return (
    <div className="space-y-8">
      <Section title="Coating" hint="Priced per tier.">
        <Grid cols={2}>
          {COATINGS.map((c) => (
            <OptionCard
              key={c.id}
              selected={design.coating === c.id}
              onClick={() => choose(c.id)}
              label={c.label}
              description={c.description}
              price={c.price}
              priceNote={c.price ? '/tier' : undefined}
              visual={<CakeThumb design={{ ...design, coating: c.id, coatingColor: colorFor(c.id), candles: { ...design.candles, type: 'none' } }} />}
            />
          ))}
        </Grid>
      </Section>

      {design.coating !== 'none' && (
        <>
          <Section title={design.coating === 'cream' ? 'Cream flavour' : 'Chocolate'}>
            <Swatches
              label="Coating colour"
              swatches={paletteFor(design.coating)}
              value={design.coatingColor}
              onChange={(hex) => dispatch({ type: 'patch', patch: { coatingColor: hex } })}
            />
          </Section>
          <Section title="Finish" hint={`Smooth is glossy and polished; textured is velvety and hand-worked (${formatPrice(textured.price, { signed: true })} per tier).`}>
            <Segmented
              label="Finish"
              options={FINISHES.map((f) => ({ id: f.id, label: f.label }))}
              value={design.finish}
              onChange={(finish) => dispatch({ type: 'patch', patch: { finish } })}
            />
          </Section>
        </>
      )}
    </div>
  )
}
