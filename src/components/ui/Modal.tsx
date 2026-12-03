import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useT } from '../../i18n'

interface Props {
  open: boolean
  onClose: () => void
  children: ReactNode
  label: string
  variant?: 'center' | 'drawer'
}

/** Accessible overlay used for the confirmation and the order history. */
export function Modal({ open, onClose, children, label, variant = 'center' }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink-900/30 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            initial={variant === 'drawer' ? { x: '100%' } : { opacity: 0, y: 30, scale: 0.97 }}
            animate={variant === 'drawer' ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={variant === 'drawer' ? { x: '100%' } : { opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className={
              variant === 'drawer'
                ? 'absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream-100 shadow-2xl'
                : 'absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto rounded-t-[2rem] bg-cream-100 shadow-2xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl'
            }
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  const t = useT()
  return (
    <button type="button" onClick={onClick} aria-label={t('Close')} className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-700 shadow-soft transition hover:text-accent-500">
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
        <path d="M5 5l10 10M15 5L5 15" />
      </svg>
    </button>
  )
}
