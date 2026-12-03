import { describe, expect, it } from 'vitest'
import { earliestDate, validateCustomer } from './validation'
import type { CustomerDetails } from '../types'

const today = new Date(2026, 11, 3)
const ok: CustomerDetails = {
  name: 'Ana',
  phone: '+1 (555) 010-2030',
  email: '',
  date: '2026-12-05',
  timeSlot: '10:00 – 12:00',
  method: 'pickup',
  address: '',
  comments: '',
}

describe('validateCustomer', () => {
  it('accepts a complete pickup order', () => {
    expect(validateCustomer(ok, today)).toEqual({})
  })
  it('requires name, phone, date and time', () => {
    const e = validateCustomer({ ...ok, name: ' ', phone: '12', date: '', timeSlot: '' }, today)
    expect(Object.keys(e).sort()).toEqual(['date', 'name', 'phone', 'timeSlot'])
  })
  it('enforces the lead time', () => {
    expect(earliestDate(today)).toBe('2026-12-05')
    expect(validateCustomer({ ...ok, date: '2026-12-04' }, today).date).toMatch(/2 days/)
  })
  it('requires an address for delivery', () => {
    expect(validateCustomer({ ...ok, method: 'delivery' }, today).address).toBeDefined()
    expect(validateCustomer({ ...ok, method: 'delivery', address: '12 Rose Street' }, today)).toEqual({})
  })
  it('checks the optional email', () => {
    expect(validateCustomer({ ...ok, email: 'ana@' }, today).email).toBeDefined()
    expect(validateCustomer({ ...ok, email: 'ana@example.com' }, today)).toEqual({})
  })
})
