import { motion } from 'framer-motion'
import { useId } from 'react'

interface Props<T extends string | number> {
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
  label: string
}

export function Segmented<T extends string | number>({ options, value, onChange, label }: Props<T>) {
  const layoutId = useId()
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex w-full rounded-full border border-blush-100 bg-white p-1 shadow-soft sm:w-auto">
      {options.map((o) => {
        const selected = o.id === value
        return (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(o.id)}
            className={[
              'relative flex-1 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-raspberry-500 sm:flex-none',
              selected ? 'text-white' : 'text-cocoa-700 hover:text-raspberry-500',
            ].join(' ')}
          >
            {selected && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-raspberry-500" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
