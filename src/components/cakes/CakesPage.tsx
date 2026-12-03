import { motion } from 'framer-motion'
import { READY_CAKES, type ReadyCake } from '../../data/cakes'
import { formatPrice } from '../../lib/format'
import { useT } from '../../i18n'

const photoUrl = (photo: string) => `${import.meta.env.BASE_URL}${photo}`

/** The catalogue of ready-made cakes. */
export function CakesPage({ onOrder }: { onOrder: (cake: ReadyCake) => void }) {
  const t = useT()
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent-500">{t('Ready to order')}</p>
      <h1 className="mt-2 font-display text-[40px] font-medium leading-[1.1] sm:text-5xl">{t('Our cakes')}</h1>
      <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-500">{t('Cakes we bake every day. Choose one, pick the filling and tell us when you need it.')}</p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {READY_CAKES.map((c) => (
          <motion.article
            key={c.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col overflow-hidden rounded-xl border border-sand-100 bg-white shadow-soft"
          >
            <button type="button" onClick={() => onOrder(c)} className="group block bg-white p-6" aria-label={t('Order {name}', { name: t(c.name) })}>
              <img src={photoUrl(c.photo)} alt={t(c.name)} loading="lazy" className="mx-auto aspect-square w-full object-contain transition duration-300 group-hover:scale-[1.03]" />
            </button>
            <div className="flex flex-1 flex-col border-t border-sand-100 p-5">
              <h2 className="font-display text-[26px] font-medium leading-tight">{t(c.name)}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{t(c.description)}</p>
              <p className="mt-2 text-[13px] text-ink-500">
                {t('Ø {n} cm', { n: c.diameterCm })} · {t('Serves about {n}', { n: c.servings })}
              </p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <span className="font-display text-[28px] font-medium text-accent-600">{formatPrice(c.price)}</span>
                <button
                  type="button"
                  onClick={() => onOrder(c)}
                  className="rounded-full bg-accent-500 px-6 py-3 font-medium text-white shadow-lift transition hover:bg-accent-600"
                >
                  {t('Order')}
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </main>
  )
}

export { photoUrl }
