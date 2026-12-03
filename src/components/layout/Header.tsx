/** Amirhanova Bakery monogram: a serif "A" under a shop-window arch. */
export function Logo() {
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
      <rect width="40" height="40" rx="10" fill="#23392F" />
      <path d="M11 33V17.5a9 9 0 0 1 18 0V33" fill="none" stroke="#B08D57" strokeWidth="1.3" />
      <path d="M15.3 29.5 20 14.5l4.7 15M17 24.6h6" fill="none" stroke="#F6F1E7" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Header({ ordersCount, onOpenOrders }: { ordersCount: number; onOpenOrders: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-accent-400/40 bg-cream-100/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="flex items-center gap-2.5" aria-label="Amirhanova Bakery — home">
          <Logo />
          <span className="leading-none">
            <span className="block font-display text-[24px] font-semibold tracking-tight text-accent-600">Amirhanova</span>
            <span className="block text-[9.5px] font-medium uppercase tracking-[0.42em] text-accent-400">Bakery</span>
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
