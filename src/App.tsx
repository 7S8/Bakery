import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { STEPS } from './data/steps'
import { calculatePrice } from './lib/pricing'
import { deleteOrder, listOrders, submitOrder } from './lib/orderService'
import { useCakeDesign } from './state/useCakeDesign'
import type { CustomerDetails, OrderRecord } from './types'
import { Header, Tabs, type Tab } from './components/layout/Header'
import { CakesPage } from './components/cakes/CakesPage'
import { ReadyCakeOrder } from './components/cakes/ReadyCakeOrder'
import type { ReadyCake } from './data/cakes'
import { PreviewPanel } from './components/layout/PreviewPanel'
import { Stepper } from './components/layout/Stepper'
import { OrderConfirmation } from './components/order/OrderConfirmation'
import { OrdersDrawer } from './components/order/OrdersDrawer'
import { ColorStep } from './components/steps/ColorStep'
import { CoatingStep } from './components/steps/CoatingStep'
import { FinishingStep } from './components/steps/FinishingStep'
import { FrostingStep } from './components/steps/FrostingStep'
import { ORDER_FORM_ID, ReviewStep, Spinner } from './components/steps/ReviewStep'
import { StructureStep } from './components/steps/StructureStep'
import { AnimatedPrice } from './components/ui/AnimatedPrice'
import { useT } from './i18n'

const EMPTY_CUSTOMER: CustomerDetails = { name: '', phone: '', email: '', date: '', timeSlot: '', method: 'pickup', address: '', comments: '' }
const LAST = STEPS.length - 1

