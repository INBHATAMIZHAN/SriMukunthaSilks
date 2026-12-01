import { motion, AnimatePresence } from "framer-motion";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { useCustomer } from "@/lib/customer-context";
import { inr, type Saree } from "@/data/sarees";
import { AiTryOnButton } from "@/components/tryon/AiTryOnButton";
import { TryOnModal, catalogSareeToTryOnRef } from "@/components/tryon/TryOnModal";
import { DELIVERY_CHARGE } from "@/lib/brand";

export function ProductCard({ saree, index = 0 }: { saree: Saree; index?: number }) {
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const { addToCart, toggleWish, wishlist } = useStore();
  const { customer } = useCustomer();
  const navigate = useNavigate();
  const wished = wishlist.includes(saree.id);
  const discount = saree.discountPrice
    ? Math.round(((saree.price - saree.discountPrice) / saree.price) * 100)
    : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.06 }}
      className="group overflow-hidden rounded-3xl bg-card shadow-soft transition-shadow duration-500 hover:shadow-luxe"
    >
      <div className="relative overflow-hidden">
        <Link to="/product/$id" params={{ id: saree.id }}>
          <img
            src={saree.mainImage}
            alt={saree.title}
            loading="lazy"
            width={900}
            height={1200}
            className="h-80 w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
          />
        </Link>
        <button
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          onClick={() => toggleWish(saree.id)}
          className="absolute right-4 bottom-4 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-soft md:hidden"
        >
          <Heart className={`h-4 w-4 ${wished ? "fill-red-600 text-red-600" : "text-maroon"}`} />
        </button>

        {discount > 0 && (
          <span className="absolute top-4 left-4 rounded-full bg-gilded px-3 py-1 text-[0.55rem] font-medium tracking-[0.2em] text-maroon-deep uppercase">
            {discount}% Off
          </span>
        )}
        {saree.stock === 0 && (
          <span className="absolute top-4 right-4 rounded-full bg-maroon-deep/90 px-3 py-1 text-[0.55rem] tracking-[0.2em] text-cream uppercase">
            Sold Out
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-gradient-to-t from-maroon-deep/90 to-transparent p-4 transition-transform duration-500 group-hover:translate-y-0">
          {[
            {
              icon: Eye,
              label: "Quick view",
              run: () => navigate({ to: "/product/$id", params: { id: saree.id } }),
            },
            { icon: Heart, label: "Wishlist", run: () => toggleWish(saree.id) },
            {
              icon: ShoppingBag,
              label: "Add to cart",
              run: () => addToCart(saree.id, saree.sizes[0]),
            },
          ].map(({ icon: Icon, label, run }) => (
            <button
              key={label}
              aria-label={label}
              onClick={run}
              className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-maroon-deep/70 text-cream backdrop-blur-md transition-colors hover:bg-gold hover:text-maroon-deep"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {saree.tryOnEnabled && (
          <AiTryOnButton
            onClick={(e) => {
              e.stopPropagation();
              setTryOnOpen(true);
            }}
            className="mb-5 w-full"
          />
        )}

        <p className="text-[0.55rem] tracking-[0.3em] text-maroon/55 uppercase">{saree.category}</p>
        <Link to="/product/$id" params={{ id: saree.id }}>
          <h3 className="mt-2 font-display text-xl leading-snug text-maroon hover:text-gold">
            {saree.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-relaxed text-muted-foreground">
          {saree.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span className="text-xs text-foreground">{saree.rating.toFixed(1)}</span>
          <span className="text-xs text-muted-foreground">({saree.reviews})</span>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-display text-2xl text-maroon">
            {inr(saree.discountPrice ?? saree.price)}
          </span>
          {saree.discountPrice && (
            <span className="text-sm text-muted-foreground line-through">{inr(saree.price)}</span>
          )}
        </div>
        <p className="mt-2 text-[0.65rem] text-muted-foreground">
          {saree.color} · {saree.fabric} · {saree.occasion}
        </p>
        <p className="mt-2 text-[0.65rem] tracking-wider text-green-700 uppercase">
          {saree.price >= 2999 ? "Free delivery" : `Delivery ₹${DELIVERY_CHARGE}`}
          {saree.stock > 0 && saree.stock <= 5 && (
            <span className="ml-2 text-red-600">Only {saree.stock} left</span>
          )}
        </p>
        <button
          disabled={saree.stock === 0}
          onClick={() => addToCart(saree.id, saree.sizes[0])}
          className="mt-4 w-full rounded-full bg-maroon py-2.5 text-[0.65rem] tracking-[0.25em] text-cream uppercase transition-colors hover:bg-maroon-deep disabled:opacity-40 md:hidden"
        >
          {saree.stock === 0 ? "Sold out" : "Add to bag"}
        </button>
        <button
          disabled={saree.stock === 0}
          onClick={() => {
            addToCart(saree.id, saree.sizes[0]);
            void navigate(
              customer ? { to: "/checkout" } : { to: "/login", search: { redirect: "/checkout" } },
            );
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-gilded py-2.5 text-center text-[0.65rem] font-medium tracking-[0.2em] text-maroon-deep uppercase transition-colors hover:bg-gold disabled:opacity-40"
        >
          <ShoppingBag className="h-4 w-4" />
          Direct online shopping
        </button>
        <Link
          to="/contact"
          search={{ product: saree.id }}
          className="mt-3 block w-full rounded-full border border-maroon/30 py-2.5 text-center text-[0.65rem] tracking-[0.25em] text-maroon uppercase transition-colors hover:bg-maroon hover:text-cream"
        >
          Enquire about this saree
        </Link>
      </div>

      <AnimatePresence>
        {tryOnOpen && (
          <TryOnModal saree={catalogSareeToTryOnRef(saree)} onClose={() => setTryOnOpen(false)} />
        )}
      </AnimatePresence>
    </motion.article>
  );
}
