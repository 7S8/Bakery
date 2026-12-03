import { useLang } from '../../i18n'

/** Amirhanova Bakery logo: the name in script, "BAKERY" between two fine brass lines. */
export function Logo({ className = 'h-12 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="14 22 352 110" overflow="visible" className={className} role="img" aria-label="Amirhanova Bakery">
      <text x="190" y="92" textAnchor="middle" fontFamily="'Great Vibes', cursive" fontSize="84" fill="currentColor">
        Amirhanova
      </text>
      <line x1="95" y1="118" x2="150" y2="118" stroke="#DC97A6" strokeWidth="1.6" />
      <line x1="230" y1="118" x2="285" y2="118" stroke="#DC97A6" strokeWidth="1.6" />
      <text x="190" y="123" textAnchor="middle" fontFamily="'Jost', sans-serif" fontWeight="500" fontSize="15" letterSpacing="6" fill="currentColor">
        BAKERY
      </text>
    </svg>
  )
}

export type Tab = 'design' | 'cakes'

/** Switches between the cake designer and the ready-made cakes. */
export function Tabs({ tab, onTab, className = '' }: { tab: Tab; onTab: (t: Tab) => void; className?: string }) {
  const { t } = useLang()
  const items: { id: Tab; label: string }[] = [
    { id: 'design', label: t('Design a cake') },
    { id: 'cakes', label: t('Our cakes') },
  ]
  return (
    <nav aria-label={t('Sections')} className={`flex rounded-full border border-sand-200 bg-white p-1 shadow-soft ${className}`}>
      {items.map((i) => (
        <button
          key={i.id}
          type="button"
          aria-current={tab === i.id ? 'page' : undefined}
          onClick={() => onTab(i.id)}
          className={[
            'flex-1 whitespace-nowrap rounded-full px-5 py-2 text-sm font-medium transition',
            tab === i.id ? 'bg-accent-500 text-white shadow-lift' : 'text-ink-700 hover:text-accent-500',
          ].join(' ')}
        >
          {i.label}
        </button>
      ))}
    </nav>
  )
}

export function Header({ ordersCount, onOpenOrders, tab, onTab }: { ordersCount: number; onOpenOrders: () => void; tab: Tab; onTab: (t: Tab) => void }) {
  const { lang, setLang, t } = useLang()
  return (
    <header className="sticky top-0 z-30 border-b border-accent-400/40 bg-cream-100/90 backdrop-blur-md">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href={import.meta.env.BASE_URL} className="flex items-center text-accent-600" aria-label={t('Amirhanova Bakery — home')}>
          <Logo className="h-[46px] w-auto sm:h-[58px]" />
        </a>
        <Tabs tab={tab} onTab={onTab} className="hidden lg:flex" />
        <div className="flex items-center gap-2 sm:gap-3">
        <div role="radiogroup" aria-label={t('Language')} className="flex rounded-full border border-sand-200 bg-white p-0.5 text-xs font-semibold shadow-soft">
          {(['en', 'ru'] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={lang === l}
              aria-label={l === 'en' ? 'English' : 'Русский'}
              onClick={() => setLang(l)}
              className={['rounded-full px-2.5 py-1.5 uppercase tracking-wider transition', lang === l ? 'bg-accent-500 text-white' : 'text-ink-500 hover:text-ink-900'].join(' ')}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenOrders}
          aria-label={t('My orders')}
          className="relative flex items-center gap-2 rounded-full border border-sand-200 bg-white px-3 py-2 text-sm font-medium sm:px-4 text-ink-700 shadow-soft transition hover:border-sand-300 hover:text-accent-500"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
            <path d="M4 7h12l-1 10H5L4 7z" strokeLinejoin="round" />
            <path d="M7.5 7V5.5a2.5 2.5 0 0 1 5 0V7" />
          </svg>
          <span className="max-sm:hidden">{t('My orders')}</span>
          {ordersCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1.5 text-[11px] font-semibold text-white">{ordersCount}</span>
          )}
        </button>
        </div>
      </div>
    </header>
  )
}
