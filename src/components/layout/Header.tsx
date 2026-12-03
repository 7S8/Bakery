export function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
      <circle cx="20" cy="20" r="19.25" fill="none" stroke="#A8895F" strokeWidth="1" />
      <circle cx="20" cy="20" r="16.5" fill="none" stroke="#A8895F" strokeWidth="0.5" />
      <path d="M13 27.5h14M14.5 27.5v-5h11v5M16.5 22.5v-4.5h7v4.5M20 18v-3" fill="none" stroke="#1F1A17" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="13.6" r="1.2" fill="#A8895F" />
    </svg>
  )
}

export function Header({ ordersCount, onOpenOrders }: { ordersCount: number; onOpenOrders: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-sand-100/80 bg-cream-100/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5" aria-label="Your Perfect Cake — home">
          <Logo />
          <span className="leading-none">
            <span className="block font-display text-[22px] font-semibold tracking-tight text-ink-900">Your Perfect Cake</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.28em] text-ink-500 sm:block">Boutique cake studio</span>
          </span>
        </a>
        <button
          type="button"
          onClick={onOpenOrders}
          className="relative flex items-center gap-2 rounded-full border border-sand-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 shadow-soft transition hover:border-sand-300 hover:text-accent-500"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
            <path d="M4 7h12l-1 10H5L4 7z" strokeLinejoin="round" />
            <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
          </svg>
          My orders
          {ordersCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1.5 text-[11px] font-semibold text-white">{ordersCount}</span>
          )}
        </button>
      </div>
    </header>
  )
}
