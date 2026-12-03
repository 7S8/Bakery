import { useId, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { seeded } from '../../lib/random'
import type { CakeDesign } from '../../types'
import { computeLayout, insideUnit, VIEW_H, VIEW_W, type CakeLayout } from './geometry'
import { Ctx, Pop, Sparkle, useRender, type RenderCtx } from './parts'
import { PhotoCake } from './PhotoCake'
import { TierBody, frontLayerItems, type LayerItem } from './Tier'

interface Props {
  design: CakeDesign
  /** Disable motion for thumbnails and print. */
  animated?: boolean
  className?: string
  title?: string
  /**
   * "fit" frames the cake tightly (default), "detail" zooms into the front of the
   * bottom tier — used for texture thumbnails — and "full" shows the whole canvas.
   */
  crop?: 'full' | 'fit' | 'detail'
}

/**
 * Live, layered SVG rendering of a cake design.
 * Purely a function of `design` — nothing is a static image.
 */
export function CakePreview({ design, animated = true, className, title = 'Preview of your cake', crop = 'fit' }: Props) {
  const rawId = useId()
  const prefix = 'cake' + rawId.replace(/[^a-zA-Z0-9]/g, '')
  const ctx = useMemo<RenderCtx>(
    () => ({ id: (n) => `${prefix}-${n}`, url: (n) => `url(#${prefix}-${n})`, animated }),
    [prefix, animated],
  )
  const layout = useMemo(() => computeLayout(design), [design.shape, design.size, design.tiers]) // eslint-disable-line react-hooks/exhaustive-deps
  const structureKey = `${design.shape}-${design.size}-${design.tiers}`

  // Round cakes are built on a real photo; other shapes and close-ups are drawn.
  if (design.shape === 'round' && crop !== 'detail') return <PhotoCake design={design} className={className} title={title} />

  const cake = <Cake layout={layout} design={design} animated={animated} />
  let viewBox = `0 0 ${VIEW_W} ${VIEW_H}`
  if (crop === 'fit') {
    const base = layout.tiers[0]
    const topTier = layout.tiers[layout.tiers.length - 1]
    const top = topTier.topY - (topTier.w / 2) * 0.3 - 74 + layout.offsetY
    const bottom = layout.standTop + 84 + layout.offsetY
    const halfW = Math.max(base.w * 0.64, 140) + 18
    viewBox = `${(base.cx - halfW).toFixed(1)} ${top.toFixed(1)} ${(halfW * 2).toFixed(1)} ${(bottom - top).toFixed(1)}`
  } else if (crop === 'detail') {
    const g = layout.tiers[0]
    const h = g.h + (g.w / 2) * 0.3 + 26
    const w = h * 1.45
    const x = g.front[0].x + g.w * 0.04
    const y = g.topY + layout.offsetY - 14
    viewBox = `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`
  }

  return (
    <Ctx.Provider value={ctx}>
      <svg viewBox={viewBox} preserveAspectRatio={crop === 'detail' ? 'xMidYMid slice' : 'xMidYMid meet'} className={className} role="img" aria-label={title}>
        <Defs />
        {animated ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.g
              key={structureKey}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.14 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              style={{ originX: 0.5, originY: 1 }}
            >
              {cake}
            </motion.g>
          </AnimatePresence>
        ) : (
          cake
        )}
      </svg>
    </Ctx.Provider>
  )
}

function Cake({ layout, design, animated }: { layout: CakeLayout; design: CakeDesign; animated: boolean }) {
  const { url } = useRender()
  const { tiers } = layout
  const n = tiers.length

  // Painter's algorithm: tier bodies bottom → top, then each tier's front layer top → bottom,
  // so things sitting at the front of a lower tier overlap the tiers above it.
  const fronts: LayerItem[][] = tiers.map((g, i) =>
    frontLayerItems(g, design, i === n - 1, tiers[i + 1]).sort((a, b) => a.y - b.y),
  )

  return (
    <g transform={`translate(0 ${layout.offsetY.toFixed(1)})`}>
      <Stand layout={layout} />
      {tiers.map((g, i) => {
        const body = <TierBody g={g} upper={tiers[i + 1]} design={design} isTop={i === n - 1} />
        return animated ? (
          <motion.g
            key={`tier-${i}`}
            initial={{ opacity: 0, y: -26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22, delay: 0.05 + i * 0.07 }}
          >
            {body}
          </motion.g>
        ) : (
          <g key={`tier-${i}`}>{body}</g>
        )
      })}
      {[...fronts.keys()].reverse().map((i) => (
        <g key={`front-${i}`} filter={url('cream')}>
          <AnimatePresence>
            {fronts[i].map((it) => (it.pop ? <Pop key={it.key}>{it.node}</Pop> : <g key={it.key}>{it.node}</g>))}
          </AnimatePresence>
        </g>
      ))}
      <AnimatePresence>{design.extras.includes('shimmer') && <Shimmer key="shimmer" layout={layout} />}</AnimatePresence>
    </g>
  )
}

