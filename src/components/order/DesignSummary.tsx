import { describeDesign, type SummaryKey } from '../../lib/describe'
import type { CakeDesign } from '../../types'
import { useT } from '../../i18n'

export function DesignSummary({ design, onEdit }: { design: CakeDesign; onEdit?: (step: number) => void }) {
  const t = useT()
  const stepFor: Partial<Record<SummaryKey, number>> = {
    structure: 0, serves: 0, filling: 0, colours: 1, frosting: 2, piping: 2, coating: 3,
    inscription: 4, candles: 4, extras: 4, card: 4,
  }
  return (
    <dl className="divide-y divide-sand-100">
      {describeDesign(design, t).map((row) => (
        <div key={row.key} className="flex items-baseline gap-4 py-2.5 text-sm">
          <dt className="w-24 shrink-0 text-ink-500">{row.label}</dt>
          <dd className="min-w-0 flex-1 text-ink-900">{row.value}</dd>
          {onEdit && stepFor[row.key] !== undefined && (
            <button type="button" onClick={() => onEdit(stepFor[row.key]!)} className="shrink-0 text-xs font-medium text-accent-500 hover:underline">
              {t('Edit')}
            </button>
          )}
        </div>
      ))}
    </dl>
  )
}
