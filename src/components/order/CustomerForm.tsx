import type { ReactNode } from 'react'
import { DELIVERY_FEE, TIME_SLOTS } from '../../data/options'
import { formatPrice } from '../../lib/format'
import { earliestDate, type FormErrors } from '../../lib/validation'
import type { CustomerDetails } from '../../types'
import { Segmented } from '../ui/Segmented'

const field =
  'w-full rounded-2xl border bg-white px-4 py-3 text-base text-cocoa-900 outline-none transition placeholder:text-cocoa-300 focus:border-raspberry-400 focus:ring-2 focus:ring-blush-200'

interface Props {
  value: CustomerDetails
  onChange: (patch: Partial<CustomerDetails>) => void
  errors: FormErrors
  showErrors: (key: keyof CustomerDetails) => boolean
  onBlur: (key: keyof CustomerDetails) => void
}

export function CustomerForm({ value, onChange, errors, showErrors, onBlur }: Props) {
  const err = (k: keyof CustomerDetails) => (showErrors(k) ? errors[k] : undefined)
  const cls = (k: keyof CustomerDetails) => `${field} ${err(k) ? 'border-raspberry-400 bg-blush-50' : 'border-blush-200'}`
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
        <Field label="Your name" k="name" error={err('name')}>
          <input {...props('name')} autoComplete="name" placeholder="Ana Rose" onChange={(e) => onChange({ name: e.target.value })} />
        </Field>
        <Field label="Phone number" k="phone" error={err('phone')}>
          <input {...props('phone')} type="tel" autoComplete="tel" inputMode="tel" placeholder="+1 555 010 2030" onChange={(e) => onChange({ phone: e.target.value })} />
        </Field>
      </div>
      <Field label="Email" optional k="email" error={err('email')}>
        <input {...props('email')} type="email" autoComplete="email" placeholder="you@example.com" onChange={(e) => onChange({ email: e.target.value })} />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-cocoa-700">How would you like to receive it?</span>
        <Segmented
          label="Pickup or delivery"
          options={[
            { id: 'pickup', label: 'Pickup · free' },
            { id: 'delivery', label: `Delivery · ${formatPrice(DELIVERY_FEE)}` },
          ]}
          value={value.method}
          onChange={(method) => onChange({ method })}
        />
      </div>

      {value.method === 'delivery' && (
        <Field label="Delivery address" k="address" error={err('address')}>
          <input {...props('address')} autoComplete="street-address" placeholder="Street, number, city" onChange={(e) => onChange({ address: e.target.value })} />
        </Field>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={value.method === 'delivery' ? 'Delivery date' : 'Pickup date'} k="date" error={err('date')}>
          <input {...props('date')} type="date" min={earliestDate()} onChange={(e) => onChange({ date: e.target.value })} />
        </Field>
        <Field label="Time" k="timeSlot" error={err('timeSlot')}>
          <select {...props('timeSlot')} onChange={(e) => onChange({ timeSlot: e.target.value })}>
            <option value="">Choose a time</option>
            {TIME_SLOTS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Comments" optional k="comments" error={err('comments')}>
        <textarea
          {...props('comments')}
          rows={3}
          maxLength={600}
          placeholder="Allergies, colour references, the occasion…"
          onChange={(e) => onChange({ comments: e.target.value })}
        />
      </Field>
    </div>
  )
}

function Field({ label, k, error, optional, children }: { label: string; k: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${k}`} className="mb-1.5 block text-sm font-medium text-cocoa-700">
        {label}
        {optional && <span className="ml-1 font-normal text-cocoa-300">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`e-${k}`} role="alert" className="mt-1.5 text-sm text-raspberry-600">
          {error}
        </p>
      )}
    </div>
  )
}
