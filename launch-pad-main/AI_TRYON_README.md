# AI Saree Virtual Try-On — Implementation Notes

This implements the "AI Saree Virtual Try-On" feature from the spec, adapted
to this project's actual stack: **TanStack Start + Supabase (Lovable Cloud)**,
not the Express/MongoDB stack the original prompt assumed. The user-facing
flow is unchanged; only the backend plumbing is idiomatic to this codebase.

## What's included

- **"✨ AI Try Saree" button** on every saree card (`ProductCard.tsx`,
  `LiveSareeCard.tsx`), gated by `saree.tryOnEnabled`.
- **Full-screen try-on flow** (`src/components/tryon/`): choose mode → upload
  photo _or_ enter measurements → staged "Preparing / Understanding /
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
  reference, and calls Gemini's image model (or the Lovable gateway/custom
  HTTP endpoint). It requires a server-side provider key; it does not return
  a fake/demo image when generation is unavailable.
- **Supabase migration** (`supabase/migrations/20260809120000_ai_saree_tryon.sql`):
  `tryon_profiles` (saved measurement profiles, RLS-scoped per user),
  `tryon_results` (generation audit log/cache), and storage buckets for
  temporary customer photos (private) and saree reference images (public).
- **Privacy**: uploaded photos are only ever held in memory client-side and
  sent directly to the server function for generation — never written to
  storage unless a signed-in customer explicitly saves a profile with
  photo consent (spec section 17).

## Going live with real AI generation

1. Get a Gemini API key from Google AI Studio, or choose another supported
   provider.
2. Add to `.env`:
   ```
   AI_PROVIDER=gemini
   AI_API_KEY=your-key
   AI_MODEL=gemini-2.5-flash-image
   ```
   In Render, add these as server environment variables (never `VITE_`).
   Connecting Supabase does not provide an AI provider key.
3. Optional Supabase auditing/profile persistence uses `SUPABASE_URL` plus
   `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`. Generation still
   works if Supabase auditing is unavailable.
4. To use the Lovable gateway, set `AI_PROVIDER=lovable` and
   `LOVABLE_API_KEY`. For a custom image-to-image endpoint, set
   `AI_PROVIDER=custom`, `AI_API_KEY`, and `AI_API_URL`.
5. The cost-incurring `/api/public/tryon-test` diagnostic route is disabled
   unless `TRYON_DIAGNOSTIC_TOKEN` is configured and sent as a bearer token.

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
