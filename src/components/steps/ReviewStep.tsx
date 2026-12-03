import { useState, type FormEvent, type ReactNode } from 'react'
import { isDemoMode } from '../../lib/orderService'
import { validateCustomer } from '../../lib/validation'
import type { CustomerDetails, PriceBreakdown as Breakdown } from '../../types'
import { CustomerForm } from '../order/CustomerForm'
import { DesignSummary } from '../order/DesignSummary'
import { PriceBreakdown } from '../order/PriceBreakdown'
import type { StepProps } from './types'
import { useT } from '../../i18n'

export const ORDER_FORM_ID = 'order-form'

interface Props extends StepProps {
  customer: CustomerDetails
  onCustomerChange: (patch: Partial<CustomerDetails>) => void
  pricing: Breakdown
  onSubmit: () => void
  submitting: boolean
  submitError: string | null
  onEdit: (step: number) => void
}

export function ReviewStep({ design, customer, onCustomerChange, pricing, onSubmit, submitting, submitError, onEdit }: Props) {
  const [touched, setTouched] = useState<Partial<Record<keyof CustomerDetails, boolean>>>({})
  const [attempted, setAttempted] = useState(false)
  const t = useT()
  const errors = validateCustomer(customer, undefined, t)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    const first = Object.keys(errors)[0]
    if (first) {
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    onSubmit()
  }

  return (
    <div className="space-y-5">
      <Card title={t('Your design')}>
        <DesignSummary design={design} onEdit={onEdit} />
      </Card>

      <Card title={t('Price breakdown')}>
        <PriceBreakdown pricing={pricing} />
      </Card>

      <form id={ORDER_FORM_ID} onSubmit={handleSubmit} noValidate>
        <Card title={t('Your details')} hint={t("We'll call to confirm your order and arrange payment.")}>
          <CustomerForm
            value={customer}
            onChange={onCustomerChange}
            errors={errors}
            showErrors={(k) => attempted || !!touched[k]}
            onBlur={(k) => setTouched((t) => ({ ...t, [k]: true }))}
          />

          {isDemoMode && (
            <p className="mt-5 flex gap-2.5 rounded-xl bg-cream-200 px-4 py-3 text-sm text-ink-700">
              <span aria-hidden>ⓘ</span>
              <span>
                <strong className="font-medium">{t('Demo mode.')}</strong>{' '}
                {t('No bakery is connected yet, so your order is saved on this device only and nobody is notified. You can find it under “My orders”.')}
              </span>
            </p>
          )}
          {submitError && (
            <p role="alert" className="mt-4 rounded-xl border border-accent-400 bg-sand-50 px-4 py-3 text-sm text-accent-700">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 hidden w-full items-center justify-center gap-2 rounded-full bg-accent-500 px-6 py-4 text-base font-medium text-white shadow-lift transition hover:bg-accent-600 disabled:opacity-70 lg:flex"
          >
            {submitting ? <Spinner /> : null}
            {submitting ? t('Placing your order…') : t('Place order')}
          </button>
        </Card>
      </form>
    </div>
  )
}

function Card({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-sand-100 bg-white p-5 shadow-soft sm:p-6">
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      {hint && <p className="mt-0.5 text-sm text-ink-500">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
}
