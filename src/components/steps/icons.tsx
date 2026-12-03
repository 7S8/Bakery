import type { ReactNode } from 'react'
import { SPRINKLE_PALETTES } from '../../data/options'
import type { CakeDesign, CandleType, DecorationId, ExtraId } from '../../types'
import { Bow, Butterfly, Candle, Cherry, HeartTopper, Macaron, NumberCandle, Rose, Sparkle, Sparkler, Strawberry, useRender } from '../preview/parts'
import { PartIcon } from '../preview/Thumbs'
import { CreamDollop } from '../preview/Tier'

function GoldFlakes() {
  const { url } = useRender()
  return (
    <g fill={url('gold')}>
      <path d="M-12 -20 l6 -3 l5 4 l-2 6 l-7 1 z" />
      <path d="M3 -24 l5 1 l2 5 l-4 3 l-4 -3 z" />
      <path d="M-2 -10 l8 -2 l4 6 l-5 5 l-7 -2 z" />
      <path d="M-14 -6 l3 -1 l2 3 l-3 2 z" />
    </g>
  )
}

function Pearls({ color }: { color: string }) {
  const { url } = useRender()
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8
        const x = -16 + 32 * t
        const y = -22 + 14 * Math.sin(Math.PI * t)
        const r = i % 4 === 0 ? 3.4 : 2.6
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={color} stroke="#b89aa0" strokeWidth={0.4} />
            <circle cx={x} cy={y} r={r} fill={url('sphere')} />
          </g>
        )
      })}
    </g>
  )
}

export function DecorationIcon({ id, design }: { id: DecorationId; design: CakeDesign }) {
  const c = design.decorationColors
  const icons: Record<DecorationId, ReactNode> = {
    cherries: (
      <>
        <Cherry x={-6} y={4} k={1.15} />
        <Cherry x={7} y={5} k={1} flip />
      </>
    ),
    'cream-crown': (
      <>
        <CreamDollop x={-9} y={0} k={1} color={design.pipingColor === '#FFFFFF' ? '#FFF8F3' : design.pipingColor} />
        <CreamDollop x={9} y={0} k={1} color={design.pipingColor === '#FFFFFF' ? '#FFF8F3' : design.pipingColor} />
        <CreamDollop x={0} y={3} k={1.15} color={design.pipingColor === '#FFFFFF' ? '#FFF8F3' : design.pipingColor} />
      </>
    ),
    ribbon: (
      <g>
        <path d="M-19 -18 C -6 -14 6 -14 19 -18 L19 -6 C 6 -2 -6 -2 -19 -6 Z" fill={c.ribbon} />
        <path d="M-19 -13 C -6 -9 6 -9 19 -13" stroke="#fff" strokeWidth={1.4} opacity={0.5} fill="none" />
      </g>
    ),
    bow: <Bow x={0} y={-14} k={0.72} color={c.ribbon} />,
    pearls: <Pearls color={c.pearls} />,
    flowers: (
      <>
        <Rose x={-7} y={-8} r={9} color={c.flowers} />
        <Rose x={8} y={-13} r={8} color={c.flowers} leaves={false} />
      </>
    ),
    sprinkles: (
      <g>
        {Array.from({ length: 22 }, (_, i) => {
          const pal = SPRINKLE_PALETTES[c.sprinkles] ?? SPRINKLE_PALETTES.rainbow
          const x = ((i * 37) % 34) - 17
          const y = ((i * 53) % 26) - 26
          return <rect key={i} x={x} y={y} width={5} height={1.8} rx={0.9} fill={pal[i % pal.length]} transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />
        })}
      </g>
    ),
    strawberries: (
      <>
        <Strawberry x={-6} y={4} k={0.95} rotate={-10} />
        <Strawberry x={8} y={5} k={0.85} rotate={12} />
      </>
    ),
    macarons: (
      <>
        <Macaron x={-6} y={-2} k={0.9} i={0} />
        <Macaron x={8} y={4} k={0.85} i={1} />
      </>
    ),
    butterflies: <Butterfly x={0} y={-12} k={1.15} color={c.butterflies} rotate={-8} />,
    'gold-leaf': <GoldFlakes />,
    topper: <HeartTopper x={0} y={8} k={0.42} />,
  }
  return <PartIcon className="h-[72px] w-[72px]">{icons[id]}</PartIcon>
}

export function CandleIcon({ type }: { type: CandleType }) {
  if (type === 'none') {
    return (
      <svg viewBox="0 0 40 40" className="h-12 w-12" aria-hidden>
        <circle cx="20" cy="20" r="12" fill="none" stroke="#bfa6ab" strokeWidth="1.5" />
        <path d="M12 28 L28 12" stroke="#bfa6ab" strokeWidth="1.5" />
      </svg>
    )
  }
  return (
    <PartIcon viewBox="-22 -62 44 66" className="h-[76px] w-[72px]">
      {type === 'number' ? (
        <NumberCandle x={0} y={0} k={1} digit="5" />
      ) : (
        <>
          <Candle x={-8} y={0} k={1} i={0} type={type} />
          <Candle x={0} y={2} k={1} i={1} type={type} />
          <Candle x={8} y={0} k={1} i={2} type={type} />
        </>
      )}
    </PartIcon>
  )
}

export function ExtraIcon({ id }: { id: ExtraId }) {
  if (id === 'sparkler')
    return (
      <PartIcon viewBox="-24 -82 48 86" className="h-[72px] w-[44px]">
        <Sparkler x={0} y={0} k={1} />
      </PartIcon>
    )
  if (id === 'shimmer')
    return (
      <PartIcon viewBox="-20 -20 40 40" className="h-14 w-14">
        <circle r={16} fill="#f6cdd5" opacity={0.5} />
        <Sparkle x={-6} y={-5} k={1.6} />
        <Sparkle x={7} y={2} k={1.1} />
        <Sparkle x={-2} y={8} k={0.8} />
        <Sparkle x={8} y={-9} k={0.7} />
      </PartIcon>
    )
  if (id === 'gift-box')
    return (
      <svg viewBox="0 0 48 48" className="h-14 w-14" aria-hidden>
        <rect x="9" y="18" width="30" height="22" rx="2" fill="#FFF8F3" stroke="#e8939f" />
        <rect x="7" y="13" width="34" height="7" rx="2" fill="#fbe4e8" stroke="#e8939f" />
        <rect x="22" y="13" width="4" height="27" fill="#b8325a" />
        <path d="M24 13 C 18 4 12 8 16 12 C 18 13 22 13 24 13 C 26 13 30 13 32 12 C 36 8 30 4 24 13 Z" fill="#cf4f75" />
      </svg>
    )
  return (
    <svg viewBox="0 0 48 48" className="h-14 w-14" aria-hidden>
      <rect x="8" y="12" width="32" height="24" rx="2.5" fill="#fff" stroke="#e8939f" />
      <path d="M8.5 13 L24 26 L39.5 13" fill="none" stroke="#e8939f" />
      <path d="M24 31 c -6 -4 -6 -9 -2.5 -9.5 c 1.3 -0.2 2 0.6 2.5 1.5 c 0.5 -0.9 1.2 -1.7 2.5 -1.5 c 3.5 0.5 3.5 5.5 -2.5 9.5 z" fill="#cf4f75" />
    </svg>
  )
}
