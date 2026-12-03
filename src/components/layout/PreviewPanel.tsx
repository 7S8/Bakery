import { AnimatePresence, motion } from 'framer-motion'
import { EXTRAS, SIZES } from '../../data/options'
import { servingsFor } from '../../lib/pricing'
import type { CakeDesign } from '../../types'
import { CakePreview } from '../preview/CakePreview'
import { AnimatedPrice } from '../ui/AnimatedPrice'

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
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-blush-100 bg-[radial-gradient(120%_80%_at_50%_15%,#fff_0%,#fdf3f5_45%,#fbe4e8_100%)] shadow-soft">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3 sm:p-4">
        <span className="flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cocoa-500 backdrop-blur">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-raspberry-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-raspberry-500" />
          </span>
          Live preview
        </span>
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
        <CakePreview design={design} className="absolute inset-0 h-full w-full" />
      </div>

      <div className="relative z-10 flex items-end justify-between gap-3 p-3 sm:p-4">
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
        <div className="hidden shrink-0 rounded-2xl bg-white/90 px-4 py-2 text-right shadow-soft backdrop-blur lg:block">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-cocoa-500">Total</span>
          <AnimatedPrice value={total} className="font-display text-3xl font-semibold tabular-nums text-raspberry-600" />
        </div>
      </div>
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-block whitespace-nowrap rounded-full bg-white/85 px-2.5 py-1 text-xs text-cocoa-700 backdrop-blur">{children}</span>
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-cocoa-700 shadow-soft backdrop-blur transition hover:text-raspberry-500 disabled:opacity-40"
    >
      <svg viewBox="0 0 22 22" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  )
}
