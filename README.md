# Amirhanova Bakery — interactive cake configurator

A mobile-first boutique cake studio where customers design a cake step by step, see it update live, watch the price recalculate and place an order.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · hand-written layered SVG renderer.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # pricing, validation and state unit tests (Vitest)
npm run build    # type-check + production build into dist/
```

## What it does

Seven guided steps, with a progress bar, clickable step pills, Back/Next buttons and a sticky live preview:

1. **Structure**: round / square / heart, 1–3 tiers, three sizes (with servings), sponge flavour, plus four ready-made signature designs to start from.
2. **Colours**: ten swatches plus a custom colour picker, applied to all tiers or one tier at a time.
3. **Frosting & cream**: smooth, combed, palette knife, buttercream ruffles, semi-naked; piping colour; top and base borders (shell, beads, frill, rosettes, vintage Lambeth with swags).
4. **Coating**: chocolate drip, full ganache or whipped cream, in several chocolate/cream colours, smooth or textured.
5. **Decorations**: cherries, cream crown, satin ribbon, bow, sugar pearls, sugar roses, sprinkles, strawberries, macarons, butterflies, gold leaf, heart topper. Each one toggles on and off, and some come in colour variants.
6. **Final touches**: inscription (3 letterings, on top or on the front, 6 colours), striped / gold / number candles, sparkler, edible shimmer, gift box, greeting card.
7. **Review & order**: final preview, every selection (with Edit links), itemised price breakdown, and the customer form (name, phone, optional email, pickup or delivery, date with a 2-day lead time, time slot, address, comments).

Undo, "start over" (also undoable) and an auto-saved draft (localStorage) mean customers never lose their work. "My orders" lists placed orders with their rendered cake, breakdown, and "Edit a copy".

## The live preview

The cake is **not an image**. `src/components/preview/` draws it from the design state as layered SVG:

- `geometry.ts`: each tier is an outline (circle, rounded superellipse, parametric heart) projected with a slight tilt and perspective, then extruded. One renderer handles every shape.
- `Tier.tsx`: sides, textures, drips, ribbons, piping, and per-tier decorations, painted back to front so items on the front of a lower tier overlap the tiers above.
- `parts.tsx`: cherries, roses, bows, butterflies, macarons, strawberries, candles with flickering flames, topper, sparkler.
- Framer Motion animates tiers dropping in and decorations popping in and out. Colours cross-fade with CSS transitions. Seeded randomness keeps sprinkles and drips identical on every render.

Option cards show thumbnails of **the customer's own cake** with that option applied.

## Pricing

All prices live in **`src/data/options.ts`**: base price per size, shape surcharge, additional tiers (scaled by size), per-tier frosting, borders and coatings, decorations (flat or per tier), custom colour matching, inscription, candles (per candle / per digit), extras and delivery. `src/lib/pricing.ts` turns a design into grouped line items and a total. It is a pure function covered by unit tests.

## Publishing

`.github/workflows/deploy.yml` runs on every push to `main`: it runs the tests, builds the site and publishes `dist/` to the **`gh-pages`** branch. Never edit that branch by hand, because each deploy replaces it.

One-time setup: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then **Branch: `gh-pages`**, folder **`/ (root)`**, and **Save**. The site is served at `https://<user>.github.io/<repo>/`.

## Orders: mock backend (important)

**No bakery is connected.** By default `src/lib/orderService.ts` runs in **demo mode**: a submitted order is validated, given an order number and saved only in the browser's `localStorage` (`ypc.orders.v1`). Nobody is notified and no payment is taken. The UI says so on the form, in the confirmation and in "My orders".

To connect a real backend, create `.env.local`:

```
VITE_ORDER_ENDPOINT=https://your-api.example.com/orders
```

The full order (design, customer details, price breakdown) is then POSTed there as JSON. It is reported as sent only when the server replies with a 2xx status. Prices are calculated in the browser, so a real backend should recalculate them server-side (the pricing module has no browser dependencies and can be reused).

## Known limitations

- The cake is a stylised 2.5D illustration, not a photograph or a 3D model. The camera angle is fixed.
- There are no product photos: the "signature designs" and all thumbnails are rendered live by the same SVG engine.
- No payment, accounts, or bakery admin. Those need a real backend.
