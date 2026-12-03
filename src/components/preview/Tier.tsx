import type { ReactNode } from 'react'
import { AnimatePresence } from 'framer-motion'
import { INSCRIPTION_FONTS, SPONGE_COLORS, SPRINKLE_PALETTES } from '../../data/options'
import { darken, lighten, luminance } from '../../lib/color'
import { candleDigits } from '../../lib/pricing'
import { seeded } from '../../lib/random'
import type { BorderStyleId, CakeDesign } from '../../types'
import {
  bandPath,
  insideUnit,
  resample,
  rimPoint,
  shift,
  toPath,
  unitOutline,
  type Pt,
  type Sample,
  type TierGeom,
  type UnitPt,
} from './geometry'
import {
  Bow,
  Butterfly,
  Candle,
  Cherry,
  HeartTopper,
  Macaron,
  NumberCandle,
  Pop,
  Rose,
  Sparkler,
  Strawberry,
  useRender,
} from './parts'

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const has = (d: CakeDesign, id: CakeDesign['decorations'][number]) => d.decorations.includes(id)

export interface LayerItem {
  key: string
  y: number
  node: ReactNode
  pop?: boolean
}

/* ------------------------------------------------------------------ */
/* Colours                                                             */
/* ------------------------------------------------------------------ */

export function tierPalette(design: CakeDesign, index: number) {
  const base = design.tierColors[index]
  const coated = design.coating === 'ganache' || design.coating === 'cream'
  const semiNaked = design.frosting === 'semi-naked' && !coated
  return {
    base,
    coated,
    semiNaked,
    sponge: SPONGE_COLORS[design.flavor] ?? '#F1D9A7',
    side: coated ? design.coatingColor : semiNaked ? (SPONGE_COLORS[design.flavor] ?? '#F1D9A7') : base,
    top: design.coating !== 'none' ? design.coatingColor : semiNaked ? lighten(base, 0.25) : base,
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Part of a chain between two arc-length fractions. */
function subChain(chain: Pt[], t0: number, t1: number): Pt[] {
  const a = Math.floor(clamp(t0, 0, 1) * (chain.length - 1))
  const b = Math.ceil(clamp(t1, 0, 1) * (chain.length - 1))
  return chain.slice(a, Math.max(a + 2, b + 1))
}

/** Point at an arc-length fraction of a chain. */
function pointAt(chain: Pt[], t: number): Pt {
  const s = resample(chain, 2)
  return s[Math.round(clamp(t, 0, 1) * (s.length - 1))]
}

/** Moves a unit point towards the centre until it sits comfortably inside the outline. */
function fitInside(shape: TierGeom['shape'], p: UnitPt, margin = 1.15): UnitPt {
  let q = p
  for (let i = 0; i < 20 && !insideUnit(shape, { x: q.x * margin, z: q.z * margin }); i++) q = { x: q.x * 0.92, z: q.z * 0.92 }
  return q
}

const sizeK = (g: TierGeom, min = 0.62, max = 1.12) => clamp(g.u, min, max)

/* ------------------------------------------------------------------ */
/* Piping                                                              */
/* ------------------------------------------------------------------ */

const borderSpacing: Record<Exclude<BorderStyleId, 'none'>, number> = {
  shell: 8.5,
  beads: 7,
  ruffle: 5,
  rosettes: 11,
  lambeth: 8.5,
}

function PipeElement({ style, s, k, color }: { style: BorderStyleId; s: Sample; k: number; color: string }) {
  const { url } = useRender()
  const deg = (s.angle * 180) / Math.PI
  const dark = darken(color, 0.06)
  const tr = `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) rotate(${deg.toFixed(1)}) scale(${k.toFixed(3)})`
  switch (style) {
    case 'shell':
    case 'lambeth':
      return (
        <g transform={tr}>
          <path d="M-6 0 C -6 -4.8 1.5 -5 7.5 0 C 1.5 5 -6 4.8 -6 0 Z" fill={color} stroke={dark} strokeWidth={0.6} />
          <path d="M-3.4 -1.6 L4.5 -0.4 M-3.4 1.6 L4.5 0.4" stroke={dark} strokeWidth={0.55} opacity={0.6} />
          <ellipse cx={-2} cy={-1.8} rx={2.2} ry={1} fill="#fff" opacity={0.55} />
        </g>
      )
    case 'beads':
      return (
        <g transform={tr}>
          <circle r={3.6} fill={color} stroke={dark} strokeWidth={0.4} />
          <circle r={3.6} fill={url('sphere-soft')} />
        </g>
      )
    case 'ruffle':
      return (
        <g transform={tr}>
          <ellipse rx={5.2} ry={3.8} fill={color} stroke={dark} strokeWidth={0.7} />
          <path d="M-3.2 -1 C -1 -2.6 1.5 -2.6 3.4 -1.2" stroke="#fff" strokeWidth={0.7} opacity={0.6} fill="none" />
        </g>
      )
    case 'rosettes':
      return (
        <g transform={tr}>
          <circle r={6} fill={color} stroke={dark} strokeWidth={0.5} />
          <path
            d="M0 0 C 1.6 -0.2 1.8 1.8 0 2 C -2.6 2.2 -3 -1.6 -0.6 -2.6 C 2.6 -3.8 5 -0.6 3.8 2.4 C 2.4 5.4 -3.6 5.4 -5 1.2"
            stroke={dark}
            strokeWidth={0.8}
            fill="none"
            strokeLinecap="round"
          />
          <circle r={6} fill={url('sphere-soft')} />
        </g>
      )
    default:
      return null
  }
}

function borderItems(g: TierGeom, style: BorderStyleId, color: string, where: 'top' | 'bottom', prefix: string): LayerItem[] {
  if (style === 'none') return []
  const k0 = sizeK(g, 0.7, 1.1)
  const samples =
    where === 'top' ? resample(g.top, borderSpacing[style] * k0, true) : resample(shift(g.front, g.h - 1), borderSpacing[style] * k0 * 1.1)
  // Hand-piped: every bead a little different in size, place and angle.
  const rng = seeded(prefix.length * 13 + g.index * 7 + samples.length)
  return samples.map((s, i) => {
    const depth = where === 'top' ? g.depthAt(s.y) : 1
    const k = k0 * (where === 'bottom' ? 1.12 : 0.86 + 0.14 * depth) * (0.9 + rng() * 0.2)
    const j = { ...s, y: s.y + (rng() - 0.5) * 1.2 * k, angle: s.angle + (rng() - 0.5) * 0.25 }
    return { key: `${prefix}-${i}`, y: s.y, node: <PipeElement style={style} s={j} k={k} color={color} /> }
  })
}

/* ------------------------------------------------------------------ */
/* Side textures                                                       */
/* ------------------------------------------------------------------ */

function paletteStrokes(g: TierGeom, color: string, seed: number, opacity = 0.5) {
  const rng = seeded(seed)
  const count = Math.round(10 + 12 * g.u * (g.h / 80))
  return Array.from({ length: count }, (_, i) => {
    const t0 = rng() * 0.92
    const len = 0.1 + rng() * 0.2
    const dy = 5 + rng() * (g.h - 10)
    const pts = shift(subChain(g.front, t0, t0 + len), dy)
    return (
      <g key={i}>
        <path d={toPath(shift(pts, 2.6))} stroke={darken(color, 0.25)} strokeWidth={1.2} opacity={0.14} fill="none" strokeLinecap="round" />
        <path d={toPath(pts)} stroke={lighten(color, 0.32)} strokeWidth={4 + rng() * 3} opacity={opacity} fill="none" strokeLinecap="round" />
      </g>
    )
  })
}

function SideTexture({ g, design }: { g: TierGeom; design: CakeDesign }) {
  const pal = tierPalette(design, g.index)
  if (pal.coated) {
    return design.finish === 'textured' ? <>{paletteStrokes(g, design.coatingColor, 91 + g.index, 0.45)}</> : null
  }
  switch (design.frosting) {
    case 'combed': {
      const n = Math.floor(g.h / 7.5)
      return (
        <>
          {Array.from({ length: n }, (_, i) => {
            const dy = ((i + 1) * g.h) / (n + 1)
            return (
              <g key={i}>
                <path d={toPath(shift(g.front, dy))} stroke={darken(pal.base, 0.3)} strokeWidth={2} opacity={0.13} fill="none" />
                <path d={toPath(shift(g.front, dy + 1.8))} stroke="#fff" strokeWidth={1.1} opacity={0.4} fill="none" />
              </g>
            )
          })}
        </>
      )
    }
    case 'palette':
      return <>{paletteStrokes(g, pal.base, 17 + g.index * 13)}</>
    case 'ruffles': {
      const rows = Math.max(4, Math.round(g.h / 15))
      const rowH = g.h / rows
      const k = sizeK(g, 0.7, 1.1)
      return (
        <>
          {Array.from({ length: rows + 1 }, (_, r) => (
            <g key={r}>
              {resample(shift(g.front, r * rowH + rowH * 0.15), 13 * k).map((s, i) => (
                <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${((s.angle * 180) / Math.PI).toFixed(1)})`}>
                  <path
                    d={`M${-8 * k} 0 C ${-8 * k} ${rowH * 1.05} ${8 * k} ${rowH * 1.05} ${8 * k} 0`}
                    fill={lighten(pal.base, 0.06)}
                    stroke={darken(pal.base, 0.16)}
                    strokeWidth={0.8}
                  />
                  <path d={`M${-5 * k} ${rowH * 0.25} C ${-3 * k} ${rowH * 0.6} ${3 * k} ${rowH * 0.6} ${5 * k} ${rowH * 0.25}`} stroke="#fff" strokeWidth={0.8} opacity={0.5} fill="none" />
                </g>
              ))}
            </g>
          ))}
        </>
      )
    }
    case 'semi-naked': {
      const rng = seeded(5 + g.index)
      return (
        <>
          <path d={bandPath(g.front, 0, g.h)} fill={pal.base} opacity={0.6} />
          {[1, 2].map((l) => (
            <path key={l} d={toPath(shift(g.front, (g.h * l) / 3))} stroke="#FFF4E6" strokeWidth={3.4 * sizeK(g)} opacity={0.75} fill="none" />
          ))}
          {Array.from({ length: Math.round(8 + 10 * g.u) }, (_, i) => {
            const t0 = rng() * 0.9
            const dy = 6 + rng() * (g.h - 12)
            return (
              <path
                key={i}
                d={toPath(shift(subChain(g.front, t0, t0 + 0.06 + rng() * 0.14), dy))}
                stroke={pal.sponge}
                strokeWidth={2 + rng() * 3}
                opacity={0.55}
                fill="none"
                strokeLinecap="round"
              />
            )
          })}
          <path d={bandPath(g.front, 0, 7)} fill={pal.base} opacity={0.6} />
          <path d={bandPath(g.front, g.h - 7, g.h)} fill={pal.base} opacity={0.6} />
        </>
      )
    }
    default:
      return null
  }
}

function dripPath(g: TierGeom): string {
  const rng = seeded(41 + g.index * 7)
  const k = sizeK(g, 0.7, 1.1)
  const pts = resample(g.front, 7 * k)
  const base = 5.5 * k
  let d = `M${pts[0].x.toFixed(1)} ${(pts[0].y - 3).toFixed(1)}`
  for (const p of pts) d += `L${p.x.toFixed(1)} ${(p.y - 3).toFixed(1)}`
  const f = (n: number) => n.toFixed(1)
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]
    if (i % 2 === 1 && i > 0 && i < pts.length - 1 && rng() > 0.15) {
      // A drip: wide where it leaves the top, a thin neck, and a heavy round bead at the end.
      const w = k * (2.2 + rng() * 1.6)
      const len = Math.min(g.h * 0.7, base + 5 + Math.pow(rng(), 0.8) * g.h * 0.5)
      const bead = w * 1.12
      d += `C${f(p.x + w * 1.9)} ${f(p.y + base * 0.6)} ${f(p.x + w)} ${f(p.y + base + 2)} ${f(p.x + w * 0.85)} ${f(p.y + base + 4)}`
      d += `C${f(p.x + w * 0.75)} ${f(p.y + len * 0.7)} ${f(p.x + bead)} ${f(p.y + len - bead * 1.6)} ${f(p.x + bead)} ${f(p.y + len - bead)}`
      d += `A${f(bead)} ${f(bead * 1.05)} 0 0 1 ${f(p.x - bead)} ${f(p.y + len - bead)}`
      d += `C${f(p.x - bead)} ${f(p.y + len - bead * 1.6)} ${f(p.x - w * 0.75)} ${f(p.y + len * 0.7)} ${f(p.x - w * 0.85)} ${f(p.y + base + 4)}`
      d += `C${f(p.x - w)} ${f(p.y + base + 2)} ${f(p.x - w * 1.9)} ${f(p.y + base * 0.6)} ${f(p.x - w * 2.4)} ${f(p.y + base * (0.8 + rng() * 0.4))}`
    } else {
      d += `L${f(p.x)} ${f(p.y + base * (0.8 + rng() * 0.5))}`
    }
  }
  return d + 'Z'
}

/* ------------------------------------------------------------------ */
/* Side decorations                                                    */
/* ------------------------------------------------------------------ */

function swagAnchors(g: TierGeom): Sample[] {
  const n = Math.max(3, Math.round(g.w / 40))
  const total = g.front.reduce((s, p, i) => (i ? s + Math.hypot(p.x - g.front[i - 1].x, p.y - g.front[i - 1].y) : 0), 0)
  return resample(g.front, total / n)
}

function quad(a: Pt, c: Pt, b: Pt, t: number): Pt {
  const m = 1 - t
  return { x: m * m * a.x + 2 * m * t * c.x + t * t * b.x, y: m * m * a.y + 2 * m * t * c.y + t * t * b.y }
}

function LambethSwags({ g, color }: { g: TierGeom; color: string }) {
  const { url } = useRender()
  const k = sizeK(g, 0.7, 1.1)
  const anchors = swagAnchors(g)
  const off = 9 * k
  const sag = Math.min(14 * k, g.h * 0.22)
  return (
    <g>
      {anchors.slice(0, -1).map((a, i) => {
        const b = anchors[i + 1]
        const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + off + sag * 2 }
        const d = `M${a.x} ${a.y + off} Q${c.x} ${c.y} ${b.x} ${b.y + off}`
        return (
          <g key={i}>
            <path d={d} stroke={darken(color, 0.25)} strokeWidth={4.4 * k} opacity={0.35} fill="none" transform="translate(0 1)" />
            <path d={d} stroke={color} strokeWidth={3.6 * k} fill="none" strokeLinecap="round" />
            <path d={d} stroke="#fff" strokeWidth={1 * k} opacity={0.5} fill="none" transform="translate(0 -0.8)" />
          </g>
        )
      })}
      {anchors.slice(1, -1).map((a, i) => (
        <g key={`d${i}`}>
          <path
            d={`M${a.x} ${a.y + off} c ${1.8 * k} ${4 * k} ${2.4 * k} ${7 * k} 0 ${9 * k} c ${-2.4 * k} ${-2 * k} ${-1.8 * k} ${-5 * k} 0 ${-9 * k}z`}
            fill={color}
            stroke={darken(color, 0.18)}
            strokeWidth={0.5}
          />
          <circle cx={a.x} cy={a.y + off} r={3 * k} fill={color} stroke={darken(color, 0.18)} strokeWidth={0.5} />
          <circle cx={a.x} cy={a.y + off} r={3 * k} fill={url('sphere-soft')} />
        </g>
      ))}
    </g>
  )
}

function PearlStrands({ g, color, lower }: { g: TierGeom; color: string; lower: boolean }) {
  const { url } = useRender()
  const k = sizeK(g, 0.7, 1.1)
  const anchors = swagAnchors(g)
  const off = (lower ? 24 : 10) * k
  const sag = Math.min(13 * k, g.h * 0.2)
  const pearls: { p: Pt; r: number }[] = []
  anchors.slice(0, -1).forEach((a, i) => {
    const b = anchors[i + 1]
    const A = { x: a.x, y: a.y + off }
    const B = { x: b.x, y: b.y + off }
    const C = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + off + sag * 2 }
    const len = Math.hypot(B.x - A.x, B.y - A.y) + sag
    const n = Math.max(4, Math.round(len / (4.4 * k)))
    for (let j = 1; j < n; j++) pearls.push({ p: quad(A, C, B, j / n), r: 1.9 * k })
    if (i > 0) pearls.push({ p: A, r: 2.8 * k })
  })
  return (
    <g>
      {pearls.map(({ p, r }, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={r} fill={color} />
          <circle cx={p.x} cy={p.y} r={r} fill={url('sphere')} />
        </g>
      ))}
    </g>
  )
}

function GoldLeaf({ g }: { g: TierGeom }) {
  const { url } = useRender()
  const rng = seeded(77 + g.index * 19)
  const k = sizeK(g)
  const flakes = Array.from({ length: 9 }, () => {
    const t = 0.5 + rng() * 0.42
    const dy = 6 + rng() * g.h * 0.7
    const c = pointAt(g.front, t)
    const R = (rng() < 0.35 ? 7 : 3.5) * k * (0.7 + rng() * 0.6)
    const n = 7
    const pts: Pt[] = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + rng() * 0.5
      const r = R * (0.55 + rng() * 0.6)
      return { x: c.x + Math.cos(a) * r, y: c.y + dy + Math.sin(a) * r * 0.85 }
    })
    return pts
  })
  return (
    <g>
      {flakes.map((pts, i) => (
        <path key={i} d={toPath(pts, true)} fill={url('gold')} opacity={0.95} />
      ))}
    </g>
  )
}

function SideSprinkles({ g, palette }: { g: TierGeom; palette: string[] }) {
  const rng = seeded(303 + g.index)
  const k = sizeK(g)
  const n = Math.round(26 * g.u * (g.h / 80)) + 8
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const c = pointAt(g.front, 0.03 + rng() * 0.94)
        const y = c.y + 6 + rng() * (g.h - 12)
        return (
          <rect
            key={i}
            x={-1.9 * k}
            y={-0.65 * k}
            width={3.8 * k}
            height={1.3 * k}
            rx={0.65 * k}
            fill={palette[i % palette.length]}
            transform={`translate(${c.x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(rng() * 180)})`}
          />
        )
      })}
    </g>
  )
}

function TopSprinkles({ g, palette }: { g: TierGeom; palette: string[] }) {
  const rng = seeded(808 + g.index)
  const k = sizeK(g)
  const n = Math.round(80 * g.u * g.u) + 12
  const items: { p: Pt; r: number }[] = []
  for (let tries = 0; items.length < n && tries < n * 6; tries++) {
    const u = { x: rng() * 2 - 1, z: rng() * 2 - 1 }
    if (!insideUnit(g.shape, { x: u.x * 1.12, z: u.z * 1.12 })) continue
    items.push({ p: g.project(u), r: Math.round(rng() * 180) })
  }
  return (
    <g>
      {items.map(({ p, r }, i) => (
        <rect
          key={i}
          x={-1.8 * k}
          y={-0.5 * k}
          width={3.6 * k}
          height={1.1 * k}
          rx={0.5 * k}
          fill={palette[i % palette.length]}
          transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${r}) scale(1 0.7)`}
        />
      ))}
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Inscription                                                         */
/* ------------------------------------------------------------------ */

const CHAR_FACTOR = { script: 0.4, serif: 0.47, modern: 0.68 }

function splitLines(text: string): string[] {
  if (text.length <= 11 || !text.includes(' ')) return [text]
  const mid = text.length / 2
  let best = -1
  for (let i = 0; i < text.length; i++) if (text[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  return [text.slice(0, best), text.slice(best + 1)]
}

function inscriptionStyle(design: CakeDesign) {
  const font = INSCRIPTION_FONTS.find((f) => f.id === design.inscription.font) ?? INSCRIPTION_FONTS[0]
  return {
    fontFamily: font.family,
    fontWeight: design.inscription.font === 'modern' ? 500 : design.inscription.font === 'serif' ? 600 : 400,
    fontStyle: design.inscription.font === 'serif' ? 'italic' : 'normal',
    letterSpacing: design.inscription.font === 'modern' ? '0.08em' : 'normal',
    text: design.inscription.font === 'modern' ? design.inscription.text.trim().toUpperCase() : design.inscription.text.trim(),
  }
}

function TopInscription({ g, design }: { g: TierGeom; design: CakeDesign }) {
  const st = inscriptionStyle(design)
  const lines = splitLines(st.text)
  const longest = Math.max(...lines.map((l) => l.length))
  const maxW = g.w * (g.shape === 'heart' ? 0.52 : 0.64)
  const fs = Math.min(30 * sizeK(g, 0.6, 1.1), maxW / (longest * CHAR_FACTOR[design.inscription.font]))
  const c = g.project({ x: 0, z: g.shape === 'heart' ? -0.02 : 0.3 })
  const color = design.inscription.color
  const lineH = fs * 1.02
  return (
    <g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(1 0.62)`}>
      {lines.map((line, i) => {
        const y = (i - (lines.length - 1) / 2) * lineH + fs * 0.32
        return (
          <g key={i}>
            <text x={0.6} y={y + 1.2} textAnchor="middle" fontSize={fs} fill="#2a211c" opacity={0.18} {...textProps(st)}>
              {line}
            </text>
            <text x={0} y={y} textAnchor="middle" fontSize={fs} fill={color} {...textProps(st)} {...outlineFor(color, tierPalette(design, g.index).top)}>
              {line}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** Thin light/dark outline when the inscription colour is too close to the surface colour. */
function outlineFor(fg: string, bg: string) {
  if (Math.abs(luminance(fg) - luminance(bg)) > 0.18) return {}
  return { stroke: luminance(fg) > 0.5 ? darken(fg, 0.55) : '#ffffff', strokeWidth: 0.9, paintOrder: 'stroke' as const, strokeOpacity: 0.85 }
}

const textProps = (st: ReturnType<typeof inscriptionStyle>) => ({
  fontFamily: st.fontFamily,
  fontWeight: st.fontWeight,
  fontStyle: st.fontStyle,
  style: { letterSpacing: st.letterSpacing },
})

function FrontInscription({ g, design, ribbonTop }: { g: TierGeom; design: CakeDesign; ribbonTop: number | null }) {
  const { id } = useRender()
  const st = inscriptionStyle(design)
  const total = g.front.reduce((s, p, i) => (i ? s + Math.hypot(p.x - g.front[i - 1].x, p.y - g.front[i - 1].y) : 0), 0)
  const area = ribbonTop ?? g.h
  const fs = Math.min(26 * sizeK(g, 0.6, 1.1), area * 0.42, (total * 0.62) / (st.text.length * CHAR_FACTOR[design.inscription.font]))
  const dy = area * 0.5 + fs * 0.32
  const color = design.inscription.color
  if (g.shape === 'heart') {
    const tip = g.front.reduce((a, b) => (b.y > a.y ? b : a))
    const side = g.front[0]
    const y = (tip.y + side.y) / 2 + dy - 4
    return (
      <text x={g.cx} y={y} textAnchor="middle" fontSize={fs} fill={color} {...textProps(st)} {...outlineFor(color, tierPalette(design, 0).side)}>
        {st.text}
      </text>
    )
  }
  const pathId = id(`front-text-${g.index}`)
  return (
    <>
      <path id={pathId} d={toPath(shift(g.front, dy))} fill="none" />
      <text fontSize={fs} fill={color} {...textProps(st)} {...outlineFor(color, tierPalette(design, 0).side)}>
        <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
          {st.text}
        </textPath>
      </text>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Tier body                                                           */
/* ------------------------------------------------------------------ */

/**
 * One tier. With `photo`, the body comes from a photograph underneath, so only what is
 * piped, poured or placed on the tier is drawn.
 */
export function TierBody({ g, upper, design, isTop, photo = false }: { g: TierGeom; upper?: TierGeom; design: CakeDesign; isTop: boolean; photo?: boolean }) {
  const { id, url } = useRender()
  const pal = tierPalette(design, g.index)
  const side = bandPath(g.front, 0, g.h)
  const clip = id(`side-${g.index}`)
  const xs = [g.front[0].x, g.front[g.front.length - 1].x]
  const minY = Math.min(...g.front.map((p) => p.y))
  const maxY = Math.max(...g.front.map((p) => p.y)) + g.h
  const k = sizeK(g, 0.7, 1.1)
  const piping = design.pipingColor
  const ribbonColor = design.decorationColors.ribbon
  const sprinkles = SPRINKLE_PALETTES[design.decorationColors.sprinkles] ?? SPRINKLE_PALETTES.rainbow

  const bottomInset = design.borderBottom !== 'none' ? 8 * k : 2
  const ribbonH = 11 * k
  const ribbonTop = has(design, 'ribbon') ? g.h - bottomInset - ribbonH : null
  const hasFrontText = g.index === 0 && design.inscription.placement === 'front' && design.inscription.text.trim() !== ''

  // Bow sits on the front of the top tier (moved aside if it would cover a front inscription).
  const bowT = design.tiers === 1 && hasFrontText ? 0.8 : 0.5
  const bowBase = pointAt(g.front, bowT)
  const bowY = bowBase.y + (ribbonTop !== null ? ribbonTop + ribbonH / 2 : g.h * 0.4)

  const topBorder = borderItems(g, design.borderTop, piping, 'top', `bt${g.index}`).filter((it) => g.depthAt(it.y) <= 0)

  const sideDecor: LayerItem[] = []
  if (design.borderTop === 'lambeth') sideDecor.push({ key: 'lambeth', y: 0, node: <LambethSwags g={g} color={piping} /> })
  if (design.borderBottom === 'lambeth') {
    sideDecor.push({
      key: 'lambeth-b',
      y: 0,
      node: (
        <g>
          {resample(shift(g.front, g.h - 12 * k), 7 * k).map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={2.2 * k} fill={piping} stroke={darken(piping, 0.15)} strokeWidth={0.4} />
          ))}
        </g>
      ),
    })
  }
  if (has(design, 'pearls'))
    sideDecor.push({ key: 'pearls', y: 1, pop: true, node: <PearlStrands g={g} color={design.decorationColors.pearls} lower={design.borderTop === 'lambeth'} /> })
  if (has(design, 'sprinkles')) sideDecor.push({ key: 'sprinkles-side', y: 1, pop: true, node: <SideSprinkles g={g} palette={sprinkles} /> })
  if (has(design, 'gold-leaf')) sideDecor.push({ key: 'gold-leaf', y: 2, pop: true, node: <GoldLeaf g={g} /> })
  if (has(design, 'butterflies')) {
    const bk = sizeK(g, 0.65, 1) * 0.95
    const spots = isTop ? [{ t: 0.85, dy: 0.32, r: 18 }, { t: 0.1, dy: 0.62, r: -24 }] : [{ t: g.index % 2 ? 0.12 : 0.88, dy: 0.45, r: g.index % 2 ? -18 : 20 }]
    spots.forEach((s, i) => {
      const p = pointAt(g.front, s.t)
      sideDecor.push({
        key: `butterfly-${i}`,
        y: 3,
        pop: true,
        node: <Butterfly x={p.x} y={p.y + g.h * s.dy} k={bk} color={design.decorationColors.butterflies} rotate={s.r} />,
      })
    })
  }
  if (isTop && has(design, 'bow')) sideDecor.push({ key: 'bow', y: 4, pop: true, node: <Bow x={bowBase.x} y={bowY} k={clamp(g.u * 1.05, 0.62, 1.05)} color={ribbonColor} /> })
  if (hasFrontText) sideDecor.push({ key: 'front-text', y: 5, node: <FrontInscription g={g} design={design} ribbonTop={ribbonTop} /> })

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <path d={side} />
        </clipPath>
        <clipPath id={`${clip}-top`}>
          <path d={toPath(g.top, true)} />
        </clipPath>
      </defs>

      <g filter={url('surface')}>
      {/* Side */}
      {!photo && <path d={side} className="cake-paint" style={{ fill: pal.side }} />}
      <g clipPath={`url(#${clip})`}>
        <SideTexture g={g} design={design} />
        {ribbonTop !== null && (
          <g>
            <path d={bandPath(g.front, ribbonTop, ribbonTop + ribbonH)} className="cake-paint" style={{ fill: ribbonColor }} />
            <path d={toPath(shift(g.front, ribbonTop + ribbonH * 0.38))} stroke="#fff" strokeWidth={1.3 * k} opacity={0.45} fill="none" />
            <path d={toPath(shift(g.front, ribbonTop + 0.4))} stroke={darken(ribbonColor, 0.25)} strokeWidth={0.8} opacity={0.6} fill="none" />
            <path d={toPath(shift(g.front, ribbonTop + ribbonH - 0.4))} stroke={darken(ribbonColor, 0.3)} strokeWidth={0.8} opacity={0.7} fill="none" />
          </g>
        )}
        {design.coating === 'drip' && (
          <g>
            <path d={dripPath(g)} className="cake-paint" style={{ fill: design.coatingColor }} filter={url('cream')} />
            {design.finish === 'smooth' && (
              <path d={toPath(shift(g.front, 1.5))} stroke={lighten(design.coatingColor, 0.45)} strokeWidth={1.4} opacity={0.55} fill="none" />
            )}
          </g>
        )}
        {design.coating === 'ganache' && design.finish === 'smooth' && (
          <rect x={xs[0]} y={minY - 4} width={xs[1] - xs[0]} height={maxY - minY + 8} fill={url('gloss')} />
        )}
        {!photo && <rect x={xs[0] - 2} y={minY - 6} width={xs[1] - xs[0] + 4} height={maxY - minY + 12} fill={url(g.shape === 'square' ? 'shade-square' : 'shade-round')} />}
        {!photo && <path d={side} fill={url('side-vert')} />}
      </g>
      {/* light catching the front top edge */}
      {!photo && <path d={toPath(shift(g.front, 0.8))} stroke="#fff" strokeWidth={1.3} opacity={0.4} fill="none" />}
      </g>

      {/* Bottom piping */}
      <g filter={url('cream')}>
        {borderItems(g, design.borderBottom, piping, 'bottom', `bb${g.index}`).map((it) => (
          <g key={it.key}>{it.node}</g>
        ))}
      </g>

      {/* Decorations that live on the side */}
      <AnimatePresence>{sideDecor.map((it) => (it.pop ? <Pop key={it.key}>{it.node}</Pop> : <g key={it.key}>{it.node}</g>))}</AnimatePresence>

      {/* Top face */}
      {!photo && <g filter={url('surface')}>
      <path d={toPath(g.top, true)} className="cake-paint" style={{ fill: lighten(pal.top, 0.06) }} />
      <path d={toPath(g.top, true)} fill={url('top-shine')} />
      {design.coating === 'ganache' && design.finish === 'smooth' && <path d={toPath(g.top, true)} fill={url('top-gloss')} />}
      {design.coating !== 'none' && design.finish === 'textured' && (
        <g clipPath={`url(#${clip}-top)`} opacity={0.5}>
          {resample(g.top, 14, true).map((s, i) => (
            <path key={i} d={`M${g.cx} ${g.topY} L${s.x} ${s.y}`} stroke={lighten(pal.top, 0.3)} strokeWidth={1.4} opacity={0.35} />
          ))}
        </g>
      )}
      <path d={toPath(g.top, true)} fill="none" stroke={darken(pal.top, 0.1)} strokeWidth={0.8} opacity={0.4} />
      </g>}

      {/* Shadow of the tier above */}
      {upper && !photo && <path d={toPath(shift(upper.top, upper.h + 3), true)} fill="#2a211c" opacity={0.2} filter={url('blur')} />}

      {has(design, 'sprinkles') && (
        <AnimatePresence>
          <Pop key="top-sprinkles">
            <TopSprinkles g={g} palette={sprinkles} />
          </Pop>
        </AnimatePresence>
      )}

      {/* Back half of the top piping */}
      <g filter={url('cream')}>
        {topBorder.map((it) => (
          <g key={it.key}>{it.node}</g>
        ))}
      </g>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Front layer: things in front of the tiers above                     */
/* ------------------------------------------------------------------ */

function ring(g: TierGeom, inset: number, count: number): Sample[] {
  const pts = unitOutline(g.shape).map((p) => g.project({ x: p.x * inset, z: p.z * inset }))
  const perim = pts.reduce((s, p, i) => s + Math.hypot(p.x - pts[(i + 1) % pts.length].x, p.y - pts[(i + 1) % pts.length].y), 0)
  return resample(pts, perim / count, true)
}

export function CreamDollop({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  const dark = darken(color, 0.16)
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`}>
      <ellipse cx={0} cy={0.8} rx={8.5} ry={2.6} fill="#2a211c" opacity={0.12} />
      <path d="M-8.5 0 C -9.5 -6 -4 -10.5 0 -13.5 C 4 -10.5 9.5 -6 8.5 0 C 4 2 -4 2 -8.5 0 Z" fill={color} stroke={dark} strokeWidth={0.6} />
      <path d="M-6.5 -2.5 C -2 -5.5 2.5 -5.5 6.5 -2.5 M-4.5 -6.6 C -1.5 -9 1.6 -9 4.5 -6.6 M-2 -10.4 C -0.6 -11.4 0.8 -11.4 2 -10.4" stroke={dark} strokeWidth={0.7} fill="none" strokeLinecap="round" />
      <ellipse cx={-3} cy={-7} rx={1.6} ry={2.6} fill="#fff" opacity={0.5} transform="rotate(30 -3 -7)" />
    </g>
  )
}

export function frontLayerItems(g: TierGeom, design: CakeDesign, isTop: boolean, upper?: TierGeom): LayerItem[] {
  const items: LayerItem[] = borderItems(g, design.borderTop, design.pipingColor, 'top', `ft${g.index}`).filter((it) => g.depthAt(it.y) > 0)
  const k = sizeK(g)
  const flowerColor = design.decorationColors.flowers

  // Flowers resting on the ledge in front of the tier above.
  if (upper && has(design, 'flowers')) {
    const side = g.index % 2 === 0 ? 1 : -1
    const spots = [
      { th: 0.3, inset: 0.87, r: 12 },
      { th: 0.17, inset: 0.86, r: 8.5 },
      { th: 0.42, inset: 0.88, r: 8 },
    ]
    spots.forEach((s, i) => {
      const u = rimPoint(g.shape, side > 0 ? s.th * Math.PI : Math.PI - s.th * Math.PI, s.inset)
      const p = g.project(u)
      items.push({ key: `ledge-rose-${i}`, y: p.y, pop: true, node: <Rose x={p.x} y={p.y - s.r * k * 0.6} r={s.r * k} color={flowerColor} rotate={i * 40} /> })
    })
  }

  if (!isTop) return items

  // Cream crown & cherries around the top edge.
  const perim = g.top.reduce((s, p, i) => s + Math.hypot(p.x - g.top[(i + 1) % g.top.length].x, p.y - g.top[(i + 1) % g.top.length].y), 0)
  const nCherries = clamp(Math.round(perim / 52), 3, 9)
  const crown = has(design, 'cream-crown')
  if (crown) {
    ring(g, 0.8, nCherries * 2).forEach((s, i) => {
      const dk = k * (0.85 + 0.15 * g.depthAt(s.y))
      items.push({ key: `crown-${i}`, y: s.y, pop: true, node: <CreamDollop x={s.x} y={s.y} k={dk} color={design.pipingColor} /> })
    })
  }
  const topText = design.inscription.placement === 'top' && design.inscription.text.trim() !== ''
  if (has(design, 'cherries')) {
    ring(g, 0.8, nCherries).forEach((s, i) => {
      // keep the inscription readable: no cherries directly in front of it
      if (topText && !crown && g.depthAt(s.y) > 0.25 && Math.abs(s.x - g.cx) < g.w * 0.3) return
      const dk = k * (0.85 + 0.15 * g.depthAt(s.y))
      items.push({
        key: `cherry-${i}`,
        y: s.y + 0.1,
        pop: true,
        node: <Cherry x={s.x} y={s.y - (crown ? 10 * dk : 0)} k={dk} flip={i % 2 === 1} />,
      })
    })
  }

  const place = (u: UnitPt) => g.project(fitInside(g.shape, u))

  if (has(design, 'strawberries')) {
    ;[
      { x: 0.42, z: -0.42, r: 12 },
      { x: 0.6, z: -0.12, r: -10 },
      { x: 0.24, z: -0.6, r: 0 },
    ].forEach((s, i) => {
      const p = place(s)
      items.push({ key: `straw-${i}`, y: p.y, pop: true, node: <Strawberry x={p.x} y={p.y} k={k} rotate={s.r} /> })
    })
  }
  if (has(design, 'macarons')) {
    ;[
      { x: -0.44, z: -0.42, r: -8 },
      { x: -0.62, z: -0.1, r: 10 },
      { x: -0.24, z: -0.6, r: 0 },
    ].forEach((s, i) => {
      const p = place(s)
      items.push({ key: `mac-${i}`, y: p.y, pop: true, node: <Macaron x={p.x} y={p.y} k={k} i={i} rotate={s.r} /> })
    })
  }
  if (has(design, 'flowers')) {
    ;[
      { x: -0.66, z: 0.22, r: 13 },
      { x: -0.4, z: 0.5, r: 9 },
      { x: -0.75, z: -0.15, r: 8.5 },
    ].forEach((s, i) => {
      const p = place(s)
      items.push({ key: `rose-${i}`, y: p.y, pop: true, node: <Rose x={p.x} y={p.y - s.r * k * 0.55} r={s.r * k} color={flowerColor} rotate={i * 55} /> })
    })
  }
  if (has(design, 'butterflies')) {
    const p = place({ x: 0.56, z: 0.3 })
    items.push({ key: 'butterfly-top', y: p.y, pop: true, node: <Butterfly x={p.x} y={p.y - 8 * k} k={k * 0.95} color={design.decorationColors.butterflies} rotate={-12} /> })
  }
  if (has(design, 'topper')) {
    const p = place({ x: 0, z: -0.5 })
    items.push({ key: 'topper', y: p.y, pop: true, node: <HeartTopper x={p.x} y={p.y} k={clamp(g.u, 0.75, 1.05)} /> })
  }
  if (design.extras.includes('sparkler')) {
    const p = place({ x: -0.18, z: -0.55 })
    items.push({ key: 'sparkler', y: p.y, pop: true, node: <Sparkler x={p.x} y={p.y} k={clamp(g.u, 0.75, 1.05)} /> })
  }

  // Candles
  const ck = clamp(g.u, 0.62, 1)
  if (design.candles.type === 'number') {
    const digits = candleDigits(design.candles.number).split('')
    const step = (30 * ck) / (g.w / 2)
    digits.forEach((dgt, i) => {
      const p = place({ x: (i - (digits.length - 1) / 2) * step, z: -0.12 })
      items.push({ key: `num-${i}-${dgt}`, y: p.y, pop: true, node: <NumberCandle x={p.x} y={p.y} k={ck} digit={dgt} /> })
    })
  } else if (design.candles.type !== 'none') {
    const n = design.candles.count
    const rows = n > 6 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n]
    let idx = 0
    rows.forEach((count, r) => {
      const z = rows.length === 1 ? -0.12 : r === 0 ? -0.26 : 0.0
      const width = Math.min(0.72, 0.13 * (count - 1))
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 0 : -width / 2 + (width * i) / (count - 1) + (r === 1 ? 0.06 : 0)
        const p = place({ x, z: z + (i % 2 ? 0.05 : -0.03) })
        const ci = idx++
        items.push({
          key: `candle-${ci}`,
          y: p.y,
          pop: true,
          node: <Candle x={p.x} y={p.y} k={ck} i={ci} type={design.candles.type as 'classic' | 'gold'} />,
        })
      }
    })
  }

  if (design.inscription.placement === 'top' && design.inscription.text.trim()) {
    const c = g.project({ x: 0, z: g.shape === 'heart' ? -0.02 : 0.3 })
    items.push({ key: 'top-text', y: c.y, node: <TopInscription g={g} design={design} /> })
  }

  return items
}

