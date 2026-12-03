export function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
      <circle cx="20" cy="20" r="20" fill="#fbe4e8" />
      <path d="M9 24h22v6a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#f2b8c6" />
      <path d="M12 17h16v7H12z" fill="#fff8f3" />
      <path d="M9 24c2 2.6 3.6 2.6 5.5 0 2 2.6 3.6 2.6 5.5 0 2 2.6 3.6 2.6 5.5 0 2 2.6 3.6 2.6 5.5 0" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="13" r="3.2" fill="#b8325a" />
      <path d="M20 10c.6-2.4 2.4-3.6 4.4-3.6" stroke="#5b3a29" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export function Header({ ordersCount, onOpenOrders }: { ordersCount: number; onOpenOrders: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-blush-100/80 bg-cream-100/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5" aria-label="Your Perfect Cake — home">
          <Logo />
          <span className="leading-none">
            <span className="block font-display text-[22px] font-semibold tracking-tight text-cocoa-900">Your Perfect Cake</span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.28em] text-cocoa-500 sm:block">Boutique cake studio</span>
          </span>
        </a>
        <button
          type="button"
          onClick={onOpenOrders}
          className="relative flex items-center gap-2 rounded-full border border-blush-200 bg-white px-4 py-2 text-sm font-medium text-cocoa-700 shadow-soft transition hover:border-blush-300 hover:text-raspberry-500"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
            <path d="M4 7h12l-1 10H5L4 7z" strokeLinejoin="round" />
            <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
          </svg>
          My orders
          {ordersCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-raspberry-500 px-1.5 text-[11px] font-semibold text-white">{ordersCount}</span>
          )}
        </button>
      </div>
    </header>
  )
}
