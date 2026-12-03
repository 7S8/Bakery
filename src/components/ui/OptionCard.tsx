import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { formatPrice } from '../../lib/format'
import { useT } from '../../i18n'

interface Props {
  selected: boolean
  onClick: () => void
  label: string
  description?: string
  price?: number
  /** Text shown instead of a price, e.g. "per tier". */
  priceNote?: string
  visual?: ReactNode
  /** "toggle" cards can be switched off again (checkbox semantics). */
  mode?: 'radio' | 'toggle'
  compact?: boolean
}

export function OptionCard({ selected, onClick, label, description, price, priceNote, visual, mode = 'radio', compact }: Props) {
  const t = useT()
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      role={mode === 'toggle' ? 'checkbox' : 'radio'}
      aria-checked={selected}
      className={[
        'group relative flex w-full flex-col overflow-hidden rounded-xl border bg-white text-left transition-all duration-200',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500',
        selected
          ? 'border-accent-400 shadow-lift ring-1 ring-accent-400'
          : 'border-sand-100 shadow-soft hover:-translate-y-0.5 hover:border-sand-300',
      ].join(' ')}
    >
      {visual && (
        <div className={['flex items-center justify-center bg-sand-50 transition-colors', compact ? 'h-20' : 'h-28', selected ? 'bg-sand-100' : ''].join(' ')}>
          {visual}
        </div>
      )}
      <div className={compact ? 'px-3 py-2.5' : 'px-3.5 py-3'}>
        <div className="flex items-start justify-between gap-2">
          <span className="text-[15px] font-medium leading-tight text-ink-900">{label}</span>
          {(price !== undefined || priceNote) && (
            <span className={['shrink-0 text-xs font-medium tabular-nums', price ? 'text-accent-500' : 'text-ink-500'].join(' ')}>
              {price ? formatPrice(price, { signed: true }) : priceNote ?? t('Included')}
              {price && priceNote ? <span className="text-ink-500"> {priceNote}</span> : null}
            </span>
          )}
        </div>
        {description && <p className="mt-0.5 text-xs leading-snug text-ink-500">{description}</p>}
      </div>
      <span
        aria-hidden
        className={[
          'absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full text-white transition-all duration-200',
          selected ? 'scale-100 bg-accent-500 opacity-100' : 'scale-50 bg-sand-300 opacity-0',
        ].join(' ')}
      >
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
      </span>
    </motion.button>
  )
}
