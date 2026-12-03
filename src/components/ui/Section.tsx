import type { ReactNode } from 'react'

export function Section({ title, hint, children, action }: { title: string; hint?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl font-medium text-ink-900">{title}</h3>
          {hint && <p className="mt-0.5 text-[15px] text-ink-500">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Grid({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const map = { 2: 'grid-cols-2', 3: 'grid-cols-2 sm:grid-cols-3', 4: 'grid-cols-2 sm:grid-cols-4' }
  return <div className={`grid gap-3 ${map[cols]}`}>{children}</div>
}
