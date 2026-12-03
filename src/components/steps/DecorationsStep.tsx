import { AnimatePresence, motion } from 'framer-motion'
import { DECORATIONS, DECORATION_COLORS } from '../../data/options'
import type { DecorationColorKey } from '../../types'
import { OptionCard } from '../ui/OptionCard'
import { Grid, Section } from '../ui/Section'
import { Swatches } from '../ui/Swatches'
import { DecorationIcon } from './icons'
import type { StepProps } from './types'

const COLOR_TITLES: Record<DecorationColorKey, string> = {
  ribbon: 'Ribbon & bow colour',
  flowers: 'Rose colour',
  pearls: 'Pearl colour',
  sprinkles: 'Sprinkle mix',
  butterflies: 'Butterfly colour',
}

export function DecorationsStep({ design, dispatch }: StepProps) {
  const colorKeys = [...new Set(DECORATIONS.filter((d) => d.colorKey && design.decorations.includes(d.id)).map((d) => d.colorKey!))]
  const group = (category: 'classic' | 'ornaments') => (
    <Grid cols={3}>
      {DECORATIONS.filter((d) => d.category === category).map((d) => (
        <OptionCard
          key={d.id}
          mode="toggle"
          selected={design.decorations.includes(d.id)}
          onClick={() => dispatch({ type: 'toggleDecoration', id: d.id })}
          label={d.label}
          description={d.description}
          price={d.price}
          priceNote={d.perTier ? '/tier' : undefined}
          visual={<DecorationIcon id={d.id} design={design} />}
          compact
        />
      ))}
    </Grid>
  )

  return (
    <div className="space-y-8">
      <Section
        title="Decorations"
        hint="Tap to add, tap again to remove. Mix as many as you like."
        action={
          design.decorations.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'patch', patch: { decorations: [] } })}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium text-raspberry-500 transition hover:bg-blush-100"
            >
              Remove all
            </button>
          )
        }
      >
        {group('classic')}
      </Section>

      <Section title="Ornaments & fruit">{group('ornaments')}</Section>

      <AnimatePresence initial={false}>
        {colorKeys.map((key) => (
          <motion.div key={key} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Section title={COLOR_TITLES[key]}>
              <Swatches
                label={COLOR_TITLES[key]}
                size="sm"
                swatches={DECORATION_COLORS[key]}
                byId={key === 'sprinkles'}
                value={design.decorationColors[key]}
                onChange={(value) => dispatch({ type: 'decorationColor', key, value })}
              />
            </Section>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
