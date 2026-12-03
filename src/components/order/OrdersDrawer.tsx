import { useState } from 'react'
import { formatDate, formatPrice } from '../../lib/format'
import { isDemoMode } from '../../lib/orderService'
import type { OrderRecord } from '../../types'
import { CakeThumb } from '../preview/Thumbs'
import { CloseButton, Modal } from '../ui/Modal'
import { DesignSummary } from './DesignSummary'
import { PriceBreakdown } from './PriceBreakdown'

interface Props {
  open: boolean
  orders: OrderRecord[]
  onClose: () => void
  onEditCopy: (order: OrderRecord) => void
  onDelete: (id: string) => void
}

export function OrdersDrawer({ open, orders, onClose, onEditCopy, onDelete }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)
  return (
    <Modal open={open} onClose={onClose} label="My orders" variant="drawer">
      <div className="flex items-center justify-between border-b border-blush-100 px-5 py-4">
        <div>
          <h2 className="font-display text-3xl font-semibold">My orders</h2>
          {isDemoMode && <p className="text-xs text-cocoa-500">Saved in this browser only (demo mode)</p>}
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {orders.length === 0 && (
          <div className="py-16 text-center">
            <p className="font-display text-2xl">No orders yet</p>
            <p className="mt-1 text-sm text-cocoa-500">Finish designing your cake and place your first order.</p>
          </div>
        )}
        {orders.map((o) => {
          const isOpen = expanded === o.id
          return (
            <article key={o.id} className="overflow-hidden rounded-2xl border border-blush-100 bg-white shadow-soft">
              <button type="button" onClick={() => setExpanded(isOpen ? null : o.id)} aria-expanded={isOpen} className="flex w-full items-center gap-3 p-3 text-left">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-blush-50">
                  <CakeThumb design={o.design} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-cocoa-500">{o.id}</p>
                  <p className="font-medium">
                    {o.customer.method === 'delivery' ? 'Delivery' : 'Pickup'} · {formatDate(o.customer.date)}
                  </p>
                  <p className="text-sm text-cocoa-500">{o.customer.timeSlot}</p>
                </div>
                <span className="font-display text-xl font-semibold text-raspberry-600">{formatPrice(o.pricing.total)}</span>
              </button>
              {isOpen && (
                <div className="space-y-4 border-t border-blush-100 p-4">
                  <DesignSummary design={o.design} />
                  <PriceBreakdown pricing={o.pricing} animated={false} />
                  {o.customer.comments && <p className="rounded-xl bg-cream-200 p-3 text-sm text-cocoa-700">“{o.customer.comments}”</p>}
                  <div className="flex gap-2">
                    <button type="button" onClick={() => onEditCopy(o)} className="flex-1 rounded-full bg-raspberry-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-raspberry-600">
                      Edit a copy
                    </button>
                    <button type="button" onClick={() => onDelete(o.id)} className="rounded-full border border-blush-200 px-4 py-2.5 text-sm font-medium text-cocoa-700 transition hover:border-raspberry-400 hover:text-raspberry-600">
                      Delete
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
