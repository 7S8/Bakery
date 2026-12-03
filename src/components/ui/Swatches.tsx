import { useId } from 'react'
import { motion } from 'framer-motion'
import type { Swatch } from '../../data/options'
import { luminance } from '../../lib/color'
import { useT } from '../../i18n'

interface Props {
  swatches: Swatch[]
  value: string
  onChange: (hex: string, swatch?: Swatch) => void
  /** Compare by swatch id instead of hex (used for palettes like sprinkles). */
  byId?: boolean
  custom?: { label: string; note?: string }
  size?: 'md' | 'sm'
  label: string
}

export function Swatches({ swatches, value, onChange, byId, custom, size = 'md', label }: Props) {
  const t = useT()
  const inputId = useId()
  const isSelected = (s: Swatch) => (byId ? s.id === value : s.hex.toLowerCase() === value.toLowerCase())
  const isCustom = !!custom && !swatches.some(isSelected)
  const dim = size === 'md' ? 'h-11 w-11' : 'h-9 w-9'
  const current = swatches.find(isSelected)
  return (
    <div>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
        {swatches.map((s) => {
          const selected = isSelected(s)
          return (
            <motion.button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={t(s.label)}
              title={t(s.label)}
              whileTap={{ scale: 0.9 }}
              onClick={() => onChange(byId ? s.id : s.hex, s)}
              className={[
                dim,
                'relative rounded-full border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500',
                selected ? 'border-white ring-2 ring-accent-500 ring-offset-2 ring-offset-cream-100' : 'border-black/5 hover:scale-105',
              ].join(' ')}
              style={{ background: s.hex, boxShadow: 'inset 0 -3px 6px rgb(0 0 0 / 0.08), inset 0 2px 4px rgb(255 255 255 / 0.5)' }}
            >
              {selected && (
                <svg viewBox="0 0 16 16" className="absolute inset-0 m-auto h-4 w-4" fill="none" stroke={luminance(s.hex) > 0.5 ? '#1f1a17' : '#fff'} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              )}
            </motion.button>
          )
        })}
        {custom && (
          <label
            htmlFor={inputId}
            title={custom.label}
            className={[
              dim,
              'relative flex cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-all duration-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-500',
              isCustom ? 'border-white ring-2 ring-accent-500 ring-offset-2 ring-offset-cream-100' : 'border-black/5 hover:scale-105',
            ].join(' ')}
            style={{ background: isCustom ? value : 'conic-gradient(#ead9c4, #d7afa8, #c9d1be, #c7d3dc, #d3ccda, #a98467, #ead9c4)' }}
          >
            <span className="sr-only">{custom.label}</span>
            {!isCustom && <span className="text-lg leading-none text-ink-700">+</span>}
            <input
              id={inputId}
              type="color"
              value={isCustom ? value : '#f2b8c6'}
              onChange={(e) => onChange(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        )}
      </div>
      <p className="mt-2 text-xs text-ink-500">
        {isCustom ? (
          <>
            {t('Custom colour')} <span className="font-mono uppercase">{value}</span>
            {custom?.note ? ` · ${custom.note}` : ''}
          </>
        ) : (
          current && t(current.label)
        )}
      </p>
    </div>
  )
}
