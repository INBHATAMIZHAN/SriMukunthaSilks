# AI Saree Virtual Try-On — Implementation Notes

This implements the "AI Saree Virtual Try-On" feature from the spec, adapted
to this project's actual stack: **TanStack Start + Supabase (Lovable Cloud)**,
not the Express/MongoDB stack the original prompt assumed. The user-facing
flow is unchanged; only the backend plumbing is idiomatic to this codebase.

## What's included

- **"✨ AI Try Saree" button** on every saree card (`ProductCard.tsx`,
  `LiveSareeCard.tsx`), gated by `saree.tryOnEnabled`.
- **Full-screen try-on flow** (`src/components/tryon/`): choose mode → upload
  photo *or* enter measurements → staged "Preparing / Understanding /
  Draping / Creating" loading animation → result screen with a draggable
  before/after slider, Wishlist / Add to Cart / Buy Now, Regenerate, Change
  Photo, and Try Another Saree (reuses the same photo/measurements).
- **Client-side photo validation**: type (JPG/PNG/WEBP), size (10MB), with
  friendly error copy — matches spec section 4.
- **Measurements form**: height (ft/in), optional weight, body shape,
  optional bust/waist/hip/shoulder, skin-tone swatches, age range — all
  optional except height and body shape, per spec sections 7–9.
- **Backend layer** (`src/lib/tryon/server-functions.ts`): TanStack Start
  `createServerFn`s standing in for the spec's `/api/tryon/*` Express routes.
  Runs entirely server-side — the AI key and Supabase service-role key never
  reach the browser (spec section 20/31).
- **Pluggable AI provider adapter** (`src/lib/tryon/ai-provider.server.ts`):
  builds the two prompts from spec sections 26–27, sends the saree's
  `mainImage` + `galleryImages` + `tryOnReferenceImage` as clothing
  reference, and calls Gemini's image model (or a custom HTTP endpoint).
  **Runs in demo mode until you configure it** — see `.env.example`.
- **Supabase migration** (`supabase/migrations/20260809120000_ai_saree_tryon.sql`):
  `tryon_profiles` (saved measurement profiles, RLS-scoped per user),
  `tryon_results` (generation audit log/cache), and storage buckets for
  temporary customer photos (private) and saree reference images (public).
- **Privacy**: uploaded photos are only ever held in memory client-side and
  sent directly to the server function for generation — never written to
  storage unless a signed-in customer explicitly saves a profile with
  photo consent (spec section 17).

## Going live with real AI generation

1. Get an API key from your chosen provider (Gemini's image model is wired
   up out of the box).
2. Add to `.env`:
   ```
   AI_TRYON_PROVIDER=gemini
   AI_TRYON_API_KEY=your-key
   ```
3. Apply the Supabase migration (Lovable applies `supabase/migrations/*.sql`
   automatically; `src/integrations/supabase/types.ts` will regenerate to
   include `tryon_profiles`/`tryon_results` once that happens — until then a
   couple of calls in `server-functions.ts` use a single documented `any`
   cast, clearly marked, to bridge the gap).
4. To use a different provider, implement one function in
   `ai-provider.server.ts` (`callCustomEndpoint` is a ready-made template)
   and set `AI_TRYON_PROVIDER=custom` + `AI_TRYON_API_URL`.

## Known gaps / next steps

- **Admin panel** (spec section 19: per-saree AI Try-On toggle, reference
  image upload) isn't built — this project's saree catalogue is static
  (`src/data/sarees.ts`), so there's no admin UI to extend yet. The
  `tryOnEnabled` / `tryOnReferenceImage` fields exist on the data model and
  are respected by the UI, ready for whenever a real catalogue/admin exists.
- **Saved try-on profiles UI** (spec section 16: Edit/Delete profile) — the
  server functions (`saveTryOnProfile`, `getTryOnProfile`,
  `deleteTryOnProfile`) and DB table exist, but there's no settings screen
  wired up to call them yet.
- Mobile step-by-step layout (spec section 25) is handled responsively
  within the same modal rather than as distinct numbered steps.
