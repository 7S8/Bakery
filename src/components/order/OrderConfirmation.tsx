import { formatDate, formatPrice } from '../../lib/format'
import type { OrderRecord } from '../../types'
import { CakePreview } from '../preview/CakePreview'
import { CloseButton, Modal } from '../ui/Modal'
import { LOCALES, useLang } from '../../i18n'

interface Props {
  order: OrderRecord | null
  onClose: () => void
  onNewDesign: () => void
  onViewOrders: () => void
}

export function OrderConfirmation({ order, onClose, onNewDesign, onViewOrders }: Props) {
  const { lang, t } = useLang()
  return (
    <Modal open={!!order} onClose={onClose} label={t('Order confirmation')}>
      {order && (
        <div className="p-6 sm:p-8">
          <div className="flex justify-end">
            <CloseButton onClick={onClose} />
          </div>
          <div className="-mt-4 mx-auto h-56 w-56 sm:h-64 sm:w-64">
            {order.cake ? (
              <img src={`${import.meta.env.BASE_URL}${order.cake.photo}`} alt={t('Your ordered cake')} className="h-full w-full object-contain p-4 mix-blend-multiply" />
            ) : (
              <CakePreview design={order.design} className="h-full w-full" title={t('Your ordered cake')} />
            )}
          </div>
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-accent-500">
            {order.status === 'sent' ? t('Order received') : t('Order saved')}
          </p>
          <h2 className="mt-1 text-center font-display text-4xl font-medium">{t('Thank you, {name}!', { name: order.customer.name.trim().split(' ')[0] })}</h2>
          <p className="mx-auto mt-2 max-w-sm text-center text-sm text-ink-500">
            {order.status === 'sent'
              ? t('The studio has your order and will call you to confirm the details and payment.')
              : t('This is a demo: the order is saved on this device only and has not been sent to a bakery.')}
          </p>

          <dl className="mt-6 divide-y divide-sand-100 rounded-xl bg-white px-4 text-sm shadow-soft">
            <Row label={t('Order number')} value={<span className="font-mono">{order.id}</span>} />
            <Row label={order.customer.method === 'delivery' ? t('Delivery') : t('Pickup')} value={`${formatDate(order.customer.date, LOCALES[lang])}, ${order.customer.timeSlot}`} />
            {order.customer.method === 'delivery' && <Row label={t('Address')} value={order.customer.address} />}
            <Row label={t('Phone')} value={order.customer.phone} />
            <Row label={t('Total')} value={<span className="font-display text-xl font-medium text-accent-600">{formatPrice(order.pricing.total)}</span>} />
          </dl>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <button type="button" onClick={onNewDesign} className="rounded-full bg-accent-500 px-5 py-3.5 font-medium text-white shadow-lift transition hover:bg-accent-600">
              {t('Design another cake')}
            </button>
            <button type="button" onClick={onViewOrders} className="rounded-full border border-sand-200 bg-white px-5 py-3.5 font-medium text-ink-700 transition hover:border-sand-300">
              {t('View my orders')}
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
      <dt className="text-ink-500">{label}</dt>
      <dd className="text-right text-ink-900">{value}</dd>
    </div>
  )
}
