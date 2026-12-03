/**
 * Order submission.
 *
 * MOCK BACKEND: unless `VITE_ORDER_ENDPOINT` is configured, orders are only
 * stored in this browser's localStorage. Nothing is sent to a bakery.
 *
 * To connect a real backend, set `VITE_ORDER_ENDPOINT` (see README). The order
 * is then POSTed there as JSON and is only reported as sent when the server
 * answers with a 2xx status.
 */
import type { CakeDesign, CustomerDetails, OrderRecord, PriceBreakdown } from '../types'

const STORAGE_KEY = 'ypc.orders.v1'
const ENDPOINT: string | undefined = import.meta.env?.VITE_ORDER_ENDPOINT

export const isDemoMode = !ENDPOINT

function read(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function write(list: OrderRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
}

export function makeOrderId(now = Date.now(), rand = Math.random): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  for (let i = 0; i < 4; i++) suffix += alphabet[Math.floor(rand() * alphabet.length)]
  return `AMB-${now.toString(36).slice(-4).toUpperCase()}${suffix}`
}

export function listOrders(): OrderRecord[] {
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function deleteOrder(id: string) {
  write(read().filter((o) => o.id !== id))
}

export async function submitOrder(input: {
  design: CakeDesign
  customer: CustomerDetails
  pricing: PriceBreakdown
  cake?: OrderRecord['cake']
}): Promise<OrderRecord> {
  const order: OrderRecord = {
    id: makeOrderId(),
    createdAt: new Date().toISOString(),
    design: input.design,
    customer: input.customer,
    pricing: input.pricing,
    status: 'saved-locally',
    ...(input.cake ? { cake: input.cake } : {}),
  }

  if (ENDPOINT) {
    const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
    if (!res.ok) throw new Error(`The bakery could not accept the order (error ${res.status}). Please try again.`)
    order.status = 'sent'
  } else {
    // Simulated network latency so the UI's loading state is visible in demo mode.
    await new Promise((r) => setTimeout(r, 900))
  }

  try {
    write([...read(), order])
  } catch {
    if (!ENDPOINT) throw new Error('Your browser storage is full or disabled, so the order could not be saved.')
  }
  return order
}
