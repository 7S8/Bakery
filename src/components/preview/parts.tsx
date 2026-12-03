/**
 * Small, reusable SVG illustrations drawn in local coordinates around (0, 0).
 * The origin is the point where the item touches the cake surface.
 */
import { createContext, useContext, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { darken, lighten, luminance } from '../../lib/color'

export interface RenderCtx {
  id: (name: string) => string
  url: (name: string) => string
  animated: boolean
}

export const Ctx = createContext<RenderCtx>({ id: (n) => n, url: (n) => `url(#${n})`, animated: false })
export const useRender = () => useContext(Ctx)

const at = (x: number, y: number, k: number, rotate = 0) =>
  `translate(${x.toFixed(2)} ${y.toFixed(2)})${rotate ? ` rotate(${rotate.toFixed(1)})` : ''} scale(${k.toFixed(3)})`

/** Entrance / exit animation for decorations. */
export function Pop({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const { animated } = useRender()
  if (!animated) return <g>{children}</g>
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.3, y: -12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.3, y: -8, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 22, delay }}
    >
      {children}
    </motion.g>
  )
}

/* ---------------- fruit ---------------- */

export function Cherry({ x, y, k, flip = false }: { x: number; y: number; k: number; flip?: boolean }) {
  const { url } = useRender()
  return (
    <g transform={at(x, y, k) + (flip ? ' scale(-1 1)' : '')}>
      <ellipse cx={0.5} cy={0.5} rx={7} ry={2.2} fill="#2a211c" opacity={0.18} />
      <path d="M0 -11.5 C 1 -17 3.5 -23 9.5 -27" stroke="#5B3A1E" strokeWidth={1.5} fill="none" strokeLinecap="round" />
      <path d="M9.5 -27 c 2 -1 4 -1 5.5 0.5 c -2 1.2 -4 1.2 -5.5 -0.5z" fill="#7E9B63" />
      <circle cx={0} cy={-6.8} r={7} fill="#B3122E" />
      <circle cx={0} cy={-6.8} r={7} fill={url('sphere')} />
      <ellipse cx={-2.5} cy={-9.4} rx={2.3} ry={1.4} fill="#fff" opacity={0.8} transform="rotate(-35 -2.5 -9.4)" />
    </g>
  )
}

export function Strawberry({ x, y, k, rotate = 0 }: { x: number; y: number; k: number; rotate?: number }) {
  const { url } = useRender()
  const seeds = [
    [-4, -15], [1, -17], [5, -12], [0, -11], [-5, -9], [3, -6], [-2, -5], [6, -17], [-7, -14], [7, -8], [-1, -20], [4, -20],
  ]
  return (
    <g transform={at(x, y, k, rotate)}>
      <ellipse cx={0} cy={0.5} rx={9} ry={2.6} fill="#2a211c" opacity={0.2} />
      <path d="M0 -25 C 9.5 -23 12.5 -11 9 -3 C 6 1.5 -6 1.5 -9 -3 C -12.5 -11 -9.5 -23 0 -25 Z" fill="#B3152B" />
      <path d="M0 -25 C 9.5 -23 12.5 -11 9 -3 C 6 1.5 -6 1.5 -9 -3 C -12.5 -11 -9.5 -23 0 -25 Z" fill={url('sphere')} />
      {seeds.map(([sx, sy], i) => (
        <g key={i}>
          <ellipse cx={sx} cy={sy} rx={0.9} ry={1.3} fill="#7A0D1C" opacity={0.6} />
          <ellipse cx={sx} cy={sy + 0.2} rx={0.45} ry={0.7} fill="#E9C56A" />
        </g>
      ))}
      <path d="M-9 -1 C -6 -5 -4 -4 -3 -7 C -1 -3 1 -3 3 -7 C 4 -4 6 -5 9 -1 C 5 1 2 0 0 2 C -2 0 -5 1 -9 -1 Z" fill="#3F6B2E" />
      <path d="M-1 1 C 0 3 1 4 1.5 6" stroke="#3F6B2E" strokeWidth={1.4} strokeLinecap="round" fill="none" transform="rotate(180 0 1)" />
    </g>
  )
}

