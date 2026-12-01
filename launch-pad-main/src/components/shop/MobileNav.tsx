import { Link } from "@tanstack/react-router";
import { Heart, Home, ShoppingBag, Store, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";

/** Flipkart / Amazon style bottom tab bar — phones only. */
export function MobileNav() {
  const { cartCount, wishlist } = useStore();
  const items = [
    { to: "/", label: "Home", icon: Home, badge: 0 },
    { to: "/shop", label: "Collections", icon: Store, badge: 0 },
    { to: "/wishlist", label: "Wishlist", icon: Heart, badge: wishlist.length },
    { to: "/cart", label: "Bag", icon: ShoppingBag, badge: cartCount },
    { to: "/account", label: "Account", icon: UserRound, badge: 0 },
  ] as const;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-royal pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon, badge }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className="relative flex flex-col items-center gap-1 py-2.5 text-[0.55rem] tracking-widest text-cream/70 uppercase"
              activeProps={{ className: "text-gold" }}
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
              {badge > 0 && (
                <span className="absolute top-1.5 left-1/2 ml-2 grid h-4 min-w-4 place-items-center rounded-full bg-gilded px-1 text-[0.55rem] font-semibold text-maroon-deep">
                  {badge}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
