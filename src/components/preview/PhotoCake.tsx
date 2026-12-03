import { useId, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { lighten } from '../../lib/color'
import type { CakeDesign } from '../../types'
import { Defs } from './CakePreview'
import { makeTier, type TierGeom } from './geometry'
import { Ctx, Pop, type RenderCtx } from './parts'
import { TierBody, frontLayerItems, tierPalette } from './Tier'

/**
 * The photo the cake is built on, with each tier measured in image pixels (bottom tier first).
 * Fewer tiers are shown by hiding the upper ones; colours and decorations are drawn on top.
 */
const PHOTO = {
  src: 'cakes/round-3-tier.jpg',
  w: 768,
  h: 1150,
  tiers: [
    { x0: 207, x1: 564, top: 616, bottom: 803 },
    { x0: 259, x1: 515, top: 444, bottom: 614 },
    { x0: 298, x1: 479, top: 254, bottom: 441 },
  ],
  /** Seen almost straight on, from very slightly above. */
  tilt: 0.05,
}

/** Photo pixels per drawing unit, so decorations keep the sizes they have on the drawn cake. */
const F = 1.45

interface Props {
  design: CakeDesign
  className?: string
  title?: string
}

export function PhotoCake({ design, className, title = 'Preview of your cake' }: Props) {
  const raw = useId()
  const prefix = 'photo' + raw.replace(/[^a-zA-Z0-9]/g, '')
  const ctx = useMemo<RenderCtx>(() => ({ id: (n) => `${prefix}-${n}`, url: (n) => `url(#${prefix}-${n})`, animated: true }), [prefix])
  const n = Math.min(design.tiers, PHOTO.tiers.length)
  const src = `${import.meta.env.BASE_URL}${PHOTO.src}`

  const tiers: TierGeom[] = PHOTO.tiers.slice(0, n).map((t, i) => {
    const w = (t.x1 - t.x0) / F
    return makeTier('round', i, w, (t.bottom - t.top) / F, (t.x0 + t.x1) / 2 / F, t.top / F - (w / 2) * PHOTO.tilt, PHOTO.tilt, 0.01)
  })
  const fronts = tiers.map((g, i) => frontLayerItems(g, design, i === n - 1, tiers[i + 1]).sort((a, b) => a.y - b.y))

  const top = PHOTO.tiers[n - 1].top
  const vbTop = top - 210
  const vbBottom = 1045
  const vbH = vbBottom - vbTop
  const vbW = Math.max(560, vbH * 0.9)
  const vbX = 386 - vbW / 2

  return (
    <Ctx.Provider value={ctx}>
      <svg viewBox={`${vbX} ${vbTop} ${vbW} ${vbH}`} className={className} role="img" aria-label={title} style={{ mixBlendMode: 'multiply' }}>
        <Defs />
        <defs>
          {/* white where the photo is not pure-white background */}
          <filter id={`${prefix}-cutout`} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="-3.8 -12.9 -1.3 0 18  -3.8 -12.9 -1.3 0 18  -3.8 -12.9 -1.3 0 18  0 0 0 0 1" />
          </filter>
          <mask id={`${prefix}-cake`} maskUnits="userSpaceOnUse" x={0} y={0} width={PHOTO.w} height={PHOTO.h}>
            <image href={src} width={PHOTO.w} height={PHOTO.h} filter={`url(#${prefix}-cutout)`} />
          </mask>
        </defs>

        <rect x={vbX - 10} y={vbTop - 10} width={vbW + 20} height={vbH + 20} fill="#fff" />
        <image href={src} width={PHOTO.w} height={PHOTO.h} />
        {/* hide the tiers that are not ordered */}
        <rect x={0} y={0} width={PHOTO.w} height={top - 1} fill="#fff" />

        {/* tint each tier: the photo keeps its light and texture */}
        <g mask={`url(#${prefix}-cake)`}>
          {PHOTO.tiers.slice(0, n).map((t, i) => (
            <rect
              key={i}
              x={t.x0 - 2}
              y={t.top - 3}
              width={t.x1 - t.x0 + 4}
              height={t.bottom - t.top + 4}
              className="cake-paint"
              style={{ fill: lighten(tierPalette(design, i).side, 0.05), mixBlendMode: 'multiply' }}
            />
          ))}
          {/* a little more roundness, so colours do not look flat */}
          {PHOTO.tiers.slice(0, n).map((t, i) => (
            <rect key={`s${i}`} x={t.x0 - 2} y={t.top - 3} width={t.x1 - t.x0 + 4} height={t.bottom - t.top + 4} fill={ctx.url('shade-round')} opacity={0.55} />
          ))}
        </g>

        <g transform={`scale(${F})`}>
          {tiers.map((g, i) => (
            <TierBody key={`t${i}`} g={g} upper={tiers[i + 1]} design={design} isTop={i === n - 1} photo />
          ))}
          {[...fronts.keys()].reverse().map((i) => (
            <g key={`f${i}`} filter={ctx.url('cream')}>
              <AnimatePresence>{fronts[i].map((it) => (it.pop ? <Pop key={it.key}>{it.node}</Pop> : <g key={it.key}>{it.node}</g>))}</AnimatePresence>
            </g>
          ))}
        </g>
      </svg>
    </Ctx.Provider>
  )
}