const MACARON_COLORS = ['#F4AFC0', '#CFE0B4', '#D8C8EE']

export function Macaron({ x, y, k, i = 0, rotate = 0 }: { x: number; y: number; k: number; i?: number; rotate?: number }) {
  const c = MACARON_COLORS[i % MACARON_COLORS.length]
  return (
    <g transform={at(x, y, k, rotate)}>
      <ellipse cx={0} cy={0.5} rx={13} ry={3} fill="#2a211c" opacity={0.16} />
      <path d="M-12 -2 C -12 2 12 2 12 -2 L 12 -6 L -12 -6 Z" fill={darken(c, 0.12)} />
      <path d="M-12.5 -6 h25" stroke={darken(c, 0.2)} strokeWidth={1.6} strokeDasharray="1.4 1.1" />
      <rect x={-11} y={-10} width={22} height={4} rx={2} fill="#FFF6EA" />
      <path d="M-12.5 -10 h25" stroke={darken(c, 0.2)} strokeWidth={1.6} strokeDasharray="1.4 1.1" />
      <path d="M-12 -10 C -12 -20 12 -20 12 -10 Z" fill={c} />
      <path d="M-7 -14 C -4 -17 3 -17 6 -15" stroke="#fff" strokeWidth={1.4} opacity={0.6} fill="none" strokeLinecap="round" />
    </g>
  )
}

/* ---------------- flowers ---------------- */

export function Rose({ x, y, r, color, leaves = true, rotate = 0 }: { x: number; y: number; r: number; color: string; leaves?: boolean; rotate?: number }) {
  const { url } = useRender()
  const line = darken(color, 0.26)
  const leaf = '#93AE88'
  return (
    <g transform={at(x, y, r / 10, rotate)}>
      {leaves && (
        <>
          <path d="M6 2 C 14 -2 20 2 22 6 C 16 9 10 8 6 2 Z" fill={leaf} stroke={darken(leaf, 0.2)} strokeWidth={0.5} />
          <path d="M-6 3 C -13 1 -19 5 -20 10 C -14 11 -9 9 -6 3 Z" fill={lighten(leaf, 0.1)} stroke={darken(leaf, 0.2)} strokeWidth={0.5} />
        </>
      )}
      <ellipse cx={0} cy={1.2} rx={10.6} ry={9.4} fill={darken(color, 0.12)} />
      <ellipse cx={0} cy={0} rx={10} ry={9} fill={color} />
      <g fill="none" stroke={line} strokeWidth={0.9} strokeLinecap="round" opacity={0.85}>
        <path d="M-8 2 A 8 7 0 0 0 7 4.5" />
        <path d="M7.5 -1 A 7 6.5 0 0 0 -4 -6.5" />
        <path d="M-5.5 1 A 5.2 4.8 0 0 1 4.5 -3" />
        <path d="M4.8 0.5 A 4.4 4 0 0 1 -3 3.2" />
        <path d="M-2.2 0 A 2.4 2.2 0 0 1 2.4 -0.6 A 1.6 1.4 0 0 1 -0.6 1.2" />
      </g>
      <ellipse cx={0} cy={0} rx={10} ry={9} fill={url('sphere-soft')} />
    </g>
  )
}

/* ---------------- ribbon & bow ---------------- */

