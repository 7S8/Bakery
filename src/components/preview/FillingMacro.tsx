import { useId, type ReactNode } from 'react'
import { FILLING_LAYERS, type FillingLayer, type LayerKind } from '../../data/fillings'
import { darken, lighten } from '../../lib/color'
import { seeded } from '../../lib/random'
import type { FlavorId } from '../../types'

/** Close-up of the cut face (viewBox 0 0 W H), like a macro photo of a slice. */
const W = 400
const H = 400
/** Bands extend past the frame so the wobble never shows an edge. */
const PAD = 24

interface Props {
  flavor: FlavorId
  className?: string
  /** Small decorative use in option cards (hidden from screen readers). */
  decorative?: boolean
  /** Drawn inside another 400×400 SVG. */
  nested?: boolean
}

/** How each kind of layer is textured: noise, relief and light. */
interface Texture {
  type: 'fractalNoise' | 'turbulence'
  freq: string
  octaves: number
  relief: number
  elevation: number
  gloss?: boolean
}

const TEXTURES: Record<LayerKind | 'bit', Texture> = {
  sponge: { type: 'fractalNoise', freq: '0.075', octaves: 4, relief: 5, elevation: 48 },
  honey: { type: 'fractalNoise', freq: '0.05 0.11', octaves: 4, relief: 4, elevation: 45 },
  pastry: { type: 'turbulence', freq: '0.01 0.16', octaves: 4, relief: 6, elevation: 38 },
  cream: { type: 'fractalNoise', freq: '0.007 0.05', octaves: 3, relief: 3, elevation: 58 },
  custard: { type: 'fractalNoise', freq: '0.01 0.045', octaves: 3, relief: 3.5, elevation: 55 },
  cheesecake: { type: 'fractalNoise', freq: '0.035', octaves: 3, relief: 1.6, elevation: 62 },
  crunch: { type: 'turbulence', freq: '0.14', octaves: 3, relief: 7, elevation: 36 },
  jelly: { type: 'fractalNoise', freq: '0.028', octaves: 3, relief: 3, elevation: 55, gloss: true },
  caramel: { type: 'fractalNoise', freq: '0.015 0.04', octaves: 2, relief: 3, elevation: 55, gloss: true },
  bit: { type: 'fractalNoise', freq: '0.04', octaves: 3, relief: 4, elevation: 50, gloss: true },
}

/**
 * The layers shown in the close-up: one repeat of a sponge cake (sponge, fillings, sponge),
 * or the whole stack for thin-layered cakes, with the outer layers cut by the frame.
 */
export function macroLayers(flavor: FlavorId): FillingLayer[] {
  const all = FILLING_LAYERS[flavor] ?? FILLING_LAYERS['vanilla-berries']
  let layers = all
  if (all[0].h >= 2) {
    const next = all.findIndex((l, i) => i > 0 && l.label === all[0].label)
    layers = all.slice(0, next + 1)
  }
  const outer = all[0].h >= 2 ? 0.55 : 0.6
  return layers.map((l, i) => (i === 0 || i === layers.length - 1 ? { ...l, h: l.h * outer } : l))
}

export function FillingMacro({ flavor, className, decorative, nested }: Props) {
  const raw = useId()
  const id = (n: string) => `macro${raw.replace(/[^a-zA-Z0-9]/g, '')}-${n}`
  const layers = macroLayers(flavor)

  // Band tops, bottom → top.
  const total = layers.reduce((s, l) => s + l.h, 0)
  const tops: number[] = []
  let y = H
  for (const l of layers) {
    y -= (H * l.h) / total
    tops.push(y)
  }

  const kinds = [...new Set(layers.map((l) => l.kind))]

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      {...(nested ? { width: W, height: H } : {})}
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'Close-up of the filling layers' })}
    >
      <defs>
        {[...kinds, 'bit' as const].map((k) => (
          <TextureFilter key={k} id={id(`tx-${k}`)} t={TEXTURES[k]} seed={k.length * 7 + 3} />
        ))}
        <filter id={id('seeds')} filterUnits="userSpaceOnUse" x={-PAD} y={-PAD} width={W + PAD * 2} height={H + PAD * 2}>
          <feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="1" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.86  0 0 0 0 0.8  26 0 0 0 -16.6" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={id('wobble')} filterUnits="userSpaceOnUse" x={-PAD} y={-PAD} width={W + PAD * 2} height={H + PAD * 2}>
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="22" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <linearGradient id={id('light')} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#1a0f08" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id={id('vignette')} cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#1a0f08" stopOpacity="0" />
          <stop offset="1" stopColor="#1a0f08" stopOpacity="0.22" />
        </radialGradient>
      </defs>

      <g filter={`url(#${id('wobble')})`}>
        {layers.map((l, i) => (
          <Band key={i} layer={l} i={i} top={i === layers.length - 1 ? -PAD : tops[i]} bottom={i === 0 ? H + PAD : tops[i - 1]} id={id} />
        ))}
      </g>
      <rect width={W} height={H} fill={`url(#${id('light')})`} />
      <rect width={W} height={H} fill={`url(#${id('vignette')})`} />
    </svg>
  )
}

