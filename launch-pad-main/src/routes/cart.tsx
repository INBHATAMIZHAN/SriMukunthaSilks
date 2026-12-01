import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, Tag, Trash2 } from "lucide-react";
import { priceOf } from "@/data/catalog";
import { inr } from "@/data/sarees";
import { COUPONS, FREE_SHIPPING_ABOVE } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { PriceSummary } from "@/components/shop/PriceSummary";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "My Bag — Sri Mukuntha Silks" }] }),
  component: Cart,
});

function Cart() {
  const { sarees } = useCatalog();
  const { cart, setQty, removeFromCart, toggleWish, totals, coupon, applyCoupon, removeCoupon } =
    useStore();
  const [code, setCode] = useState("");
  const lines = cart
    .map((l) => ({ ...l, saree: sarees.find((saree) => saree.id === l.id) }))
    .filter((l) => l.saree);
  const toFree = Math.max(
    0,
    FREE_SHIPPING_ABOVE -
      (totals.subtotal - totals.firstOrderOff - totals.bulkOff - totals.couponOff),
  );

  if (lines.length === 0)
    return (
      <main className="min-h-[70vh] bg-background pt-40 pb-28 text-center">
        <h1 className="font-display text-4xl text-maroon">Your bag is empty</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Add some beautiful sarees to get started.
        </p>
        <Link
          to="/shop"
          className="mt-8 inline-block rounded-full bg-maroon px-8 py-3.5 text-xs tracking-[0.25em] text-cream uppercase"
        >
          Shop sarees
        </Link>
      </main>
    );

  return (
    <main className="bg-background pt-28 pb-32 lg:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <h1 className="font-display text-4xl text-maroon">My Bag ({lines.length})</h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-4">
            <div className="rounded-2xl bg-secondary p-4 text-sm text-maroon">
              {toFree > 0 ? (
                <>
                  Add <b>{inr(toFree)}</b> more for <b>free delivery</b>
                </>
              ) : (
                <>
                  🎉 You’ve unlocked <b>free delivery</b>
                </>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full bg-gilded transition-all"
                  style={{
                    width: `${Math.min(100, ((totals.subtotal - totals.couponOff) / FREE_SHIPPING_ABOVE) * 100)}%`,
                  }}
                />
              </div>
            </div>
            {lines.map(
              ({ id, size, qty, saree }) =>
                saree && (
                  <article
                    key={id + size}
                    className="flex gap-4 rounded-2xl bg-card p-4 shadow-soft"
                  >
                    <Link to="/product/$id" params={{ id }}>
                      <img
                        src={saree.mainImage}
                        alt={saree.title}
                        className="h-32 w-24 rounded-xl object-cover"
                      />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link
                        to="/product/$id"
                        params={{ id }}
                        className="font-display text-xl text-maroon"
                      >
                        {saree.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {saree.category} · {size}
                      </p>
                      <p className="mt-2">
                        <span className="font-display text-xl text-maroon">
                          {inr(priceOf(saree))}
                        </span>
                        {saree.discountPrice && (
                          <span className="ml-2 text-xs text-muted-foreground line-through">
                            {inr(saree.price)}
                          </span>
                        )}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                        <div className="flex items-center rounded-full border border-border">
                          <button
                            aria-label="Decrease"
                            onClick={() => setQty(id, size, qty - 1)}
                            className="h-8 w-8"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-sm">{qty}</span>
                          <button
                            aria-label="Increase"
                            onClick={() => setQty(id, size, qty + 1)}
                            className="h-8 w-8"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            toggleWish(id);
                            removeFromCart(id, size);
                          }}
                          className="flex items-center gap-1 text-xs text-maroon hover:text-gold"
                        >
                          <Heart className="h-3.5 w-3.5" />
                          Save for later
                        </button>
                        <button
                          onClick={() => removeFromCart(id, size)}
                          className="flex items-center gap-1 text-xs text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ),
            )}
          </div>

          <aside className="h-fit space-y-5 rounded-2xl bg-card p-6 shadow-soft lg:sticky lg:top-28">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[0.65rem] tracking-[0.3em] text-maroon uppercase">
                <Tag className="h-4 w-4" />
                Coupon
              </p>
              {coupon ? (
                <div className="flex items-center justify-between rounded-xl bg-green-50 px-4 py-2.5 text-sm text-green-800">
                  <span>
                    <b>{coupon}</b> – {COUPONS[coupon]?.label}
                  </span>
                  <button onClick={removeCoupon} className="text-xs underline">
                    Remove
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (applyCoupon(code)) setCode("");
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Enter code 0849"
                    className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm uppercase focus:outline-none"
                  />
                  <button className="rounded-full bg-maroon px-5 text-xs tracking-widest text-cream uppercase">
                    Apply
                  </button>
                </form>
              )}
            </div>
            <PriceSummary />
            <Link
              to="/checkout"
              className="block rounded-full bg-gilded py-3.5 text-center text-[0.7rem] font-medium tracking-[0.28em] text-maroon-deep uppercase shadow-luxe"
            >
              Proceed to checkout
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
