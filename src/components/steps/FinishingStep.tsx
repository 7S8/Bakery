import { AnimatePresence, motion } from 'framer-motion'
import {
  CANDLES,
  EXTRAS,
  INSCRIPTION_COLORS,
  INSCRIPTION_FONTS,
  INSCRIPTION_MAX_LENGTH,
  INSCRIPTION_PLACEMENTS,
  INSCRIPTION_PRICE,
  MAX_CANDLES,
} from '../../data/options'
import { formatPrice } from '../../lib/format'
import { OptionCard } from '../ui/OptionCard'
import { Grid, Section } from '../ui/Section'
import { Segmented } from '../ui/Segmented'
import { Swatches } from '../ui/Swatches'
import { CandleIcon, ExtraIcon } from './icons'
import type { StepProps } from './types'

const input =
  'w-full rounded-2xl border border-blush-200 bg-white px-4 py-3 text-base text-cocoa-900 shadow-soft outline-none transition placeholder:text-cocoa-300 focus:border-raspberry-400 focus:ring-2 focus:ring-blush-200'

export function FinishingStep({ design, dispatch }: StepProps) {
  const { inscription, candles } = design
  const font = INSCRIPTION_FONTS.find((f) => f.id === inscription.font)!
  return (
    <div className="space-y-8">
      <Section title="Personal inscription" hint={`Piped by hand · ${formatPrice(INSCRIPTION_PRICE, { signed: true })}`}>
        <div className="relative">
          <input
            className={input + ' pr-16 text-lg'}
            style={{ fontFamily: font.family, fontSize: inscription.font === 'script' ? 24 : undefined }}
            placeholder="Happy Birthday, Mia"
            aria-label="Inscription text"
            maxLength={INSCRIPTION_MAX_LENGTH}
            value={inscription.text}
            onChange={(e) => dispatch({ type: 'inscription', patch: { text: e.target.value } })}
          />
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs tabular-nums text-cocoa-300">
            {inscription.text.length}/{INSCRIPTION_MAX_LENGTH}
          </span>
        </div>
        <AnimatePresence initial={false}>
          {inscription.text.trim() && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden pt-1">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Segmented label="Lettering" options={INSCRIPTION_FONTS} value={inscription.font} onChange={(f) => dispatch({ type: 'inscription', patch: { font: f } })} />
                <Segmented label="Placement" options={INSCRIPTION_PLACEMENTS} value={inscription.placement} onChange={(p) => dispatch({ type: 'inscription', patch: { placement: p } })} />
              </div>
              <Swatches label="Lettering colour" size="sm" swatches={INSCRIPTION_COLORS} value={inscription.color} onChange={(hex) => dispatch({ type: 'inscription', patch: { color: hex } })} />
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      <Section title="Birthday candles">
        <Grid cols={4}>
          {CANDLES.map((c) => (
            <OptionCard
              key={c.id}
              compact
              selected={candles.type === c.id}
              onClick={() => dispatch({ type: 'candles', patch: { type: c.id } })}
              label={c.label}
              price={c.price}
              priceNote={c.id === 'number' ? '/digit' : c.price ? '/each' : undefined}
              visual={<CandleIcon type={c.id} />}
            />
          ))}
        </Grid>
        <AnimatePresence initial={false} mode="wait">
          {(candles.type === 'classic' || candles.type === 'gold') && (
            <motion.div key="count" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-4 pt-1">
              <span className="text-sm text-cocoa-700">How many?</span>
              <div className="flex items-center rounded-full border border-blush-200 bg-white shadow-soft">
                <button
                  type="button"
                  aria-label="Fewer candles"
                  disabled={candles.count <= 1}
                  onClick={() => dispatch({ type: 'candles', patch: { count: candles.count - 1 } })}
                  className="h-10 w-11 rounded-l-full text-xl text-raspberry-500 transition hover:bg-blush-50 disabled:opacity-30"
                >
                  −
                </button>
                <span className="w-8 text-center text-base font-medium tabular-nums" aria-live="polite">
                  {candles.count}
                </span>
                <button
                  type="button"
                  aria-label="More candles"
                  disabled={candles.count >= MAX_CANDLES}
                  onClick={() => dispatch({ type: 'candles', patch: { count: candles.count + 1 } })}
                  className="h-10 w-11 rounded-r-full text-xl text-raspberry-500 transition hover:bg-blush-50 disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </motion.div>
          )}
          {candles.type === 'number' && (
            <motion.label key="number" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-4 pt-1">
              <span className="text-sm text-cocoa-700">Which number?</span>
              <input
                inputMode="numeric"
                className={input + ' w-28 text-center text-lg font-medium tracking-widest'}
                placeholder="18"
                maxLength={3}
                value={candles.number}
                onChange={(e) => dispatch({ type: 'candles', patch: { number: e.target.value } })}
              />
            </motion.label>
          )}
        </AnimatePresence>
      </Section>

      <Section title="Little extras">
        <Grid cols={4}>
          {EXTRAS.map((x) => (
            <OptionCard
              key={x.id}
              compact
              mode="toggle"
              selected={design.extras.includes(x.id)}
              onClick={() => dispatch({ type: 'toggleExtra', id: x.id })}
              label={x.label}
              description={x.description}
              price={x.price}
              visual={<ExtraIcon id={x.id} />}
            />
          ))}
        </Grid>
        <AnimatePresence initial={false}>
          {design.extras.includes('card') && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pt-1">
              <textarea
                className={input + ' min-h-24 resize-y'}
                maxLength={200}
                aria-label="Greeting card message"
                placeholder="Write the message for your greeting card…"
                value={design.cardMessage}
                onChange={(e) => dispatch({ type: 'patch', patch: { cardMessage: e.target.value } })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </Section>
    </div>
  )
}
