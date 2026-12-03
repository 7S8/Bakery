import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { STEPS } from '../../data/steps'
import { useT } from '../../i18n'

export function Stepper({ step, onStep }: { step: number; onStep: (i: number) => void }) {
  const t = useT()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    refs.current[step]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [step])
  return (
    <nav aria-label={t('Customisation steps')}>
      <div className="mb-3 flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-ink-500">
        <span>{t('Step {n} of {total}', { n: step + 1, total: STEPS.length })}</span>
        <span className="text-accent-500">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-sand-100">
        <motion.div className="h-full rounded-full bg-accent-500" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} />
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
                  'flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm transition focus-visible:outline-2 focus-visible:outline-accent-500',
                  state === 'current' ? 'bg-accent-500 text-white shadow-lift' : state === 'done' ? 'bg-white text-ink-900 hover:bg-sand-50' : 'text-ink-500 hover:bg-white',
                ].join(' ')}
              >
                <span
                  className={[
                    'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold',
                    state === 'current' ? 'bg-white text-accent-500' : state === 'done' ? 'bg-sand-200 text-accent-600' : 'border border-sand-200',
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
                {t(s.short)}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
