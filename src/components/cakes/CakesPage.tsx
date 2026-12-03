import { motion } from 'framer-motion'
import { READY_CAKES, type ReadyCake } from '../../data/cakes'
import { formatPrice } from '../../lib/format'
import { useT } from '../../i18n'

const photoUrl = (photo: string) => `${import.meta.env.BASE_URL}${photo}`

/** The catalogue of ready-made cakes: each cake on a soft pink circle. */
export function CakesPage({ onOrder }: { onOrder: (cake: ReadyCake) => void }) {
  const t = useT()
  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:pt-10">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent-500">{t('Ready to order')}</p>
      <h1 className="mt-2 font-display text-[40px] font-medium leading-[1.1] sm:text-5xl">{t('Our cakes')}</h1>
      <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-500">{t('Cakes we bake every day. Choose one, pick the filling and tell us when you need it.')}</p>

      <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
        {READY_CAKES.map((c, i) => (
          <motion.article
            key={c.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex flex-col items-center text-center"
          >
            <button
              type="button"
              onClick={() => onOrder(c)}
              aria-label={t('Order {name}', { name: t(c.name) })}
              className="group relative flex aspect-square w-[82%] max-w-[280px] items-center justify-center rounded-full bg-[radial-gradient(circle,#f8dfe5_0%,#f3cfd8_100%)] transition duration-300 hover:shadow-[0_0_0_8px_rgb(244_191_203/0.35)]"
            >
              <img
                src={photoUrl(c.photo)}
                alt={t(c.name)}
                loading="lazy"
                className="aspect-square w-[88%] object-contain drop-shadow-[0_12px_14px_rgb(59_35_41/0.2)] transition duration-300 group-hover:scale-[1.05]"
              />
            </button>
            <h2 className="mt-5 font-display text-[28px] font-medium leading-tight">{t(c.name)}</h2>
            <p className="mx-auto mt-1.5 max-w-[290px] text-sm leading-relaxed text-ink-500">{t(c.description)}</p>
            <p className="mt-1.5 text-[13px] text-ink-500">
              {t('Ø {n} cm', { n: c.diameterCm })} · {t('Serves about {n}', { n: c.servings })}
            </p>
            <div className="mt-auto flex flex-col items-center pt-3">
              <span className="font-display text-[26px] font-medium text-accent-600">{formatPrice(c.price)}</span>
              <button
                type="button"
                onClick={() => onOrder(c)}
                className="mt-3 rounded-full bg-accent-500 px-7 py-3 font-medium text-white shadow-lift transition hover:bg-accent-600"
              >
                {t('Order')}
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </main>
  )
}

export { photoUrl }
