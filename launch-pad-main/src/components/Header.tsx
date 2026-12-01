import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LOGO_URL } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { useCatalog } from "@/lib/catalog-context";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Collections" },
  { to: "/offers", label: "Offers" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

/** Sticky header: transparent over the hero, solid maroon once scrolled. */
export function Header() {
  const isHome = useRouterState({ select: (state) => state.location.pathname === "/" });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const navigate = useNavigate();
  const { cartCount, wishlist } = useStore();
  const { sarees } = useCatalog();
  const suggestions =
    q.trim().length > 1
      ? sarees
          .filter((s) =>
            `${s.title} ${s.category} ${s.color} ${s.fabric}`
              .toLowerCase()
              .includes(q.trim().toLowerCase()),
          )
          .slice(0, 5)
      : [];
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setFocus(false);
    setOpen(false);
    navigate({ to: "/shop", search: { q: q.trim() || undefined } as never });
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        !isHome || scrolled ? "bg-royal shadow-luxe backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-5 py-4 lg:px-10">
        <Link to="/" className="group flex items-center gap-3 leading-none">
          <img
            src={LOGO_URL}
            alt="Sri Mukuntha Silks logo"
            width={56}
            height={59}
            className="h-12 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] sm:h-14"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl tracking-[0.22em] text-gilded uppercase sm:text-2xl">
              Sri Mukuntha
            </span>
            <span className="text-[0.55rem] tracking-[0.62em] text-cream/70 uppercase">Silks</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="relative text-xs tracking-[0.24em] text-cream/85 uppercase transition-colors hover:text-gold after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-gilded after:transition-all after:duration-300 hover:after:w-full"
              activeProps={{ className: "text-gold" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4 lg:ml-0">
          <form onSubmit={submit} className="relative hidden md:block">
            <div className="flex items-center gap-2 rounded-full border border-gold/30 bg-black/10 px-4 py-1.5">
              <Search className="h-3.5 w-3.5 text-gold" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => setTimeout(() => setFocus(false), 150)}
                placeholder="Search sarees"
                aria-label="Search sarees"
                className="w-32 bg-transparent text-xs tracking-widest text-cream placeholder:text-cream/45 focus:outline-none xl:w-52"
              />
            </div>
            {focus && suggestions.length > 0 && (
              <ul className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl bg-card text-maroon shadow-luxe">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <Link
                      to="/product/$id"
                      params={{ id: s.id }}
                      className="flex items-center gap-3 px-3 py-2 text-xs hover:bg-secondary"
                    >
                      <img src={s.mainImage} alt="" className="h-9 w-7 rounded object-cover" />
                      <span className="line-clamp-1">{s.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </form>
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative text-cream/85 transition-colors hover:text-gold"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-gilded px-1 text-[0.55rem] font-semibold text-maroon-deep">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link
            to="/cart"
            aria-label="Cart"
            className="relative text-cream/85 transition-colors hover:text-gold"
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 grid h-4 min-w-4 place-items-center rounded-full bg-gilded px-1 text-[0.55rem] font-semibold text-maroon-deep">
                {cartCount}
              </span>
            )}
          </Link>
          <Link
            to="/account"
            aria-label="Your account and orders"
            className="hidden text-cream/85 transition-colors hover:text-gold sm:block"
          >
            <User className="h-[18px] w-[18px]" />
          </Link>
          <button
            aria-label="Menu"
            className="text-cream/85 lg:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="bg-royal px-6 pb-6 lg:hidden">
          <form
            onSubmit={submit}
            className="mb-5 flex items-center gap-2 rounded-full border border-gold/30 px-4 py-2"
          >
            <Search className="h-4 w-4 text-gold" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search sarees"
              aria-label="Search sarees"
              className="w-full bg-transparent text-sm text-cream placeholder:text-cream/45 focus:outline-none"
            />
          </form>
          <div className="flex flex-col gap-4">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="text-sm tracking-[0.25em] text-cream/85 uppercase"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
