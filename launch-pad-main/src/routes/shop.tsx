import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { priceOf } from "@/data/catalog";
import type { Saree } from "@/data/sarees";
import { useCatalog } from "@/lib/catalog-context";

type Search = { q?: string; cat?: string; budget?: boolean };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === "string" && s.q ? s.q : undefined,
    cat: typeof s.cat === "string" && s.cat ? s.cat : undefined,
    ...(s.budget === true || s.budget === "true" ? { budget: true } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Shop Sarees — Sri Mukuntha Silks" },
      {
        name: "description",
        content:
          "Shop silk, bridal, designer, cotton and festival sarees. Filter by price, colour, fabric and occasion.",
      },
    ],
  }),
  component: Shop,
});

const uniq = (items: Saree[], field: (saree: Saree) => string) =>
  [...new Set(items.map(field))].sort();
const SORTS = [
  ["relevance", "Relevance"],
  ["price-asc", "Price: Low to High"],
  ["price-desc", "Price: High to Low"],
  ["rating", "Customer Rating"],
  ["discount", "Discount"],
  ["new", "New Arrivals"],
] as const;
const PRICE_BANDS = [
  ["Under ₹10,000", 0, 10000],
  ["₹10,000 – ₹30,000", 10000, 30000],
  ["₹30,000 – ₹60,000", 30000, 60000],
  ["Above ₹60,000", 60000, Infinity],
] as const;
function Shop() {
  const { q, cat, budget } = Route.useSearch();
  const { sarees } = useCatalog();
  const navigate = useNavigate();
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>("relevance");
  const [cats, setCats] = useState<string[]>(cat ? [cat] : []);
  const [fabrics, setFabrics] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [occasions, setOccasions] = useState<string[]>([]);
  const [band, setBand] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [onSale, setOnSale] = useState(false);
  const [panel, setPanel] = useState(false);

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const list = useMemo(() => {
    let r = sarees.filter((s) => {
      if (
        q &&
        !`${s.title} ${s.category} ${s.color} ${s.fabric} ${s.occasion} ${s.description}`
          .toLowerCase()
          .includes(q.toLowerCase())
      )
        return false;
      if (budget && priceOf(s) >= 10000) return false;
      if (cats.length && !cats.includes(s.category)) return false;
      if (fabrics.length && !fabrics.includes(s.fabric)) return false;
      if (colors.length && !colors.includes(s.color)) return false;
      if (occasions.length && !occasions.includes(s.occasion)) return false;
      if (
        band !== null &&
        !(priceOf(s) >= PRICE_BANDS[band][1] && priceOf(s) < PRICE_BANDS[band][2])
      )
        return false;
      if (s.rating < minRating) return false;
      if (inStock && s.stock === 0) return false;
      if (onSale && !s.discountPrice) return false;
      return true;
    });
    const disc = (s: (typeof r)[number]) =>
      s.discountPrice ? (s.price - s.discountPrice) / s.price : 0;
    r = [...r].sort((a, b) =>
      sort === "price-asc"
        ? priceOf(a) - priceOf(b)
        : sort === "price-desc"
          ? priceOf(b) - priceOf(a)
          : sort === "rating"
            ? b.rating - a.rating
            : sort === "discount"
              ? disc(b) - disc(a)
              : sort === "new"
                ? Number(b.isNewArrival) - Number(a.isNewArrival)
                : Number(b.isFeatured) - Number(a.isFeatured) || b.reviews - a.reviews,
    );
    return r;
  }, [sarees, q, budget, cats, fabrics, colors, occasions, band, minRating, inStock, onSale, sort]);

  const active =
    cats.length +
    fabrics.length +
    colors.length +
    occasions.length +
    (band !== null ? 1 : 0) +
    (minRating ? 1 : 0) +
    Number(inStock) +
    Number(onSale) +
    Number(budget);
  const clear = () => {
    setCats([]);
    setFabrics([]);
    setColors([]);
    setOccasions([]);
    setBand(null);
    setMinRating(0);
    setInStock(false);
    setOnSale(false);
    if (q || cat || budget) navigate({ to: "/shop", search: {} as never });
  };

  const Group = ({
    title,
    opts,
    sel,
    set,
  }: {
    title: string;
    opts: string[];
    sel: string[];
    set: (v: string[]) => void;
  }) => (
    <fieldset className="border-b border-border pb-5">
      <legend className="mb-3 text-[0.65rem] tracking-[0.3em] text-maroon uppercase">
        {title}
      </legend>
      <div className="space-y-2">
        {opts.map((o) => (
          <label
            key={o}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground"
          >
            <input
              type="checkbox"
              checked={sel.includes(o)}
              onChange={() => toggle(sel, set, o)}
              className="h-4 w-4 accent-[oklch(0.32_0.12_18)]"
            />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );

  const filters = (
    <div className="space-y-5">
      <Group title="Category" opts={uniq(sarees, (s) => s.category)} sel={cats} set={setCats} />
      <fieldset className="border-b border-border pb-5">
        <legend className="mb-3 text-[0.65rem] tracking-[0.3em] text-maroon uppercase">
          Price
        </legend>
        <div className="space-y-2">
          {PRICE_BANDS.map(([label], i) => (
            <label key={label} className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="radio"
                name="band"
                checked={band === i}
                onChange={() => setBand(i)}
                className="h-4 w-4 accent-[oklch(0.32_0.12_18)]"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Group title="Fabric" opts={uniq(sarees, (s) => s.fabric)} sel={fabrics} set={setFabrics} />
      <Group title="Colour" opts={uniq(sarees, (s) => s.color)} sel={colors} set={setColors} />
      <Group
        title="Occasion"
        opts={uniq(sarees, (s) => s.occasion)}
        sel={occasions}
        set={setOccasions}
      />
      <fieldset className="border-b border-border pb-5">
        <legend className="mb-3 text-[0.65rem] tracking-[0.3em] text-maroon uppercase">
          Customer rating
        </legend>
        {[4.5, 4, 3].map((r) => (
          <label key={r} className="mb-2 flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="radio"
              name="rating"
              checked={minRating === r}
              onChange={() => setMinRating(r)}
              className="h-4 w-4 accent-[oklch(0.32_0.12_18)]"
            />
            {r}★ &amp; above
          </label>
        ))}
      </fieldset>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="h-4 w-4 accent-[oklch(0.32_0.12_18)]"
        />
        In stock only
      </label>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={onSale}
          onChange={(e) => setOnSale(e.target.checked)}
          className="h-4 w-4 accent-[oklch(0.32_0.12_18)]"
        />
        On offer
      </label>
    </div>
  );

  return (
    <main className="bg-background pt-28 pb-28 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl text-maroon sm:text-5xl">
              {budget
                ? "Affordable Sarees Under ₹10,000"
                : q
                  ? `Results for “${q}”`
                  : "Shop All Sarees"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {list.length} saree{list.length === 1 ? "" : "s"} found
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPanel(true)}
              className="flex items-center gap-2 rounded-full border border-maroon/30 px-4 py-2 text-xs tracking-widest text-maroon uppercase lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters{active ? ` (${active})` : ""}
            </button>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="hidden sm:inline">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="rounded-full border border-border bg-card px-4 py-2 text-xs text-maroon focus:outline-none"
              >
                {SORTS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {active > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {[...cats, ...fabrics, ...colors, ...occasions].map((c) => (
              <span key={c} className="rounded-full bg-secondary px-3 py-1 text-xs text-maroon">
                {c}
              </span>
            ))}
            <button
              onClick={clear}
              className="text-xs tracking-widest text-maroon underline uppercase"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-3">
              {filters}
            </div>
          </aside>

          <div>
            {list.length === 0 ? (
              <div className="rounded-3xl bg-card p-14 text-center shadow-soft">
                <p className="font-display text-2xl text-maroon">No sarees match your filters</p>
                <button
                  onClick={clear}
                  className="mt-6 rounded-full bg-maroon px-7 py-3 text-xs tracking-[0.25em] text-cream uppercase"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {list.map((s, i) => (
                    <ProductCard key={s.id} saree={s} index={i} />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {panel && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setPanel(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col bg-background">
            <div className="flex items-center justify-between border-b border-border p-4">
              <span className="font-display text-xl text-maroon">Filters</span>
              <button aria-label="Close filters" onClick={() => setPanel(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filters}</div>
            <div className="flex gap-3 border-t border-border p-4">
              <button
                onClick={clear}
                className="flex-1 rounded-full border border-maroon/30 py-3 text-xs tracking-widest text-maroon uppercase"
              >
                Clear
              </button>
              <button
                onClick={() => setPanel(false)}
                className="flex-1 rounded-full bg-maroon py-3 text-xs tracking-widest text-cream uppercase"
              >
                Show {list.length}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
