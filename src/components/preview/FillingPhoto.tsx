import { useState } from 'react'
import type { FlavorId } from '../../types'
import { FillingMacro } from './FillingMacro'

/**
 * A photo of the filling from public/fillings/<flavor>.jpg.
 * Until a photo is added, a drawn close-up is shown instead.
 */
export function FillingPhoto({ flavor, className, decorative }: { flavor: FlavorId; className?: string; decorative?: boolean }) {
  return <Inner key={flavor} flavor={flavor} className={className} decorative={decorative} />
}

function Inner({ flavor, className, decorative }: { flavor: FlavorId; className?: string; decorative?: boolean }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <FillingMacro flavor={flavor} className={className} decorative={decorative} />
  return (
    <img
      src={`${import.meta.env.BASE_URL}fillings/${flavor}.jpg`}
      alt={decorative ? '' : 'Close-up of the filling layers'}
      className={`${className ?? ''} object-cover`}
      onError={() => setMissing(true)}
      loading="lazy"
    />
  )
}
