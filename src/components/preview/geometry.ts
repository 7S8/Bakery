/**
 * Geometry for the 2.5D cake renderer.
 *
 * Every tier is an extruded shape: its outline is defined in a normalised
 * "top-down" space (x and z in [-1, 1], +z facing the viewer), projected with a
 * slight tilt and perspective, then extruded downwards. This works for any
 * outline, which is how round, square and heart cakes share one renderer.
 */
import type { CakeDesign, ShapeId } from '../../types'

export interface Pt {
  x: number
  y: number
}
export interface UnitPt {
  x: number
  z: number
}
export interface Sample extends Pt {
  angle: number
}

export const VIEW_W = 420
export const VIEW_H = 480
export const TILT = 0.3
const PERSPECTIVE = 0.06
const STAND_TOP = 392

const BASE_WIDTH: Record<CakeDesign['size'], number> = { small: 198, medium: 228, large: 258 }
const TIER_WIDTH_RATIO = [1, 0.72, 0.5]
const TIER_HEIGHTS: Record<number, number[]> = { 1: [104], 2: [86, 76], 3: [80, 70, 62] }

/* ---------------- outlines ---------------- */

const outlineCache = new Map<ShapeId, UnitPt[]>()

export function unitOutline(shape: ShapeId): UnitPt[] {
  const cached = outlineCache.get(shape)
  if (cached) return cached
  const n = 220
  const pts: UnitPt[] = []
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    if (shape === 'round') {
      pts.push({ x: Math.cos(t), z: Math.sin(t) })
    } else if (shape === 'square') {
      // Superellipse: a square with softly rounded buttercream corners.
      const e = 2 / 7
      const c = Math.cos(t)
      const s = Math.sin(t)
      pts.push({ x: 0.93 * Math.sign(c) * Math.abs(c) ** e, z: 0.93 * Math.sign(s) * Math.abs(s) ** e })
    } else {
      // Classic parametric heart with the point facing the viewer.
      const hx = 16 * Math.sin(t) ** 3
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      pts.push({ x: (hx / 16) * 1.04, z: (-(hy + 2.6) / 14.6) * 1.04 })
    }
  }
  outlineCache.set(shape, pts)
  return pts
}

export function insideUnit(shape: ShapeId, p: UnitPt): boolean {
  const poly = unitOutline(shape)
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]
    const b = poly[j]
    if (a.z > p.z !== b.z > p.z && p.x < ((b.x - a.x) * (p.z - a.z)) / (b.z - a.z) + a.x) inside = !inside
  }
  return inside
}

/** Point on the outline in the direction of `theta`, pulled towards the centre by `inset`. */
export function rimPoint(shape: ShapeId, theta: number, inset = 1): UnitPt {
  const pts = unitOutline(shape)
  let best = pts[0]
  let bestDiff = Infinity
  for (const p of pts) {
    let diff = Math.abs(Math.atan2(p.z, p.x) - theta)
    diff = Math.min(diff, Math.PI * 2 - diff)
    if (diff < bestDiff) {
      bestDiff = diff
      best = p
    }
  }
  return { x: best.x * inset, z: best.z * inset }
}

/* ---------------- tiers ---------------- */

export interface TierGeom {
  index: number
  shape: ShapeId
  w: number
  h: number
  cx: number
  /** y of the centre of the top face */
  topY: number
  /** Scale relative to a classic single tier, used to size piping & decorations. */
  u: number
  /** Closed outline of the top face. */
  top: Pt[]
  /** Visible front edge of the top face, ordered left → right. */
  front: Pt[]
  project: (p: UnitPt) => Pt
  /** Unit-space depth (−1 back … +1 front) of a projected y on the top face. */
  depthAt: (y: number) => number
}

