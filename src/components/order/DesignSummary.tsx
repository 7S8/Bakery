import { describeDesign } from '../../lib/describe'
import type { CakeDesign } from '../../types'

export function DesignSummary({ design, onEdit }: { design: CakeDesign; onEdit?: (step: number) => void }) {
  const stepFor: Record<string, number> = {
    Structure: 0, Serves: 0, Filling: 0, Colours: 1, Frosting: 2, Piping: 2, Coating: 3, Decorations: 4,
    Inscription: 5, Candles: 5, Extras: 5, 'Card message': 5,
  }
  return (
    <dl className="divide-y divide-sand-100">
      {describeDesign(design).map((row) => (
        <div key={row.label} className="flex items-baseline gap-4 py-2.5 text-sm">
          <dt className="w-24 shrink-0 text-ink-500">{row.label}</dt>
          <dd className="min-w-0 flex-1 text-ink-900">{row.value}</dd>
          {onEdit && stepFor[row.label] !== undefined && (
            <button type="button" onClick={() => onEdit(stepFor[row.label])} className="shrink-0 text-xs font-medium text-accent-500 hover:underline">
              Edit
            </button>
          )}
        </div>
      ))}
    </dl>
  )
}
