import { useState, type FormEvent } from 'react'
import type { ReadyCake } from '../../data/cakes'
import { FLAVORS } from '../../data/options'
import { allergens, useT } from '../../i18n'
import { formatPrice } from '../../lib/format'
import { isDemoMode, submitOrder } from '../../lib/orderService'
import { priceReadyCake } from '../../lib/pricing'
import { validateCustomer } from '../../lib/validation'
import type { CustomerDetails, FlavorId, OrderRecord } from '../../types'
import { CustomerForm } from '../order/CustomerForm'
import { PriceBreakdown } from '../order/PriceBreakdown'
import { FillingPhoto } from '../preview/FillingPhoto'
import { Spinner } from '../steps/ReviewStep'
import { CloseButton, Modal } from '../ui/Modal'
import { photoUrl } from './CakesPage'

interface Props {
  cake: ReadyCake | null
  customer: CustomerDetails
  onCustomerChange: (patch: Partial<CustomerDetails>) => void
  onClose: () => void
  onOrdered: (order: OrderRecord) => void
}

/** Ordering a ready-made cake: filling, details, done. */
export function ReadyCakeOrder({ cake, ...rest }: Props) {
  return (
    <Modal open={!!cake} onClose={rest.onClose} label={cake?.name ?? ''}>
      {cake && <Form key={cake.id} cake={cake} {...rest} />}
    </Modal>
  )
}

function Form({ cake, customer, onCustomerChange, onClose, onOrdered }: Props & { cake: ReadyCake }) {
  const t = useT()
  const [flavor, setFlavor] = useState<FlavorId>(cake.flavor)
  const [touched, setTouched] = useState<Partial<Record<keyof CustomerDetails, boolean>>>({})
  const [attempted, setAttempted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errors = validateCustomer(customer, undefined, t)
  const pricing = priceReadyCake(cake, flavor, customer.method, t)
  const filling = FLAVORS.find((f) => f.id === flavor)!

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    const first = Object.keys(errors)[0]
    if (first) {
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const order = await submitOrder({
        design: { ...cake.design, flavor },
        customer,
        pricing,
        cake: { id: cake.id, name: cake.name, photo: cake.photo },
      })
      onOrdered(order)
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('Something went wrong. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="p-5 sm:p-7">
      <div className="flex items-start gap-4">
        <img src={photoUrl(cake.photo)} alt="" className="h-24 w-24 shrink-0 object-contain" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[28px] font-medium leading-tight">{t(cake.name)}</h2>
          <p className="text-sm text-ink-500">
            {t('Ø {n} cm', { n: cake.diameterCm })} · {t('Serves about {n}', { n: cake.servings })}
          </p>
          <p className="mt-1 font-display text-2xl font-medium text-accent-600">{formatPrice(pricing.subtotal)}</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <h3 className="mt-6 font-display text-2xl font-medium">{t('Filling')}</h3>
      <div role="radiogroup" aria-label={t('Filling')} className="scrollbar-none -mx-5 mt-2 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:-mx-7 sm:px-7">
        {FLAVORS.map((f) => {
          const selected = f.id === flavor
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setFlavor(f.id)}
              className={[
                'w-28 shrink-0 overflow-hidden rounded-xl border bg-white text-left transition',
                selected ? 'border-accent-400 ring-2 ring-accent-400' : 'border-sand-100 hover:border-sand-300',
              ].join(' ')}
            >
              <FillingPhoto flavor={f.id} decorative cover radius={0} className="aspect-square w-full" />
              <span className="block px-2 pb-2 pt-1.5">
                <span className="block font-display text-[15px] font-medium leading-tight">{t(f.label)}</span>
                <span className="block text-[11px] font-semibold text-accent-500">{f.price ? `+${formatPrice(f.price)}` : t('Included')}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-[13px] text-ink-500">
        {t(filling.description)}. {t('Contains: {list}', { list: allergens(t, filling.allergens) })}
      </p>

      <h3 className="mt-6 font-display text-2xl font-medium">{t('Your details')}</h3>
      <p className="mb-4 text-sm text-ink-500">{t("We'll call to confirm your order and arrange payment.")}</p>
      <CustomerForm
        value={customer}
        onChange={onCustomerChange}
        errors={errors}
        showErrors={(k) => attempted || !!touched[k]}
        onBlur={(k) => setTouched((s) => ({ ...s, [k]: true }))}
      />

      <div className="mt-6 rounded-xl bg-white p-4 shadow-soft">
        <PriceBreakdown pricing={pricing} />
      </div>

      {isDemoMode && <p className="mt-4 rounded-xl bg-cream-200 px-4 py-3 text-sm text-ink-700">{t('Demo mode.')} {t('No bakery is connected yet, so your order is saved on this device only and nobody is notified. You can find it under “My orders”.')}</p>}
      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-accent-400 bg-sand-50 px-4 py-3 text-sm text-accent-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-accent-500 px-6 py-4 text-base font-medium text-white shadow-lift transition hover:bg-accent-600 disabled:opacity-70"
      >
        {submitting && <Spinner />}
        {submitting ? t('Placing your order…') : t('Place order')}
      </button>
    </form>
  )
}