export function makeTier(shape: ShapeId, index: number, w: number, h: number, cx: number, topY: number, tilt = TILT, perspective = PERSPECTIVE): TierGeom {
  const half = w / 2
  const project = (p: UnitPt): Pt => ({ x: cx + p.x * half * (1 + perspective * p.z), y: topY + p.z * half * tilt })
  const top = unitOutline(shape).map(project)

  let iL = 0
  let iR = 0
  top.forEach((p, i) => {
    if (p.x < top[iL].x || (p.x === top[iL].x && p.y > top[iL].y)) iL = i
    if (p.x > top[iR].x || (p.x === top[iR].x && p.y > top[iR].y)) iR = i
  })
  const walk = (from: number, to: number) => {
    const out: Pt[] = []
    for (let i = from; ; i = (i + 1) % top.length) {
      out.push(top[i])
      if (i === to) break
    }
    return out
  }
  const a = walk(iL, iR)
  const b = walk(iR, iL).reverse()
  const mean = (pts: Pt[]) => pts.reduce((s, p) => s + p.y, 0) / pts.length
  const front = mean(a) > mean(b) ? a : b

  return {
    index,
    shape,
    w,
    h,
    cx,
    topY,
    u: w / 228,
    top,
    front,
    project,
    depthAt: (y: number) => Math.max(-1, Math.min(1, (y - topY) / (half * tilt))),
  }
}

export interface CakeLayout {
  tiers: TierGeom[]
  standTop: number
  /** vertical offset that centres the composition in the view box */
  offsetY: number
}

export function computeLayout(design: Pick<CakeDesign, 'shape' | 'size' | 'tiers'>): CakeLayout {
  const base = BASE_WIDTH[design.size]
  const heights = TIER_HEIGHTS[design.tiers]
  const cx = VIEW_W / 2
  const tiers: TierGeom[] = []
  let bottom = STAND_TOP
  for (let i = 0; i < design.tiers; i++) {
    const w = base * TIER_WIDTH_RATIO[i]
    const h = heights[i]
    const topY = bottom - h
    tiers.push(makeTier(design.shape, i, w, h, cx, topY))
    bottom = topY
  }
  const topTier = tiers[tiers.length - 1]
  const contentTop = topTier.topY - (topTier.w / 2) * TILT - 64
  const contentBottom = STAND_TOP + 78
  const offsetY = (VIEW_H - (contentBottom - contentTop)) / 2 - contentTop
  return { tiers, standTop: STAND_TOP, offsetY: Math.min(offsetY, 10) }
}

/* ---------------- path helpers ---------------- */

export const shift = (pts: Pt[], dy: number, dx = 0): Pt[] => pts.map((p) => ({ x: p.x + dx, y: p.y + dy }))

export function toPath(pts: Pt[], closed = false): string {
  if (pts.length === 0) return ''
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`
  for (let i = 1; i < pts.length; i++) d += `L${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)}`
  return closed ? d + 'Z' : d
}

/** Region between a chain and the same chain shifted down — used for sides, ribbons, bands. */
export function bandPath(chain: Pt[], from: number, to: number): string {
  return toPath([...shift(chain, from), ...shift(chain, to).reverse()], true)
}

/** Resamples a polyline at (roughly) equal distances, returning points with tangent angles. */
export function resample(pts: Pt[], spacing: number, closed = false): Sample[] {
  const src = closed ? [...pts, pts[0]] : pts
  const segs: number[] = []
  let total = 0
  for (let i = 1; i < src.length; i++) {
    const l = Math.hypot(src[i].x - src[i - 1].x, src[i].y - src[i - 1].y)
    segs.push(l)
    total += l
  }
  const count = Math.max(2, Math.round(total / spacing))
  const step = total / (closed ? count : count - 1)
  const out: Sample[] = []
  let seg = 0
  let acc = 0
  for (let k = 0; k < count; k++) {
    const target = k * step
    while (seg < segs.length - 1 && acc + segs[seg] < target) {
      acc += segs[seg]
      seg++
    }
    const a = src[seg]
    const b = src[seg + 1]
    const t = segs[seg] ? Math.min(1, (target - acc) / segs[seg]) : 0
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, angle: Math.atan2(b.y - a.y, b.x - a.x) })
  }
  return out
}

/** Linear interpolation along a chain: t = 0 → first point, t = 1 → last point. */
export function along(chain: Pt[], t: number): Pt {
  const f = Math.max(0, Math.min(1, t)) * (chain.length - 1)
  const i = Math.floor(f)
  const j = Math.min(chain.length - 1, i + 1)
  const k = f - i
  return { x: chain[i].x + (chain[j].x - chain[i].x) * k, y: chain[i].y + (chain[j].y - chain[i].y) * k }
}