export function Bow({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  const dark = darken(color, 0.22)
  const light = lighten(color, 0.35)
  return (
    <g transform={at(x, y, k)}>
      <path d="M-2 2 L-11 24 L-6.5 21.5 L-4 26 L3 4 Z" fill={darken(color, 0.08)} stroke={dark} strokeWidth={0.6} />
      <path d="M2 2 L12 23 L7 21 L5 25.5 L-2 4 Z" fill={darken(color, 0.04)} stroke={dark} strokeWidth={0.6} />
      <path d="M0 0 C -9 -13 -25 -12 -24 -1 C -24 9 -9 11 0 0 Z" fill={color} stroke={dark} strokeWidth={0.7} />
      <path d="M0 0 C 9 -13 25 -12 24 -1 C 24 9 9 11 0 0 Z" fill={color} stroke={dark} strokeWidth={0.7} />
      <path d="M-4 -1 C -10 -6 -17 -6 -19 -2" stroke={dark} strokeWidth={0.8} fill="none" opacity={0.6} />
      <path d="M4 -1 C 10 -6 17 -6 19 -2" stroke={dark} strokeWidth={0.8} fill="none" opacity={0.6} />
      <path d="M-20 -6 C -16 -9 -11 -9 -7 -6" stroke={light} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M8 -6 C 12 -9 17 -9 20 -6" stroke={light} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.8} />
      <rect x={-4.5} y={-5.5} width={9} height={11} rx={3.5} fill={darken(color, 0.06)} stroke={dark} strokeWidth={0.7} />
      <path d="M-2 -3 v6" stroke={light} strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
    </g>
  )
}

/* ---------------- butterflies ---------------- */

export function Butterfly({ x, y, k, color, rotate = 0 }: { x: number; y: number; k: number; color: string; rotate?: number }) {
  const { url } = useRender()
  const isGold = color.toLowerCase() === '#d4af6a'
  const fill = isGold ? url('gold') : color
  const edge = darken(color, 0.3)
  const wing = (
    <>
      <path d="M0 0 C -5 -13 -19 -17 -18 -5 C -17 1 -8 3 0 0 Z" fill={fill} stroke={edge} strokeWidth={0.6} />
      <path d="M0 0.5 C -9 2 -14 11 -7 13 C -3 13.5 0 7 0 0.5 Z" fill={fill} stroke={edge} strokeWidth={0.6} />
      <path d="M-3 -2 C -7 -7 -12 -10 -15 -6" stroke={lighten(color, 0.5)} strokeWidth={0.7} fill="none" opacity={0.8} />
      <circle cx={-11} cy={-8} r={1.6} fill={lighten(color, 0.55)} opacity={0.8} />
    </>
  )
  return (
    <g transform={at(x, y, k, rotate)}>
      <g transform="scale(0.82 1)">{wing}</g>
      <g transform="scale(-1 1)">{wing}</g>
      <ellipse cx={0} cy={1} rx={1.3} ry={6.5} fill={darken(color, 0.55)} />
      <path d="M0 -5 C -1 -9 -3 -11 -4.5 -12 M0 -5 C 1 -9 3 -11 4.5 -12" stroke={darken(color, 0.55)} strokeWidth={0.6} fill="none" />
    </g>
  )
}

/* ---------------- candles ---------------- */

function Flame({ y }: { y: number }) {
  const { url, animated } = useRender()
  return (
    <g transform={`translate(0 ${y})`}>
      <circle cx={0} cy={-6} r={11} fill={url('glow')} />
      <g className={animated ? 'flame' : undefined}>
        <path d="M0 -15 C 4.5 -9 4.5 -3 0 0 C -4.5 -3 -4.5 -9 0 -15 Z" fill={url('flame')} />
        <path d="M0 -8 C 1.6 -5.5 1.6 -2.5 0 -1 C -1.6 -2.5 -1.6 -5.5 0 -8 Z" fill="#fff8d6" />
      </g>
    </g>
  )
}

const CANDLE_COLORS = ['#F4A9BC', '#A9CBEB', '#F5D98B', '#B9DFC6', '#CDB8EA']

export function Candle({ x, y, k, i, type }: { x: number; y: number; k: number; i: number; type: 'classic' | 'gold' }) {
  const { url } = useRender()
  if (type === 'gold') {
    return (
      <g transform={at(x, y, k)}>
        <ellipse cx={0} cy={0.5} rx={4} ry={1.4} fill="#2a211c" opacity={0.2} />
        <path d="M-2.4 0 L-1.6 -52 L1.6 -52 L2.4 0 Z" fill={url('gold')} />
        <path d="M-0.8 -2 L-0.4 -50" stroke="#fff" strokeWidth={0.7} opacity={0.6} />
        <path d="M0 -52 v-4" stroke="#3a2a22" strokeWidth={0.9} />
        <Flame y={-55} />
      </g>
    )
  }
  const color = CANDLE_COLORS[i % CANDLE_COLORS.length]
  return (
    <g transform={at(x, y, k)}>
      <ellipse cx={0} cy={0.5} rx={4.5} ry={1.5} fill="#2a211c" opacity={0.2} />
      <rect x={-2.7} y={-38} width={5.4} height={38} rx={1.4} fill={color} />
      <rect x={-2.7} y={-38} width={5.4} height={38} rx={1.4} fill={url('stripes')} />
      <rect x={-2.7} y={-38} width={2} height={38} rx={1} fill="#fff" opacity={0.25} />
      <path d="M0 -38 v-4" stroke="#3a2a22" strokeWidth={0.9} />
      <Flame y={-41} />
    </g>
  )
}

export function NumberCandle({ x, y, k, digit }: { x: number; y: number; k: number; digit: string }) {
  const { url } = useRender()
  return (
    <g transform={at(x, y, k)}>
      <ellipse cx={0} cy={0.5} rx={12} ry={2.6} fill="#2a211c" opacity={0.18} />
      <text
        x={0}
        y={0}
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', serif"
        fontWeight={700}
        fontSize={54}
        fill={url('gold')}
        stroke="#9C7A3C"
        strokeWidth={0.8}
        paintOrder="stroke"
        style={{ letterSpacing: 0 }}
      >
        {digit}
      </text>
      <path d="M0 -36 v-4" stroke="#3a2a22" strokeWidth={0.9} />
      <Flame y={-39} />
    </g>
  )
}

/* ---------------- toppers & sparkle ---------------- */

export function HeartTopper({ x, y, k }: { x: number; y: number; k: number }) {
  const { url } = useRender()
  return (
    <g transform={at(x, y, k)}>
      <path d="M-7 0 L-6 -46 M7 0 L6 -46" stroke={url('gold')} strokeWidth={1.8} strokeLinecap="round" />
      <path
        d="M0 -40 C -26 -54 -26 -82 -9 -84 C -4 -84.5 -1 -81 0 -77 C 1 -81 4 -84.5 9 -84 C 26 -82 26 -54 0 -40 Z"
        fill="none"
        stroke={url('gold')}
        strokeWidth={4.2}
        strokeLinejoin="round"
      />
      <path d="M-14 -74 C -15 -79 -12 -81 -9 -81" stroke="#fff" strokeWidth={1.2} opacity={0.7} fill="none" strokeLinecap="round" />
    </g>
  )
}

export function Sparkler({ x, y, k }: { x: number; y: number; k: number }) {
  const { url, animated } = useRender()
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2
    const r1 = 4
    const r2 = 9 + ((i * 7) % 5) * 2.2
    return { x1: Math.cos(a) * r1, y1: Math.sin(a) * r1, x2: Math.cos(a) * r2, y2: Math.sin(a) * r2, d: (i % 5) * 0.3 }
  })
  return (
    <g transform={at(x, y, k)}>
      <path d="M0 0 L0 -58" stroke="#8a8f99" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M0 -30 L0 -58" stroke="#5d5f66" strokeWidth={2.6} strokeLinecap="round" />
      <g transform="translate(0 -60)">
        <circle r={16} fill={url('glow')} />
        {rays.map(({ d: delay, ...r }, i) => (
          <line
            key={i}
            {...r}
            stroke={i % 3 ? '#FFE7A3' : '#fff'}
            strokeWidth={1.1}
            strokeLinecap="round"
            className={animated ? 'twinkle' : undefined}
            style={animated ? { animationDelay: `${delay}s`, animationDuration: '0.9s' } : undefined}
          />
        ))}
        <circle r={3} fill="#fff" />
      </g>
    </g>
  )
}

export function Sparkle({ x, y, k, delay = 0 }: { x: number; y: number; k: number; delay?: number }) {
  const { animated } = useRender()
  return (
    <path
      transform={at(x, y, k)}
      d="M0 -4 L0.9 -0.9 L4 0 L0.9 0.9 L0 4 L-0.9 0.9 L-4 0 L-0.9 -0.9 Z"
      fill="#fff"
      className={animated ? 'twinkle' : undefined}
      style={animated ? { animationDelay: `${delay}s` } : undefined}
    />
  )
}

/** Picks a legible outline colour for text drawn on top of `bg`. */
export const textShadowFor = (bg: string, fg: string) => (Math.abs(luminance(bg) - luminance(fg)) < 0.25 ? darken(fg, 0.4) : 'none')
