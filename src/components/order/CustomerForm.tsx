import type { ReactNode } from 'react'
import { DELIVERY_FEE, TIME_SLOTS } from '../../data/options'
import { formatPrice } from '../../lib/format'
import { earliestDate, type FormErrors } from '../../lib/validation'
import type { CustomerDetails } from '../../types'
import { Segmented } from '../ui/Segmented'
import { useT } from '../../i18n'

const field =
  'w-full rounded-xl border bg-white px-4 py-3 text-base text-ink-900 outline-none transition placeholder:text-ink-300 focus:border-accent-400 focus:ring-2 focus:ring-sand-200'

interface Props {
  value: CustomerDetails
  onChange: (patch: Partial<CustomerDetails>) => void
  errors: FormErrors
  showErrors: (key: keyof CustomerDetails) => boolean
  onBlur: (key: keyof CustomerDetails) => void
}

export function CustomerForm({ value, onChange, errors, showErrors, onBlur }: Props) {
  const t = useT()
  const err = (k: keyof CustomerDetails) => (showErrors(k) ? errors[k] : undefined)
  const cls = (k: keyof CustomerDetails) => `${field} ${err(k) ? 'border-accent-400 bg-sand-50' : 'border-sand-200'}`
  const props = (k: keyof CustomerDetails) => ({
    id: `f-${k}`,
    value: value[k] as string,
    onBlur: () => onBlur(k),
    'aria-invalid': !!err(k),
    'aria-describedby': err(k) ? `e-${k}` : undefined,
    className: cls(k),
  })

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('Your name')} k="name" error={err('name')}>
          <input {...props('name')} autoComplete="name" placeholder={t('Ana Rose')} onChange={(e) => onChange({ name: e.target.value })} />
        </Field>
        <Field label={t('Phone number')} k="phone" error={err('phone')}>
          <input {...props('phone')} type="tel" autoComplete="tel" inputMode="tel" placeholder={t('+1 555 010 2030')} onChange={(e) => onChange({ phone: e.target.value })} />
        </Field>
      </div>
      <Field label={t('Email')} optional k="email" error={err('email')}>
        <input {...props('email')} type="email" autoComplete="email" placeholder="you@example.com" onChange={(e) => onChange({ email: e.target.value })} />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-700">{t('How would you like to receive it?')}</span>
        <Segmented
          label={t('Pickup or delivery')}
          options={[
            { id: 'pickup', label: t('Pickup · free') },
            { id: 'delivery', label: t('Delivery · {price}', { price: formatPrice(DELIVERY_FEE) }) },
          ]}
          value={value.method}
          onChange={(method) => onChange({ method })}
        />
      </div>

      {value.method === 'delivery' && (
        <Field label={t('Delivery address')} k="address" error={err('address')}>
          <input {...props('address')} autoComplete="street-address" placeholder={t('Street, number, city')} onChange={(e) => onChange({ address: e.target.value })} />
        </Field>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={value.method === 'delivery' ? t('Delivery date') : t('Pickup date')} k="date" error={err('date')}>
          <input {...props('date')} type="date" min={earliestDate()} onChange={(e) => onChange({ date: e.target.value })} />
        </Field>
        <Field label={t('Time')} k="timeSlot" error={err('timeSlot')}>
          <select {...props('timeSlot')} onChange={(e) => onChange({ timeSlot: e.target.value })}>
            <option value="">{t('Choose a time')}</option>
            {TIME_SLOTS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label={t('Comments')} optional k="comments" error={err('comments')}>
        <textarea
          {...props('comments')}
          rows={3}
          maxLength={600}
          placeholder={t('Allergies, colour references, the occasion…')}
          onChange={(e) => onChange({ comments: e.target.value })}
        />
      </Field>
    </div>
  )
}

function Field({ label, k, error, optional, children }: { label: string; k: string; error?: string; optional?: boolean; children: ReactNode }) {
  const t = useT()
  return (
    <div>
      <label htmlFor={`f-${k}`} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
        {optional && <span className="ml-1 font-normal text-ink-300">{t('(optional)')}</span>}
      </label>
      {children}
      {error && (
        <p id={`e-${k}`} role="alert" className="mt-1.5 text-sm text-accent-600">
          {error}
        </p>
      )}
    </div>
  )
}
