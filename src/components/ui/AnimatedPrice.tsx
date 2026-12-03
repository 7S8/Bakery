import { animate, useMotionValue, useTransform, motion } from 'framer-motion'
import { useEffect } from 'react'
import { formatPrice } from '../../lib/format'

/** A price that counts smoothly to its new value. */
export function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const mv = useMotionValue(value)
  const text = useTransform(mv, (v) => formatPrice(Math.round(v * 100) / 100))
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.5, ease: 'easeOut' })
    return () => controls.stop()
  }, [mv, value])
  return (
    <motion.span className={className} aria-live="polite" aria-label={formatPrice(value)}>
      {text}
    </motion.span>
  )
}