function Shimmer({ layout }: { layout: CakeLayout }) {
  const rng = seeded(2024)
  const sparkles: { x: number; y: number; k: number; d: number }[] = []
  layout.tiers.forEach((g) => {
    for (let i = 0; i < 9; i++) {
      const t = rng()
      const p = g.front[Math.floor(t * (g.front.length - 1))]
      sparkles.push({ x: p.x, y: p.y + 4 + rng() * (g.h - 8), k: 0.5 + rng() * 0.7, d: rng() * 2.4 })
    }
    for (let i = 0; i < 5; i++) {
      const u = { x: rng() * 1.6 - 0.8, z: rng() * 1.6 - 0.8 }
      if (!insideUnit(g.shape, u)) continue
      const p = g.project(u)
      sparkles.push({ x: p.x, y: p.y, k: 0.5 + rng() * 0.6, d: rng() * 2.4 })
    }
  })
  return (
    <Pop>
      <g>
        {sparkles.map((s, i) => (
          <Sparkle key={i} x={s.x} y={s.y} k={s.k} delay={s.d} />
        ))}
      </g>
    </Pop>
  )
}

function Stand({ layout }: { layout: CakeLayout }) {
  const { url } = useRender()
  const base = layout.tiers[0]
  const cx = base.cx
  const y = layout.standTop
  const rx = Math.max(base.w * 0.64, 140)
  const ry = rx * 0.3
  return (
    <g>
      {/* table shadow */}
      <ellipse cx={cx} cy={y + 74} rx={rx * 0.62} ry={10} fill="#3a322c" opacity={0.14} />
      {/* foot */}
      <ellipse cx={cx} cy={y + 70} rx={56} ry={11} fill="#EEEAE4" />
      <path d={`M${cx - 56} ${y + 70} a56 11 0 0 0 112 0 v-4 a56 11 0 0 1 -112 0 z`} fill="#D8D1C7" />
      <ellipse cx={cx} cy={y + 66} rx={56} ry={11} fill="#FFFFFF" />
      {/* stem */}
      <path d={`M${cx - 15} ${y + 14} C ${cx - 10} ${y + 36} ${cx - 22} ${y + 60} ${cx - 24} ${y + 66} L ${cx + 24} ${y + 66} C ${cx + 22} ${y + 60} ${cx + 10} ${y + 36} ${cx + 15} ${y + 14} Z`} fill="#EAE5DE" />
      <path d={`M${cx - 15} ${y + 14} C ${cx - 10} ${y + 36} ${cx - 22} ${y + 60} ${cx - 24} ${y + 66} L ${cx - 12} ${y + 66} C ${cx - 8} ${y + 50} ${cx - 4} ${y + 30} ${cx - 6} ${y + 14} Z`} fill="#fff" opacity={0.9} />
      <path d={`M${cx + 15} ${y + 14} C ${cx + 10} ${y + 36} ${cx + 22} ${y + 60} ${cx + 24} ${y + 66} L ${cx + 16} ${y + 66} C ${cx + 14} ${y + 50} ${cx + 8} ${y + 30} ${cx + 9} ${y + 14} Z`} fill="#CFC6BA" />
      {/* plate */}
      <path d={`M${cx - rx} ${y + 2} a${rx} ${ry} 0 0 0 ${rx * 2} 0 v8 a${rx} ${ry} 0 0 1 ${-rx * 2} 0 z`} fill="#E2DCD3" />
      <path d={`M${cx - rx} ${y + 10} a${rx} ${ry} 0 0 0 ${rx * 2} 0`} fill="none" stroke="#CEC4B8" strokeWidth={1} />
      <ellipse cx={cx} cy={y + 2} rx={rx} ry={ry} fill="#FFFFFF" />
      <ellipse cx={cx} cy={y + 2} rx={rx - 7} ry={ry - 2.4} fill="none" stroke="#ECE7E0" strokeWidth={1.4} />
      {/* contact shadow under the cake */}
      <path
        d={(() => {
          const pts = base.top.map((p) => ({ x: p.x, y: p.y + base.h + 3 }))
          return 'M' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L') + 'Z'
        })()}
        fill="#2a211c"
        opacity={0.22}
        filter={url('shadow-blur')}
      />
    </g>
  )
}

