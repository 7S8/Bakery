import { useId, useMemo, type ReactNode } from 'react'
import type { CakeDesign } from '../../types'
import { CakePreview, Defs } from './CakePreview'
import { Ctx, type RenderCtx } from './parts'

/** Static, cropped render of a design — used for option previews and order history. */
export function CakeThumb({ design, crop = 'fit', className = 'h-full w-full' }: { design: CakeDesign; crop?: 'fit' | 'detail'; className?: string }) {
  return <CakePreview design={design} animated={false} crop={crop} className={className} title="" />
}

/** Renders a single cake part (cherry, bow, candle…) as an icon. */
export function PartIcon({ children, viewBox = '-20 -32 40 40', className = 'h-16 w-16' }: { children: ReactNode; viewBox?: string; className?: string }) {
  const raw = useId()
  const prefix = 'icon' + raw.replace(/[^a-zA-Z0-9]/g, '')
  const ctx = useMemo<RenderCtx>(() => ({ id: (n) => `${prefix}-${n}`, url: (n) => `url(#${prefix}-${n})`, animated: false }), [prefix])
  return (
    <Ctx.Provider value={ctx}>
      <svg viewBox={viewBox} className={className} aria-hidden>
        <Defs />
        {children}
      </svg>
    </Ctx.Provider>
  )
}
