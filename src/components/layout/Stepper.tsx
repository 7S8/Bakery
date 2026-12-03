import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { STEPS } from '../../data/steps'

export function Stepper({ step, onStep }: { step: number; onStep: (i: number) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    refs.current[step]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [step])
  return (
    <nav aria-label="Customisation steps">
      <div className="mb-3 flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-cocoa-500">
        <span>
          Step {step + 1} of {STEPS.length}
        </span>
        <span className="text-raspberry-500">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-blush-100">
        <motion.div className="h-full rounded-full bg-raspberry-500" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} />
      </div>
      <ol className="scrollbar-none -mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {STEPS.map((s, i) => {
          const state = i === step ? 'current' : i < step ? 'done' : 'todo'
          return (
            <li key={s.id} className="shrink-0">
              <button
                ref={(el) => {
                  refs.current[i] = el
                }}
                type="button"
                onClick={() => onStep(i)}
                aria-current={state === 'current' ? 'step' : undefined}
                className={[
                  'flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm transition focus-visible:outline-2 focus-visible:outline-raspberry-500',
                  state === 'current' ? 'bg-raspberry-500 text-white shadow-lift' : state === 'done' ? 'bg-white text-cocoa-900 hover:bg-blush-50' : 'text-cocoa-500 hover:bg-white',
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold',
                    state === 'current' ? 'bg-white text-raspberry-500' : state === 'done' ? 'bg-blush-200 text-raspberry-600' : 'border border-blush-200',
                  ].join(' ')}
                >
                  {state === 'done' ? (
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                {s.short}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
