import { formatDate, formatPrice } from '../../lib/format'
import type { OrderRecord } from '../../types'
import { CakePreview } from '../preview/CakePreview'
import { CloseButton, Modal } from '../ui/Modal'

interface Props {
  order: OrderRecord | null
  onClose: () => void
  onNewDesign: () => void
  onViewOrders: () => void
}

export function OrderConfirmation({ order, onClose, onNewDesign, onViewOrders }: Props) {
  return (
    <Modal open={!!order} onClose={onClose} label="Order confirmation">
      {order && (
        <div className="p-6 sm:p-8">
          <div className="flex justify-end">
            <CloseButton onClick={onClose} />
          </div>
          <div className="-mt-4 mx-auto h-56 w-56 sm:h-64 sm:w-64">
            <CakePreview design={order.design} className="h-full w-full" title="Your ordered cake" />
          </div>
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-raspberry-500">
            {order.status === 'sent' ? 'Order received' : 'Order saved'}
          </p>
          <h2 className="mt-1 text-center font-display text-4xl font-semibold">Thank you, {order.customer.name.trim().split(' ')[0]}!</h2>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm text-cocoa-500">
            {order.status === 'sent'
              ? 'The studio has your order and will call you to confirm the details and payment.'
              : 'This is a demo: the order is saved on this device only and has not been sent to a bakery.'}
          </p>

          <dl className="mt-6 divide-y divide-blush-100 rounded-2xl bg-white px-4 text-sm shadow-soft">
            <Row label="Order number" value={<span className="font-mono">{order.id}</span>} />
            <Row label={order.customer.method === 'delivery' ? 'Delivery' : 'Pickup'} value={`${formatDate(order.customer.date)}, ${order.customer.timeSlot}`} />
            {order.customer.method === 'delivery' && <Row label="Address" value={order.customer.address} />}
            <Row label="Phone" value={order.customer.phone} />
            <Row label="Total" value={<span className="font-display text-xl font-semibold text-raspberry-600">{formatPrice(order.pricing.total)}</span>} />
          </dl>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <button type="button" onClick={onNewDesign} className="rounded-full bg-raspberry-500 px-5 py-3.5 font-medium text-white shadow-lift transition hover:bg-raspberry-600">
              Design another cake
            </button>
            <button type="button" onClick={onViewOrders} className="rounded-full border border-blush-200 bg-white px-5 py-3.5 font-medium text-cocoa-700 transition hover:border-blush-300">
              View my orders
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt className="text-cocoa-500">{label}</dt>
      <dd className="text-right text-cocoa-900">{value}</dd>
    </div>
  )
}
