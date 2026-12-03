import { GROUP_LABELS } from '../../lib/pricing'
import { formatPrice } from '../../lib/format'
import type { PriceBreakdown as Breakdown, PriceGroup } from '../../types'
import { AnimatedPrice } from '../ui/AnimatedPrice'

const ORDER: PriceGroup[] = ['base', 'tiers', 'design', 'coating', 'decorations', 'touches', 'fulfillment']

export function PriceBreakdown({ pricing, animated = true }: { pricing: Breakdown; animated?: boolean }) {
  return (
    <div className="space-y-4">
      {ORDER.map((group) => {
        const lines = pricing.lines.filter((l) => l.group === group)
        if (!lines.length) return null
        const sum = lines.reduce((s, l) => s + l.amount, 0)
        return (
          <div key={group}>
            <div className="mb-1 flex items-baseline justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-500">
              <span>{GROUP_LABELS[group]}</span>
              <span className="tabular-nums">{formatPrice(sum)}</span>
            </div>
            <ul className="space-y-1">
              {lines.map((l) => (
                <li key={l.id} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="min-w-0 text-cocoa-700">
                    {l.label}
                    {l.detail && <span className="ml-1.5 text-cocoa-500">{l.detail}</span>}
                  </span>
                  <span className="shrink-0 tabular-nums text-cocoa-900">{formatPrice(l.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
      <div className="flex items-baseline justify-between border-t border-dashed border-blush-300 pt-3">
        <span className="font-display text-xl font-semibold">Total</span>
        {animated ? (
          <AnimatedPrice value={pricing.total} className="font-display text-3xl font-semibold tabular-nums text-raspberry-600" />
        ) : (
          <span className="font-display text-3xl font-semibold tabular-nums text-raspberry-600">{formatPrice(pricing.total)}</span>
        )}
      </div>
    </div>
  )
}
