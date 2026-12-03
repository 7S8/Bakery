import { useState } from 'react'
import { formatDate, formatPrice } from '../../lib/format'
import { isDemoMode } from '../../lib/orderService'
import type { OrderRecord } from '../../types'
import { CakeThumb } from '../preview/Thumbs'
import { CloseButton, Modal } from '../ui/Modal'
import { DesignSummary } from './DesignSummary'
import { PriceBreakdown } from './PriceBreakdown'
import { allergens, LOCALES, useLang, useT } from '../../i18n'
import { FLAVORS } from '../../data/options'

interface Props {
  open: boolean
  orders: OrderRecord[]
  onClose: () => void
  onEditCopy: (order: OrderRecord) => void
  onDelete: (id: string) => void
}

export function OrdersDrawer({ open, orders, onClose, onEditCopy, onDelete }: Props) {
  const { lang, t } = useLang()
  const [expanded, setExpanded] = useState<string | null>(null)
  return (
    <Modal open={open} onClose={onClose} label={t('My orders')} variant="drawer">
      <div className="flex items-center justify-between border-b border-sand-100 px-5 py-4">
        <div>
          <h2 className="font-display text-3xl font-medium">{t('My orders')}</h2>
          {isDemoMode && <p className="text-xs text-ink-500">{t('Saved in this browser only (demo mode)')}</p>}
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {orders.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-display text-2xl">{t('No orders yet')}</p>
            <p className="mt-1 text-sm text-ink-500">{t('Finish designing your cake and place your first order.')}</p>
          </div>
        )}
        {orders.map((o) => {
          const isOpen = expanded === o.id
          return (
            <article key={o.id} className="overflow-hidden rounded-xl border border-sand-100 bg-white shadow-soft">
              <button type="button" onClick={() => setExpanded(isOpen ? null : o.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-3 text-left">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-sand-50">
                  {o.cake ? (
                    <img src={`${import.meta.env.BASE_URL}${o.cake.photo}`} alt="" className="h-full w-full object-contain p-1.5 mix-blend-multiply" />
                  ) : (
                    <CakeThumb design={o.design} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-ink-500">{o.id}</p>
                  <p className="font-medium">
                    {o.customer.method === 'delivery' ? t('Delivery') : t('Pickup')} · {formatDate(o.customer.date, LOCALES[lang])}
                  </p>
                  <p className="text-sm text-ink-500">{o.customer.timeSlot}</p>
                </div>
                <span className="font-display text-xl font-medium text-accent-600">{formatPrice(o.pricing.total)}</span>
              </button>
              {isOpen && (
                <div className="space-y-4 border-t border-sand-100 p-4">
                  {o.cake ? <CakeSummary order={o} /> : <DesignSummary design={o.design} />}
                  <PriceBreakdown pricing={o.pricing} animated={false} />
                  {o.customer.comments && <p className="rounded-xl bg-cream-200 p-3 text-sm text-ink-700">“{o.customer.comments}”</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onEditCopy(o)} className="flex-1 rounded-full bg-accent-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-accent-600">
                      {t('Edit a copy')}
                    </button>
                    <button type="button" onClick={() => onDelete(o.id)} className="rounded-full border border-sand-200 px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:border-accent-400 hover:text-accent-600">
                      {t('Delete')}
                    </button>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </Modal>
  )
}

/** What was ordered from the catalogue: the cake and its filling. */
function CakeSummary({ order }: { order: OrderRecord }) {
  const t = useT()
  const filling = FLAVORS.find((f) => f.id === order.design.flavor)
  const rows = [
    { label: t('Cake'), value: t(order.cake!.name) },
    { label: t('Filling'), value: filling ? t(filling.label) : '' },
    { label: t('Allergens'), value: filling ? allergens(t, filling.allergens) : '' },
  ]
  return (
    <dl className="divide-y divide-sand-100">
      {rows.map((r) => (
        <div key={r.label} className="flex items-baseline gap-4 py-2.5 text-sm">
          <dt className="w-24 shrink-0 text-ink-500">{r.label}</dt>
          <dd className="min-w-0 flex-1 text-ink-900">{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}
