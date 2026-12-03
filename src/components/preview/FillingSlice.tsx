import { useId, type ReactNode } from 'react'
import { FILLING_LAYERS, type FillingLayer } from '../../data/fillings'
import { darken, lighten } from '../../lib/color'
import { seeded } from '../../lib/random'
import type { CakeDesign } from '../../types'
import { tierPalette } from './Tier'

/** Geometry of the slice (viewBox 0 0 260 200). */
const X0 = 38
const X1 = 178
const TOP = 66
const BOT = 168
const DX = 38
const DY = -22
const COAT = 5

interface Props {
  design: CakeDesign
  className?: string
  /** Cheaper rendering for small thumbnails. */
  detail?: 'full' | 'thumb'
}

/**
 * A realistic cut slice showing the layers of the chosen filling,
 * wrapped in the customer's chosen icing colour and coating.
 */
export function FillingSlice({ design, className, detail = 'full' }: Props) {
  const raw = useId()
  const id = (n: string) => `slice${raw.replace(/[^a-zA-Z0-9]/g, '')}-${n}`
  const layers = FILLING_LAYERS[design.flavor] ?? FILLING_LAYERS['vanilla-berries']
  const pal = tierPalette(design, 0)
  const coat = pal.coated ? design.coatingColor : design.tierColors[0]
  const topColor = pal.top
  const thumb = detail === 'thumb'

  // Layer tops, bottom → top, inside the frosting coat.
  const innerTop = TOP + COAT
  const total = layers.reduce((s, l) => s + l.h, 0)
  const tops: number[] = []
  let y = BOT
  for (const l of layers) {
    y -= ((BOT - innerTop) * l.h) / total
    tops.push(y)
  }

  const wave = (yy: number, i: number, amp: number) => {
    const pts: string[] = []
    for (let x = X0; x <= X1 - COAT; x += 5) pts.push(`${x} ${(yy + Math.sin(x * 0.07 + i * 1.7) * amp).toFixed(2)}`)
    return pts
  }

  return (
    <svg viewBox="0 0 260 200" className={className} {...(thumb ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'Cross-section of the filling' })}>
      <defs>
        <clipPath id={id('face')}>
          <rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} />
        </clipPath>
        <linearGradient id={id('side')} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#20160f" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={id('face-light')} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#20160f" stopOpacity="0.12" />
        </linearGradient>
        <filter id={id('soft')}>
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* plate & shadow */}
      <ellipse cx={128} cy={180} rx={118} ry={16} fill="#FFFFFF" />
      <ellipse cx={128} cy={181.5} rx={118} ry={16} fill="none" stroke="#DED7CD" strokeWidth={1.2} />
      <path d={`M${X0 - 2} ${BOT + 2} L${X1 + DX + 4} ${BOT + DY + 4} L${X1 + DX + 4} ${BOT + 6} L${X0} ${BOT + 8} Z`} fill="#20160f" opacity={0.18} filter={`url(#${id('soft')})`} />

      {/* outer, frosted side */}
      <path d={`M${X1} ${TOP} L${X1 + DX} ${TOP + DY} L${X1 + DX} ${BOT + DY} L${X1} ${BOT} Z`} fill={coat} />
      <path d={`M${X1} ${TOP} L${X1 + DX} ${TOP + DY} L${X1 + DX} ${BOT + DY} L${X1} ${BOT} Z`} fill={`url(#${id('side')})`} />
      {design.coating === 'drip' && (
        <path
          d={`M${X1} ${TOP} L${X1 + DX} ${TOP + DY} L${X1 + DX} ${TOP + DY + 12} C ${X1 + DX - 4} ${TOP + DY + 30} ${X1 + DX - 9} ${TOP + DY + 30} ${X1 + DX - 10} ${TOP + DY + 14} C ${X1 + 18} ${TOP + 2} ${X1 + 14} ${TOP + 40} ${X1 + 9} ${TOP + 30} C ${X1 + 6} ${TOP + 18} ${X1 + 2} ${TOP + 16} ${X1} ${TOP + 14} Z`}
          fill={design.coatingColor}
        />
      )}

      {/* top */}
      <path d={`M${X0} ${TOP} L${X1} ${TOP} L${X1 + DX} ${TOP + DY} L${X0 + DX} ${TOP + DY} Z`} fill={lighten(topColor, 0.08)} />
      <path d={`M${X0} ${TOP} L${X1} ${TOP}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} />

      {/* cut face */}
      <g clipPath={`url(#${id('face')})`}>
        <rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} fill={design.coating === 'drip' ? design.coatingColor : coat} />
        {[...layers.keys()].reverse().map((i) => (
          <Layer key={i} layer={layers[i]} i={i} top={tops[i]} bottom={i === 0 ? BOT : tops[i - 1]} wave={wave} thumb={thumb} />
        ))}
        {/* outer coat seen in section, on the right */}
        <rect x={X1 - COAT} y={TOP} width={COAT} height={BOT - TOP} fill={coat} />
        <rect x={X0} y={TOP} width={X1 - X0} height={COAT} fill={design.coating === 'none' ? coat : design.coatingColor} />
        <rect x={X0} y={TOP} width={X1 - X0} height={BOT - TOP} fill={`url(#${id('face-light')})`} />
      </g>

      {/* piping along the top edge */}
      {design.borderTop !== 'none' &&
        Array.from({ length: 15 }, (_, i) => {
          const x = X1 + (DX * (i + 0.5)) / 15
          const yy = TOP + (DY * (i + 0.5)) / 15
          return <circle key={i} cx={x} cy={yy - 2} r={3} fill={design.pipingColor} stroke={darken(design.pipingColor, 0.12)} strokeWidth={0.4} />
        })}
    </svg>
  )
}

