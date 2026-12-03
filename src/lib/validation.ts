import { LEAD_TIME_DAYS } from '../data/options'
import type { CustomerDetails } from '../types'

export type FormErrors = Partial<Record<keyof CustomerDetails, string>>

/** yyyy-mm-dd for a local date. */
export function toISODate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function earliestDate(today = new Date()): string {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + LEAD_TIME_DAYS)
  return toISODate(d)
}

export function validateCustomer(c: CustomerDetails, today = new Date()): FormErrors {
  const errors: FormErrors = {}
  if (c.name.trim().length < 2) errors.name = 'Please tell us your name.'
  const digits = c.phone.replace(/\D/g, '')
  if (!/^[+\d][\d\s().-]*$/.test(c.phone.trim()) || digits.length < 7 || digits.length > 15)
    errors.phone = 'Please enter a valid phone number.'
  if (c.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) errors.email = 'This email address looks incomplete.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.date)) errors.date = 'Please choose a date.'
  else if (c.date < earliestDate(today)) errors.date = `We need at least ${LEAD_TIME_DAYS} days to bake your cake.`
  if (!c.timeSlot) errors.timeSlot = 'Please choose a time.'
  if (c.method === 'delivery' && c.address.trim().length < 6) errors.address = 'Please enter the delivery address.'
  if (c.comments.length > 600) errors.comments = 'Please keep comments under 600 characters.'
  return errors
}
