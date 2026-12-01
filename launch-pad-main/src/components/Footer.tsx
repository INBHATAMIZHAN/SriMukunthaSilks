import { Link } from "@tanstack/react-router";
import { LOGO_URL } from "@/lib/brand";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-royal pb-16 text-cream/80 lg:pb-0">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div>
          <img
            src={LOGO_URL}
            alt="Sri Mukuntha Silks logo"
            className="mb-4 h-24 w-auto object-contain"
          />
          <span className="font-display text-2xl tracking-[0.2em] text-gilded uppercase">
            Sri Mukuntha
          </span>
          <p className="mt-1 text-[0.6rem] tracking-[0.55em] uppercase">Silks</p>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/65">
            Handpicked heritage and heirloom silks, woven by master artisans of Tamil Nadu and
            delivered across India.
          </p>
          <div className="mt-6 flex gap-4">
            {[Instagram, Facebook, Youtube].map((Icon, i) => (
              <span
                key={i}
                className="grid h-9 w-9 place-items-center rounded-full border border-gold/30 transition-colors hover:bg-gold/15"
              >
                <Icon className="h-4 w-4 text-gold" />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs tracking-[0.3em] text-gold uppercase">Quick Links</h4>
          <ul className="mt-5 space-y-3 text-sm">
            {[
              { to: "/shop", label: "Collections" },
              { to: "/wishlist", label: "Wishlist" },
              { to: "/cart", label: "My Bag" },
              { to: "/offers", label: "Offers" },
              { to: "/about", label: "Our Heritage" },
              { to: "/contact", label: "Contact" },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs tracking-[0.3em] text-gold uppercase">Reach Us</h4>
          <ul className="mt-5 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>
                Branch: Chinnappampatty Main Road, Mottur, Elampillai – 637502, Salem Dt., Tamil
                Nadu.
                <br />
                H.O.: Meyyanur, Edanganasalai.
                <br />
                <a
                  href="https://maps.app.goo.gl/LZ3NsJ9oNxcBfq6t7?g_st=ac"
                  target="_blank"
                  rel="noreferrer"
                  className="text-gold underline"
                >
                  View on Google Maps
                </a>
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="h-4 w-4 shrink-0 text-gold" />
              <a href="tel:+919150855305" className="hover:text-gold">
                +91 91508 55305
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="h-4 w-4 shrink-0 text-gold" />
              <span>care@srimukunthasilks.com</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs tracking-[0.3em] text-gold uppercase">Newsletter</h4>
          <p className="mt-5 text-sm text-cream/65">
            Be the first to see new weaves and private previews.
          </p>
          <form
            className="mt-5 flex overflow-hidden rounded-full border border-gold/35"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              required
              placeholder="Your email"
              aria-label="Email address"
              className="w-full bg-transparent px-4 py-2.5 text-xs tracking-widest placeholder:text-cream/40 focus:outline-none"
            />
            <button className="bg-gilded px-5 text-[0.6rem] font-medium tracking-[0.25em] text-maroon-deep uppercase">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-gold/15 py-6 text-center text-[0.7rem] tracking-[0.2em] text-cream/50 uppercase">
        © {new Date().getFullYear()} Sri Mukuntha Silks
      </div>
    </footer>
  );
}