export default function App() {
  const { design, canUndo, dispatch } = useCakeDesign()
  const t = useT()
  const [step, setStep] = useState(0)
  const [customer, setCustomer] = useState<CustomerDetails>(EMPTY_CUSTOMER)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<OrderRecord | null>(null)
  const [orders, setOrders] = useState<OrderRecord[]>(() => listOrders())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [tab, setTabState] = useState<Tab>(() => (window.location.hash === '#cakes' ? 'cakes' : 'design'))
  const [orderingCake, setOrderingCake] = useState<ReadyCake | null>(null)
  const setTab = useCallback((next: Tab) => {
    setTabState(next)
    window.history.replaceState(null, '', next === 'cakes' ? '#cakes' : window.location.pathname + window.location.search)
    window.scrollTo({ top: 0 })
  }, [])
  useEffect(() => {
    const onHash = () => setTabState(window.location.hash === '#cakes' ? 'cakes' : 'design')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  // On small screens the sticky preview shrinks once the customer scrolls into the options.
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const pricing = useMemo(() => calculatePrice(design, customer.method, t), [design, customer.method, t])

  const goTo = useCallback((i: number) => {
    setStep(Math.max(0, Math.min(LAST, i)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const reset = () => {
    dispatch({ type: 'reset' })
    setToast(t('Design reset to the default cake.'))
  }

  const placeOrder = async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const order = await submitOrder({ design, customer, pricing: calculatePrice(design, customer.method, t) })
      setOrders(listOrders())
      setConfirmed(order)
    } catch (e) {
      setSubmitError(e instanceof Error ? t(e.message) : t('Something went wrong. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  const stepProps = { design, dispatch }
  const current = STEPS[step]

  return (
    <div className={`min-h-dvh lg:pb-12 ${tab === 'design' ? 'pb-28' : ''}`}>
      <Header ordersCount={orders.length} onOpenOrders={() => setDrawerOpen(true)} tab={tab} onTab={setTab} />
      <div className="px-3 pt-3 lg:hidden">
        <Tabs tab={tab} onTab={setTab} />
      </div>

      {tab === 'cakes' && <CakesPage onOrder={setOrderingCake} />}

      {tab === 'design' && (
      <main className="mx-auto max-w-7xl lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:px-6 lg:pt-8">
        {/* Preview: sticky under the header on mobile, sticky column on desktop */}
        <div className="sticky top-16 z-20 bg-cream-100 px-3 pb-2 pt-3 lg:top-24 lg:h-[calc(100dvh-8rem)] lg:bg-transparent lg:p-0">
          <div className={`transition-[height] duration-300 ease-out lg:h-full ${compact ? 'h-[27dvh] min-h-[190px]' : 'h-[40dvh] min-h-[260px]'}`}>
            <PreviewPanel design={design} total={pricing.total} canUndo={canUndo} onUndo={() => dispatch({ type: 'undo' })} onReset={reset} />
          </div>
        </div>

        <div className="step-content px-4 pt-4 sm:px-6 lg:px-0 lg:pt-0">
          <div className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent-500">{t('Design your dream cake')}</p>
          </div>
          <div className="lg:mt-4">
            <Stepper step={step} onStep={goTo} />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="pt-6"
            >
              <h2 className="font-display text-[40px] font-medium leading-[1.1] sm:text-5xl">{t(current.title)}</h2>
              <p className="mb-7 mt-3 text-[17px] leading-relaxed text-ink-500">{t(current.subtitle)}</p>

              {current.id === 'structure' && <StructureStep {...stepProps} />}
              {current.id === 'colors' && <ColorStep {...stepProps} />}
              {current.id === 'frosting' && <FrostingStep {...stepProps} />}
              {current.id === 'coating' && <CoatingStep {...stepProps} />}
              {current.id === 'touches' && <FinishingStep {...stepProps} />}
              {current.id === 'review' && (
                <ReviewStep
                  {...stepProps}
                  customer={customer}
                  onCustomerChange={(patch) => setCustomer((c) => ({ ...c, ...patch }))}
                  pricing={pricing}
                  onSubmit={placeOrder}
                  submitting={submitting}
                  submitError={submitError}
                  onEdit={goTo}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Desktop navigation */}
          <div className="mt-10 hidden items-center justify-between border-t border-sand-100 pt-6 lg:flex">
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={step === 0}
              className="rounded-full px-5 py-3 font-medium text-ink-700 transition hover:bg-white disabled:invisible"
            >
              ← {step > 0 ? t(STEPS[step - 1].short) : ''}
            </button>
            {step < LAST && (
              <button type="button" onClick={() => goTo(step + 1)} className="rounded-full bg-accent-500 px-7 py-3.5 font-medium text-white shadow-lift transition hover:bg-accent-600">
                {t('Next: {step}', { step: t(STEPS[step + 1].short) })} →
              </button>
            )}
          </div>
        </div>
      </main>
      )}

      {tab === 'design' && (
        <>
      {/* Mobile bottom bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-100 bg-white/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={step === 0}
              aria-label={t('Previous step')}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-sand-200 text-ink-700 transition disabled:opacity-30"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12.5 4.5L7 10l5.5 5.5" />
              </svg>
            </button>
            <div className="min-w-0 flex-1 leading-tight">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-500">{t('Total')}</span>
              <AnimatedPrice value={pricing.total} className="font-display text-2xl font-medium tabular-nums text-accent-600" />
            </div>
            {step < LAST ? (
              <button type="button" onClick={() => goTo(step + 1)} className="h-12 rounded-full bg-accent-500 px-6 font-medium text-white shadow-lift transition active:bg-accent-600">
                {t('Next')}
              </button>
            ) : (
              <button
                type="submit"
                form={ORDER_FORM_ID}
                disabled={submitting}
                className="flex h-12 items-center gap-2 rounded-full bg-accent-500 px-6 font-medium text-white shadow-lift transition active:bg-accent-600 disabled:opacity-70"
              >
                {submitting && <Spinner />}
                {submitting ? t('Placing…') : t('Place order')}
              </button>
            )}
          </div>
        </div>
        </>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-0 bottom-24 z-40 mx-auto flex w-max max-w-[92vw] items-center gap-3 rounded-full bg-ink-900 py-2 pl-5 pr-2 text-sm text-white shadow-2xl lg:bottom-8"
          >
            {toast}
            {canUndo && (
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'undo' })
                  setToast(null)
                }}
                className="rounded-full bg-white/15 px-3 py-1.5 font-medium transition hover:bg-white/25"
              >
                {t('Undo')}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ReadyCakeOrder
        cake={orderingCake}
        customer={customer}
        onCustomerChange={(patch) => setCustomer((c) => ({ ...c, ...patch }))}
        onClose={() => setOrderingCake(null)}
        onOrdered={(order) => {
          setOrderingCake(null)
          setOrders(listOrders())
          setConfirmed(order)
        }}
      />

      <OrderConfirmation
        order={confirmed}
        onClose={() => setConfirmed(null)}
        onNewDesign={() => {
          setConfirmed(null)
          dispatch({ type: 'reset' })
          setCustomer((c) => ({ ...EMPTY_CUSTOMER, name: c.name, phone: c.phone, email: c.email }))
          setTab('design')
          goTo(0)
        }}
        onViewOrders={() => {
          setConfirmed(null)
          setDrawerOpen(true)
        }}
      />

      <OrdersDrawer
        open={drawerOpen}
        orders={orders}
        onClose={() => setDrawerOpen(false)}
        onDelete={(id) => {
          deleteOrder(id)
          setOrders(listOrders())
        }}
        onEditCopy={(o) => {
          dispatch({ type: 'load', design: o.design })
          setDrawerOpen(false)
          setTab('design')
          goTo(0)
          setToast(t('Design from {id} loaded — make it your own.', { id: o.id }))
        }}
      />
    </div>
  )
}
