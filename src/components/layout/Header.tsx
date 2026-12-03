const SHOP = 'https://www.paulinecake.ae'

/** The Pauline script logo, in cream for the red header. */
export function Logo({ className = 'h-9 w-auto' }: { className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}brand/pauline-logo-light.svg`} alt="Pauline" className={className} />
}

const NAV = [
  { label: 'Online shop', href: `${SHOP}/` },
  { label: 'Fillings', href: `${SHOP}/fillings` },
  { label: 'Cake designs', href: `${SHOP}/custom-cakes` },
  { label: 'Wedding cakes', href: `${SHOP}/wedding-cakes` },
]

export function Header({ ordersCount, onOpenOrders }: { ordersCount: number; onOpenOrders: () => void }) {
  return (
    <header className="sticky top-0 z-30 bg-accent-500 text-cream-100 shadow-[0_2px_10px_rgb(0_0_0/0.12)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:h-[72px] sm:px-6">
        <div className="flex items-center gap-10">
          <a href={`${SHOP}/`} aria-label="Pauline — online shop">
            <Logo className="h-8 w-auto sm:h-10" />
          </a>
          <nav className="hidden items-center gap-8 text-[13px] font-medium uppercase tracking-[0.06em] lg:flex" aria-label="Pauline">
            <span className="border-b border-cream-100 pb-0.5">Design your cake</span>
            {NAV.map((n) => (
              <a key={n.label} href={n.href} className="opacity-85 transition hover:opacity-100">
                {n.label}
              </a>
            ))}
          </nav>
        </div>
        <button
          type="button"
          onClick={onOpenOrders}
          className="relative flex items-center gap-2 rounded-full border-2 border-cream-100 px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.04em] transition hover:bg-cream-100 hover:text-accent-500"
        >
          My orders
          {ordersCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cream-100 px-1.5 text-[11px] font-bold text-accent-500">{ordersCount}</span>
          )}
        </button>
      </div>
    </header>
  )
}
