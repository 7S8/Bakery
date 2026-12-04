import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { layerLegend } from '../../data/fillings'
import { EXTRAS, FLAVORS, SIZES } from '../../data/options'
import { servingsFor } from '../../lib/pricing'
import type { CakeDesign } from '../../types'
import { CakePreview } from '../preview/CakePreview'
import { FillingPhoto } from '../preview/FillingPhoto'
import { AnimatedPrice } from '../ui/AnimatedPrice'
import { allergens, useT } from '../../i18n'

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
  const t = useT()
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
    <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-sand-100 bg-[#f4cdd7] shadow-soft">
      <PatisserieBackdrop />
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-4">
        <span className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-semibold uppercase whitespace-nowrap tracking-[0.18em] text-ink-500 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-500" />
          </span>
          <span className="hidden sm:inline">{t('Live preview')}</span><span className="sm:hidden">{t('Live')}</span>
        </span>
        <div role="radiogroup" aria-label={t('Preview view')} className="flex rounded-full bg-white/85 p-0.5 text-xs font-medium shadow-soft backdrop-blur">
          {(['outside', 'inside'] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              onClick={() => setView(v)}
              className={['rounded-full px-3 py-1.5 transition', view === v ? 'bg-accent-500 text-white' : 'text-ink-700 hover:text-ink-900'].join(' ')}
            >
              {v === 'outside' ? t('Cake') : t('Inside')}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <IconButton label={t('Undo last change')} onClick={onUndo} disabled={!canUndo}>
            <path d="M7 6L3.5 9.5 7 13" />
            <path d="M4 9.5h7.5a4.5 4.5 0 0 1 0 9H9" />
          </IconButton>
          <IconButton label={t('Start over')} onClick={onReset}>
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
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* The filling fills the frame; its name and layers sit on a dark shade at the bottom. */}
              <FillingPhoto flavor={flavor} cover radius={0} className="absolute inset-0 h-full w-full" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(48_24_32/0.85),rgb(48_24_32/0.2)_48%,transparent_68%)]" />
              <div className="absolute inset-x-4 bottom-3 text-white sm:inset-x-7 sm:bottom-6">
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f4bfcb] max-lg:hidden">{t('Filling')}</span>
                <p className="font-display text-xl font-medium leading-tight sm:text-[38px]">{filling && t(filling.label)}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-white/85 sm:mt-1 sm:text-sm">{filling && t(filling.description)}</p>
                <ul className="mt-3 hidden flex-wrap gap-1.5 lg:flex">
                  {layerLegend(flavor).map((l) => (
                    <li key={l.label} className="flex items-center gap-1.5 rounded-full bg-white/18 py-1 pl-1.5 pr-3 text-xs backdrop-blur-sm">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30" style={{ background: l.color }} />
                      {t(l.label)}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] text-white/70 max-sm:hidden">{t('Contains: {list}', { list: allergens(t, filling?.allergens ?? '') })}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className={`relative z-10 flex items-end justify-between gap-3 p-3 sm:p-4 ${view === 'inside' ? 'hidden' : ''}`}>
        <div className="flex min-w-0 flex-wrap gap-1.5">
          <Chip>
            {t(size.label)} · {t('Ø {n} cm', { n: size.diameterCm })}
          </Chip>
          <Chip>{t('Serves ~{n}', { n: servingsFor(design) })}</Chip>
          <AnimatePresence>
            {offCake.map((e) => (
              <motion.span key={e.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                <Chip>+ {t(e.label)}</Chip>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
        <div className="hidden shrink-0 rounded-xl bg-white/90 px-4 py-2 text-right shadow-soft backdrop-blur lg:block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">{t('Total')}</span>
          <AnimatedPrice value={total} className="font-display text-3xl font-medium tabular-nums text-accent-600" />
        </div>
      </div>
    </div>
  )
}

/** A pâtisserie corner behind the 3D cake: a panelled pink wall and a marble counter. */
function PatisserieBackdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f9dfe6_0%,#f4cdd7_70%)]" />
      {/* Wall panels with a light moulding. */}
      <div className="absolute inset-x-[6%] top-[11%] bottom-[37%] grid grid-cols-3 gap-[4%]">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-[10px] border-2 border-white/60 shadow-[inset_0_0_0_7px_rgb(255_255_255/0.14),0_1px_0_rgb(190_120_140/0.25)]" />
        ))}
      </div>
      {/* Soft light falling on the wall behind the cake. */}
      <div className="absolute left-1/2 top-[4%] h-[70%] w-[90%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.7),rgb(255_255_255/0.25)_55%,transparent)]" />
      {/* Counter edge and marble top. */}
      <div className="absolute inset-x-0 top-[66%] h-[1.6%] bg-white/80 shadow-[0_2px_4px_rgb(140_70_90/0.18)]" />
      <div className="absolute inset-x-0 top-[67.6%] bottom-0 bg-[radial-gradient(120%_70%_at_30%_10%,rgb(255_255_255/0.9),transparent_60%),repeating-linear-gradient(115deg,transparent_0_38px,rgb(214_190_198/0.35)_39px,transparent_41px_90px),repeating-linear-gradient(70deg,transparent_0_60px,rgb(220_200_206/0.3)_61px,transparent_63px_130px),linear-gradient(#fbf6f7,#efe3e6)] shadow-[inset_0_10px_18px_-10px_rgb(120_60_80/0.35)]" />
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
