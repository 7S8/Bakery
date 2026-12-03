import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { layerLegend } from '../../data/fillings'
import { EXTRAS, FLAVORS, SIZES } from '../../data/options'
import { servingsFor } from '../../lib/pricing'
import type { CakeDesign } from '../../types'
import { CakePreview } from '../preview/CakePreview'
import { FillingPhoto } from '../preview/FillingPhoto'
import { AnimatedPrice } from '../ui/AnimatedPrice'

// three.js is large: load it only when the preview is shown.
const Cake3D = lazy(() => import('../preview/Cake3D'))

interface Props {
  design: CakeDesign
  total: number
  canUndo: boolean
  onUndo: () => void
  onReset: () => void
}

export function PreviewPanel({ design, total, canUndo, onUndo, onReset }: Props) {
  const size = SIZES.find((s) => s.id === design.size)!
  const offCake = EXTRAS.filter((e) => (e.id === 'gift-box' || e.id === 'card') && design.extras.includes(e.id))
  const [view, setView] = useState<'outside' | 'inside'>('outside')

  // Show the inside when the filling changes, the outside when anything else changes.
  const { flavor, ...rest } = design
  const restKey = JSON.stringify(rest)
  const first = useRef(true)
  useEffect(() => {
    if (!first.current) setView('inside')
  }, [flavor])
  useEffect(() => {
    if (!first.current) setView('outside')
    first.current = false
  }, [restKey])
  const filling = FLAVORS.find((f) => f.id === flavor)
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-sand-100 bg-[radial-gradient(120%_85%_at_50%_10%,#fdfbfa_0%,#f3ede8_55%,#e7ddd5_100%)] shadow-soft">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-4">
        <span className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-semibold uppercase whitespace-nowrap tracking-[0.18em] text-ink-500 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-500" />
          </span>
          <span className="hidden sm:inline">Live preview</span><span className="sm:hidden">Live</span>
        </span>
        <div role="radiogroup" aria-label="Preview view" className="flex rounded-full bg-white/85 p-0.5 text-xs font-medium shadow-soft backdrop-blur">
          {(['outside', 'inside'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              onClick={() => setView(v)}
              className={['rounded-full px-3 py-1.5 transition', view === v ? 'bg-accent-500 text-white' : 'text-ink-700 hover:text-ink-900'].join(' ')}
            >
              {v === 'outside' ? 'Cake' : 'Inside'}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <IconButton label="Undo last change" onClick={onUndo} disabled={!canUndo}>
            <path d="M7 6L3.5 9.5 7 13" />
            <path d="M4 9.5h7.5a4.5 4.5 0 0 1 0 9H9" />
          </IconButton>
          <IconButton label="Start over" onClick={onReset}>
            <path d="M4.5 10a6 6 0 1 0 1.8-4.3" />
            <path d="M4 3.5v3.4h3.4" />
          </IconButton>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          {view === 'outside' ? (
            <motion.div key="outside" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <Suspense fallback={<CakePreview design={design} className="h-full w-full" />}>
                <Cake3D design={design} className="h-full w-full" fallback={<CakePreview design={design} className="h-full w-full" />} />
              </Suspense>
            </motion.div>
          ) : (
            <motion.div
              key="inside"
              className="absolute inset-0 flex items-stretch justify-center gap-4 px-4 pb-3 pt-14 lg:items-center lg:gap-6 lg:px-8 lg:pb-14"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="relative aspect-square h-full shrink-0 lg:aspect-auto lg:min-h-0 lg:flex-1 lg:shrink">
                <FillingPhoto flavor={flavor} className="absolute inset-0 h-full w-full drop-shadow-[0_14px_22px_rgb(31_26_23/0.22)]" />
              </div>
              <div className="flex min-w-0 flex-col justify-center lg:hidden">
                <p className="font-display heading text-base font-semibold leading-tight">{filling?.label}</p>
                <p className="mt-1 line-clamp-3 text-xs text-ink-500">{filling?.description}</p>
              </div>
              <div className="hidden w-56 shrink-0 lg:block">
                <p className="font-display heading text-lg font-semibold leading-tight">{filling?.label}</p>
                <ul className="mt-3 space-y-2">
                  {layerLegend(flavor).map((l) => (
                    <li key={l.label} className="flex items-center gap-2.5 text-sm text-ink-700">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-sm border border-black/10" style={{ background: l.color }} />
                      {l.label}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-500">Contains: {filling?.allergens}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={`relative z-10 flex items-end justify-between gap-3 p-3 sm:p-4 ${view === 'inside' ? 'max-lg:hidden' : ''}`}>
        <div className="flex min-w-0 flex-wrap gap-1.5">
          <Chip>
            {size.label} · Ø {size.diameterCm} cm
          </Chip>
          <Chip>Serves ~{servingsFor(design)}</Chip>
          <AnimatePresence>
            {offCake.map((e) => (
              <motion.span key={e.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                <Chip>+ {e.label}</Chip>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <div className="hidden shrink-0 rounded-xl bg-white/90 px-4 py-2 text-right shadow-soft backdrop-blur lg:block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">Total</span>
          <AnimatedPrice value={total} className="font-display text-3xl font-semibold tabular-nums text-accent-600" />
        </div>
      </div>
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-block whitespace-nowrap rounded-full bg-white/85 px-2.5 py-1 text-xs text-ink-700 backdrop-blur">{children}</span>
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-ink-700 shadow-soft backdrop-blur transition hover:text-accent-500 disabled:opacity-40"
    >
      <svg viewBox="0 0 22 22" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  )
}
