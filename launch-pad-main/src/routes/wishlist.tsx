import { createFileRoute, Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/lib/store";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "My Wishlist — Sri Mukuntha Silks" }] }),
  component: Wishlist,
});

function Wishlist() {
  const { sarees } = useCatalog();
  const { wishlist } = useStore();
  const items = wishlist.map((id) => sarees.find((saree) => saree.id === id)).filter(Boolean);
  return (
    <main className="min-h-[70vh] bg-background pt-32 pb-28 lg:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <h1 className="text-center font-display text-5xl text-maroon">My Wishlist</h1>
        <div className="rule-gold mx-auto mt-6 w-40" />
        {items.length === 0 ? (
          <div className="mt-14 text-center">
            <p className="text-muted-foreground">Tap the ♡ on any saree to save it here.</p>
            <Link
              to="/shop"
              className="mt-6 inline-block rounded-full bg-maroon px-8 py-3.5 text-xs tracking-[0.25em] text-cream uppercase"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((s, i) => s && <ProductCard key={s.id} saree={s} index={i} />)}
          </div>
        )}
      </div>
    </main>
  );
}
