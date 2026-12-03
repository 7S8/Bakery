import { useId, useState } from 'react'
import type { FlavorId } from '../../types'
import { FillingMacro } from './FillingMacro'

/**
 * A square photo of the filling from public/fillings/<flavor>.jpg, with rounded corners.
 * It keeps its square shape inside any box. Without a photo, a drawn close-up is shown.
 */
export function FillingPhoto(props: { flavor: FlavorId; className?: string; decorative?: boolean; radius?: number; cover?: boolean }) {
  return <Inner key={props.flavor} {...props} />
}

function Inner({ flavor, className, decorative, radius = 22, cover = false }: { flavor: FlavorId; className?: string; decorative?: boolean; radius?: number; cover?: boolean }) {
  const [missing, setMissing] = useState(false)
  const clip = `fp${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      preserveAspectRatio={cover ? 'xMidYMid slice' : 'xMidYMid meet'}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'Close-up of the filling layers' })}
    >
      <clipPath id={clip}>
        <rect width="400" height="400" rx={radius} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {missing ? (
          <FillingMacro flavor={flavor} decorative nested />
        ) : (
          <image
            href={`${import.meta.env.BASE_URL}fillings/${flavor}.jpg`}
            width="400"
            height="400"
            preserveAspectRatio="xMidYMid slice"
            onError={() => setMissing(true)}
          />
        )}
      </g>
    </svg>
  )
}