export function Defs() {
  const { id } = useRender()
  return (
    <defs>
      {/* Piped cream: a soft bump from the shape's own silhouette, lit from the upper left. */}
      <filter id={id('cream')} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b" />
        <feDiffuseLighting in="b" surfaceScale="2.2" diffuseConstant="1" lightingColor="#fff" result="d">
          <feDistantLight azimuth="235" elevation="62" />
        </feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="0.42" k2="0.63" k3="0" k4="0" result="lit" />
        <feSpecularLighting in="b" surfaceScale="2.2" specularConstant="0.5" specularExponent="18" lightingColor="#fff" result="s">
          <feDistantLight azimuth="235" elevation="52" />
        </feSpecularLighting>
        <feComposite in="lit" in2="s" operator="arithmetic" k1="0" k2="1" k3="0.35" k4="0" result="g" />
        <feComposite in="g" in2="SourceAlpha" operator="in" />
      </filter>
      {/* Buttercream surface: faint spatula and scraper marks. */}
      <filter id={id('surface')} x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves="3" seed="3" result="n" />
        <feDiffuseLighting in="n" surfaceScale="0.9" diffuseConstant="1" lightingColor="#fff" result="d">
          <feDistantLight azimuth="250" elevation="70" />
        </feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="0.53" k2="0.5" k3="0" k4="0" result="lit" />
        <feComposite in="lit" in2="SourceGraphic" operator="in" />
      </filter>
      <filter id={id('shadow-blur')} x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="5" />
      </filter>
      <filter id={id('blur')} x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="3.5" />
      </filter>
      <linearGradient id={id('shade-round')} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#20160f" stopOpacity="0.32" />
        <stop offset="0.14" stopColor="#20160f" stopOpacity="0.08" />
        <stop offset="0.34" stopColor="#ffffff" stopOpacity="0.2" />
        <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.04" />
        <stop offset="0.8" stopColor="#20160f" stopOpacity="0.1" />
        <stop offset="1" stopColor="#20160f" stopOpacity="0.34" />
      </linearGradient>
      <linearGradient id={id('shade-square')} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#20160f" stopOpacity="0.3" />
        <stop offset="0.05" stopColor="#20160f" stopOpacity="0.06" />
        <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.12" />
        <stop offset="0.7" stopColor="#ffffff" stopOpacity="0.02" />
        <stop offset="0.95" stopColor="#20160f" stopOpacity="0.1" />
        <stop offset="1" stopColor="#20160f" stopOpacity="0.3" />
      </linearGradient>
      <linearGradient id={id('side-vert')} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="0.07" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.72" stopColor="#20160f" stopOpacity="0" />
        <stop offset="1" stopColor="#20160f" stopOpacity="0.16" />
      </linearGradient>
      <filter id={id('grain')} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 1.4 -0.45" />
      </filter>
      <linearGradient id={id('gloss')} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0.22" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.29" stopColor="#fff" stopOpacity="0.42" />
        <stop offset="0.33" stopColor="#fff" stopOpacity="0.1" />
        <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={id('top-shine')} cx="0.42" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
        <stop offset="0.6" stopColor="#fff" stopOpacity="0.06" />
        <stop offset="1" stopColor="#20160f" stopOpacity="0.08" />
      </radialGradient>
      <radialGradient id={id('top-gloss')} cx="0.35" cy="0.3" r="0.3">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id('sphere')} cx="0.35" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#fff" stopOpacity="0.05" />
        <stop offset="1" stopColor="#20160f" stopOpacity="0.35" />
      </radialGradient>
      <radialGradient id={id('sphere-soft')} cx="0.38" cy="0.32" r="0.75">
        <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#20160f" stopOpacity="0.16" />
      </radialGradient>
      <linearGradient id={id('gold')} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#F7E2A6" />
        <stop offset="0.45" stopColor="#D4AF6A" />
        <stop offset="0.7" stopColor="#F3D88F" />
        <stop offset="1" stopColor="#A9823F" />
      </linearGradient>
      <linearGradient id={id('pink-gloss')} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#F9B8C8" />
        <stop offset="1" stopColor="#E07894" />
      </linearGradient>
      <radialGradient id={id('flame')} cx="0.5" cy="0.75" r="0.7">
        <stop offset="0" stopColor="#FFF4B8" />
        <stop offset="0.55" stopColor="#FFC24A" />
        <stop offset="1" stopColor="#FF7A3D" />
      </radialGradient>
      <radialGradient id={id('glow')}>
        <stop offset="0" stopColor="#FFD77A" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FFD77A" stopOpacity="0" />
      </radialGradient>
      <pattern id={id('stripes')} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <rect width="2.4" height="6" fill="#fff" opacity="0.85" />
      </pattern>
    </defs>
  )
}