function Layer({
  layer,
  i,
  top,
  bottom,
  wave,
  thumb,
}: {
  layer: FillingLayer
  i: number
  top: number
  bottom: number
  wave: (y: number, i: number, amp: number) => string[]
  thumb: boolean
}) {
  const amp = layer.kind === 'cream' || layer.kind === 'custard' ? 1.3 : layer.kind === 'pastry' || layer.kind === 'honey' ? 0.6 : 0.8
  const edge = wave(top, i, amp)
  const d = `M${X0} ${BOT} L${edge.join(' L')} L${X1} ${top} L${X1} ${BOT} Z`
  const rng = seeded(31 + i * 17 + layer.kind.length)
  const h = bottom - top
  const marks: ReactNode[] = []
  const n = thumb ? 0 : Math.round(((X1 - X0) * h) / 26)

  if (layer.kind === 'sponge' || layer.kind === 'honey') {
    for (let k = 0; k < n; k++) {
      const x = X0 + rng() * (X1 - X0)
      const yy = top + 1.5 + rng() * Math.max(0, h - 3)
      const r = 0.5 + rng() * (layer.kind === 'honey' ? 0.7 : 1.4)
      marks.push(<ellipse key={k} cx={x} cy={yy} rx={r * 1.3} ry={r} fill={darken(layer.color, 0.3)} opacity={0.35} />)
      if (k % 3 === 0) marks.push(<circle key={`l${k}`} cx={x + 1.5} cy={yy - 1} r={r * 0.6} fill={lighten(layer.color, 0.3)} opacity={0.4} />)
    }
  } else if (layer.kind === 'crunch') {
    for (let k = 0; k < n * 1.5; k++) {
      const x = X0 + rng() * (X1 - X0)
      const yy = top + 1 + rng() * Math.max(0, h - 2)
      marks.push(<circle key={k} cx={x} cy={yy} r={0.5 + rng() * 0.9} fill={k % 2 ? darken(layer.color, 0.35) : lighten(layer.color, 0.35)} opacity={0.8} />)
    }
  } else if (layer.kind === 'pastry') {
    for (let k = 1; k < 4; k++) {
      const yy = top + (h * k) / 4
      marks.push(<path key={k} d={`M${wave(yy, i + k, 0.5).join(' L')}`} stroke={darken(layer.color, 0.25)} strokeWidth={0.5} opacity={0.6} fill="none" />)
    }
  }

  const glossy = layer.kind === 'jelly' || layer.kind === 'caramel'
  return (
    <g>
      <path d={d} fill={layer.color} />
      {marks}
      {glossy && <path d={`M${wave(top + 1.2, i, amp * 0.8).join(' L')}`} stroke="#fff" strokeWidth={0.9} opacity={0.35} fill="none" />}
      <path d={`M${edge.join(' L')}`} stroke={darken(layer.color, 0.12)} strokeWidth={0.5} opacity={0.5} fill="none" />
    </g>
  )
}
