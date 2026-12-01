import { createFileRoute, Link, useNavigate, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Heart, MapPin, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog } from "@/lib/catalog-context";
import { inr } from "@/data/sarees";
import type { Saree } from "@/data/sarees";
import { useStore } from "@/lib/store";
import { useCustomer } from "@/lib/customer-context";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => ({ id: params.id }),
  head: () => ({
    meta: [
      { title: "Saree Collection — Sri Mukuntha Silks" },
      { name: "description", content: "Explore handcrafted sarees from Sri Mukuntha Silks." },
    ],
  }),
  component: Product,
});

function Product() {
  const { id } = Route.useLoaderData();
  const { sarees, loading } = useCatalog();
  const saree = sarees.find((item) => item.id === id);
  if (!saree) {
    if (loading) {
      return (
        <main className="grid min-h-[65vh] place-items-center bg-background px-5 pt-28 text-sm text-muted-foreground">
          Loading saree details…
        </main>
      );
    }
    throw notFound();
  }
  return <ProductDetail key={saree.id} saree={saree} />;
}

function ProductDetail({ saree }: { saree: Saree }) {
  const { addToCart, toggleWish, wishlist, addRecent, recent } = useStore();
  const { sarees } = useCatalog();
  const { customer } = useCustomer();
  const navigate = useNavigate();
  const [img, setImg] = useState(saree.mainImage);
  const [size, setSize] = useState(saree.sizes[0]);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [eta, setEta] = useState<string | null>(null);

  useEffect(() => {
    setImg(saree.mainImage);
    setSize(saree.sizes[0]);
    setQty(1);
    setEta(null);
    addRecent(saree.id);
    window.scrollTo(0, 0);
  }, [saree.id, saree.mainImage, saree.sizes, addRecent]);

  const off = saree.discountPrice
    ? Math.round(((saree.price - saree.discountPrice) / saree.price) * 100)
    : 0;
  const price = saree.discountPrice ?? saree.price;
  const wished = wishlist.includes(saree.id);
  const out = saree.stock === 0;
  const related = sarees
    .filter(
      (s) => s.id !== saree.id && (s.category === saree.category || s.occasion === saree.occasion),
    )
    .slice(0, 4);
  const seen = recent
    .filter((id) => id !== saree.id)
    .map((id) => sarees.find((item) => item.id === id))
    .filter(Boolean)
    .slice(0, 4);

  const checkPin = () => {
    if (!/^[1-9]\d{5}$/.test(pin)) return toast.error("Enter a valid 6-digit PIN code");
    const days = pin.startsWith("6") ? 2 : 5;
    const d = new Date(Date.now() + days * 86400000);
    setEta(
      `Delivery by ${d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })}`,
    );
  };

  return (
    <main className="bg-background pt-28 pb-32 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <nav className="mb-6 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-gold">
            Home
          </Link>{" "}
          /{" "}
          <Link to="/shop" className="hover:text-gold">
            Shop
          </Link>{" "}
          /{" "}
          <Link to="/shop" search={{ cat: saree.category } as never} className="hover:text-gold">
            {saree.category}
          </Link>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            {saree.galleryImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto sm:max-h-[34rem] sm:flex-col">
                {saree.galleryImages.map((g) => (
                  <button
                    key={g}
                    onClick={() => setImg(g)}
                    className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${img === g ? "border-gold" : "border-transparent"}`}
                  >
                    <img src={g} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
            <div className="group relative flex-1 overflow-hidden rounded-3xl bg-card shadow-soft">
              <img
                src={img}
                alt={saree.title}
                className="h-[26rem] w-full object-cover transition-transform duration-500 group-hover:scale-125 sm:h-[34rem]"
              />
              {off > 0 && (
                <span className="absolute top-4 left-4 rounded-full bg-gilded px-3 py-1 text-[0.6rem] tracking-[0.2em] text-maroon-deep uppercase">
                  {off}% Off
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="text-[0.6rem] tracking-[0.35em] text-maroon/60 uppercase">
              {saree.brand}
            </p>
            <h1 className="mt-2 font-display text-4xl leading-tight text-maroon">{saree.title}</h1>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex items-center gap-1 rounded-md bg-green-700 px-2 py-0.5 text-xs text-white">
                {saree.rating.toFixed(1)} <Star className="h-3 w-3 fill-white" />
              </span>
              <span className="text-xs text-muted-foreground">{saree.reviews} ratings</span>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl text-maroon">{inr(price)}</span>
              {saree.discountPrice && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {inr(saree.price)}
                  </span>
                  <span className="text-sm font-medium text-green-700">{off}% off</span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">Inclusive of all taxes</p>

            <p className="mt-5 text-sm leading-relaxed text-foreground/80">{saree.description}</p>

            <div className="mt-6">
              <p className="mb-2 text-[0.65rem] tracking-[0.3em] text-maroon uppercase">Length</p>
              <div className="flex gap-2">
                {saree.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`rounded-full border px-5 py-2 text-sm ${size === s ? "border-maroon bg-maroon text-cream" : "border-border"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <p className="text-[0.65rem] tracking-[0.3em] text-maroon uppercase">Qty</p>
              <div className="flex items-center rounded-full border border-border">
                <button
                  aria-label="Decrease"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-9 w-9"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm">{qty}</span>
                <button
                  aria-label="Increase"
                  onClick={() => setQty((q) => Math.min(Math.min(saree.stock || 1, 10), q + 1))}
                  className="h-9 w-9"
                >
                  +
                </button>
              </div>
              {out ? (
                <span className="text-sm text-red-600">Sold out</span>
              ) : saree.stock <= 5 ? (
                <span className="text-sm text-red-600">Only {saree.stock} left!</span>
              ) : (
                <span className="text-sm text-green-700">In stock</span>
              )}
            </div>

            <div className="fixed inset-x-0 bottom-[3.6rem] z-30 flex gap-3 bg-background/95 p-3 backdrop-blur lg:static lg:mt-7 lg:bg-transparent lg:p-0">
              <button
                disabled={out}
                onClick={() => addToCart(saree.id, size, qty)}
                className="flex-1 rounded-full border border-maroon py-3.5 text-[0.7rem] tracking-[0.25em] text-maroon uppercase hover:bg-maroon hover:text-cream disabled:opacity-40"
              >
                Add to bag
              </button>
              <button
                disabled={out}
                onClick={() => {
                  addToCart(saree.id, size, qty);
                  void navigate(
                    customer
                      ? { to: "/checkout" }
                      : { to: "/login", search: { redirect: "/checkout" } },
                  );
                }}
                className="flex-1 rounded-full bg-gilded py-3.5 text-[0.65rem] font-medium tracking-[0.15em] text-maroon-deep uppercase shadow-luxe disabled:opacity-40"
              >
                <ShoppingBag className="mr-2 inline h-4 w-4" />
                Direct online shopping
              </button>
              <button
                aria-label="Wishlist"
                onClick={() => toggleWish(saree.id)}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border bg-card"
              >
                <Heart
                  className={`h-5 w-5 ${wished ? "fill-red-600 text-red-600" : "text-maroon"}`}
                />
              </button>
            </div>
            <Link
              to="/contact"
              search={{ product: saree.id }}
              className="mt-4 inline-flex rounded-full border border-maroon/30 px-6 py-3 text-[0.65rem] tracking-[0.25em] text-maroon uppercase transition-colors hover:bg-maroon hover:text-cream"
            >
              Enquire about this saree
            </Link>

            <div className="mt-8 rounded-2xl border border-border bg-card p-5">
              <p className="mb-3 flex items-center gap-2 text-[0.65rem] tracking-[0.3em] text-maroon uppercase">
                <MapPin className="h-4 w-4" /> Check delivery
              </p>
              <div className="flex gap-2">
                <input
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  placeholder="Enter PIN code"
                  className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2.5 text-sm focus:outline-none"
                />
                <button
                  onClick={checkPin}
                  className="rounded-full bg-maroon px-6 text-xs tracking-widest text-cream uppercase"
                >
                  Check
                </button>
              </div>
              {eta && <p className="mt-3 text-sm text-green-700">{eta}</p>}
            </div>

            <ul className="mt-6 grid grid-cols-3 gap-3 text-center text-[0.65rem] text-muted-foreground">
              <li className="flex flex-col items-center gap-2">
                <Truck className="h-5 w-5 text-maroon" />
                Free delivery above ₹2,999
              </li>
              <li className="flex flex-col items-center gap-2">
                <RotateCcw className="h-5 w-5 text-maroon" />
                7-day easy returns
              </li>
              <li className="flex flex-col items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-maroon" />
                100% original &amp; secure
              </li>
            </ul>

            <div className="mt-8 rounded-2xl bg-secondary p-5 text-xs">
              <p className="mb-2 tracking-[0.3em] text-maroon uppercase">Available offers</p>
              <ul className="space-y-1.5 text-foreground/80">
                <li>• ₹500 OFF your first order above ₹5,000</li>
                <li>• Flat 10% OFF when you buy 3 or more sarees</li>
                <li>
                  • Extra 5% OFF with website code <b>0849</b>
                </li>
              </ul>
            </div>

            <table className="mt-8 w-full text-sm">
              <tbody>
                {[
                  ["Category", saree.category],
                  ["Fabric", saree.fabric],
                  ["Colour", saree.color],
                  ["Occasion", saree.occasion],
                  ["Blouse piece", "Included"],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-border">
                    <td className="w-40 py-2.5 text-muted-foreground">{k}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 font-display text-3xl text-maroon">You may also like</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((s, i) => (
                <ProductCard key={s.id} saree={s} index={i} />
              ))}
            </div>
          </section>
        )}
        {seen.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 font-display text-3xl text-maroon">Recently viewed</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {seen.map((s, i) => s && <ProductCard key={s.id} saree={s} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