function TextureFilter({ id, t, seed }: { id: string; t: Texture; seed: number }) {
  const k = 1 / Math.sin((t.elevation * Math.PI) / 180)
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-PAD} y={-PAD} width={W + PAD * 2} height={H + PAD * 2} colorInterpolationFilters="sRGB">
      <feTurbulence type={t.type} baseFrequency={t.freq} numOctaves={t.octaves} seed={seed} result="n" />
      <feDiffuseLighting in="n" surfaceScale={t.relief} diffuseConstant="1" lightingColor="#fff" result="d">
        <feDistantLight azimuth="235" elevation={t.elevation} />
      </feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1={k.toFixed(3)} k2="0" k3="0" k4="0" result="lit" />
      {t.gloss ? (
        <>
          <feSpecularLighting in="n" surfaceScale={t.relief * 1.6} specularConstant="0.9" specularExponent="22" lightingColor="#fff" result="s">
            <feDistantLight azimuth="235" elevation="38" />
          </feSpecularLighting>
          <feComposite in="lit" in2="s" operator="arithmetic" k1="0" k2="1" k3="0.55" k4="0" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" />
        </>
      ) : (
        <feComposite in="lit" in2="SourceGraphic" operator="in" />
      )}
    </filter>
  )
}

function Band({ layer, i, top, bottom, id }: { layer: FillingLayer; i: number; top: number; bottom: number; id: (n: string) => string }) {
  const rng = seeded(101 + i * 37 + layer.label.length)
  const h = bottom - top
  // A slightly irregular upper edge; the band reaches under the layer above so there are no gaps.
  const amp = layer.kind === 'cream' || layer.kind === 'custard' ? 3 : layer.kind === 'crunch' ? 4 : 2
  const edge: string[] = []
  for (let x = -PAD; x <= W + PAD; x += 10) edge.push(`${x} ${(top + Math.sin(x * 0.035 + i * 2.1) * amp + (rng() - 0.5) * amp).toFixed(1)}`)
  const d = `M${-PAD} ${bottom + 8} L${edge.join(' L')} L${W + PAD} ${bottom + 8} Z`

  const bits: ReactNode[] = []
  if (layer.bits) {
    const { color, n, r, shape } = layer.bits
    const count = Math.round((n * (W + PAD)) / 100)
    for (let k = 0; k < count; k++) {
      const cx = -PAD / 2 + rng() * (W + PAD)
      const cy = top + h * (0.25 + rng() * 0.55)
      const rad = h * r * (0.7 + rng() * 0.6)
      const tint = rng() < 0.5 ? lighten(color, 0.12) : darken(color, 0.1)
      if (shape === 'round') {
        const rot = (rng() - 0.5) * 50
        bits.push(<ellipse key={k} cx={cx} cy={cy} rx={rad * 1.25} ry={rad} transform={`rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} fill={tint} />)
      } else {
        const pts: string[] = []
        const sides = 7
        for (let s = 0; s < sides; s++) {
          const a = (s / sides) * Math.PI * 2 + rng() * 0.4
          const rr = rad * (0.6 + rng() * 0.6)
          pts.push(`${(cx + Math.cos(a) * rr * 1.4).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`)
        }
        bits.push(<polygon key={k} points={pts.join(' ')} fill={tint} />)
      }
    }
  }

  return (
    <g>
      <path d={d} fill={layer.color} filter={`url(#${id(`tx-${layer.kind}`)})`} />
      {layer.kind === 'jelly' && <path d={d} fill="#fff" filter={`url(#${id('seeds')})`} opacity={0.55} />}
      {bits.length > 0 && <g filter={`url(#${id('tx-bit')})`}>{bits}</g>}
      {/* moist, darker line where the layer meets the one below */}
      <path d={`M${-PAD} ${bottom} L${W + PAD} ${bottom}`} stroke={darken(layer.color, 0.25)} strokeWidth={2} opacity={0.25} />
    </g>
  )
}
