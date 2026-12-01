import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { BadgeCheck, Gem, ShieldCheck, Sparkles, Truck } from "lucide-react";

import hero from "@/assets/hero-saree.jpg";
import { GoldParticles } from "@/components/GoldParticles";
import { categories } from "@/data/categories";
import { ProductCard } from "@/components/ProductCard";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sri Mukuntha Silks — Luxury Silk Sarees" },
      {
        name: "description",
        content:
          "Discover handwoven silk, bridal, designer and festival sarees. Pure zari, 100% original, delivered across India.",
      },
      { property: "og:title", content: "Sri Mukuntha Silks — Luxury Silk Sarees" },
      {
        property: "og:description",
        content: "Handwoven silk and bridal sarees from Tamil Nadu.",
      },
    ],
  }),
  component: Home,
});

const features = [
  { icon: Gem, title: "Premium Silk", copy: "Pure mulberry silk, hallmarked zari" },
  { icon: BadgeCheck, title: "100% Original", copy: "Silk Mark certified weaves" },
  { icon: Sparkles, title: "Trusted Since 1986", copy: "Decades of saree craftsmanship" },
  { icon: Truck, title: "Pan India Delivery", copy: "Insured, complimentary shipping" },
  { icon: ShieldCheck, title: "Secure Payment", copy: "Encrypted, buyer protected" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0 },
};

function Home() {
  const { sarees } = useCatalog();
  return (
    <main>
      {/* HERO */}
      <section className="relative min-h-[100svh] overflow-hidden bg-maroon-deep">
        <img
          src={hero}
          alt="Model wearing a maroon silk saree with gold zari border"
          width={1600}
          height={1104}
          className="absolute inset-0 h-full w-full scale-105 object-cover object-[70%_center] opacity-90"
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,color-mix(in_oklab,var(--maroon-deep)_92%,transparent)_10%,color-mix(in_oklab,var(--maroon-deep)_55%,transparent)_45%,transparent_75%)]" />
        <GoldParticles />

        <div className="relative mx-auto flex min-h-[100svh] max-w-7xl items-center px-6 pt-28 pb-20 lg:px-10">
          <motion.div
            initial="hidden"
            animate="show"
            transition={{ staggerChildren: 0.15, delayChildren: 0.2 }}
            className="max-w-2xl"
          >
            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="text-[0.65rem] tracking-[0.55em] text-gold uppercase"
            >
              Since 1986
            </motion.p>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-display text-5xl leading-[1.05] text-cream sm:text-6xl lg:text-7xl"
            >
              The Legacy of <span className="text-gilded italic">Pure Silk</span>, Woven for
              Generations
            </motion.h1>
            <motion.p
              variants={fadeUp}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 max-w-lg text-sm leading-relaxed text-cream/75 sm:text-base"
            >
              Every drape from our loom carries the temple motifs, korvai borders and honest zari
              that Tamil Nadu has treasured for centuries.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="rounded-full bg-gilded px-8 py-3.5 text-[0.7rem] font-medium tracking-[0.28em] text-maroon-deep uppercase shadow-luxe transition-transform duration-300 hover:-translate-y-0.5"
              >
                Explore Collection
              </Link>
              <Link
                to="/shop"
                className="rounded-full border border-gold/50 px-8 py-3.5 text-[0.7rem] font-medium tracking-[0.28em] text-cream uppercase transition-colors duration-300 hover:bg-gold/15"
              >
                Shop Now
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="border-b border-border bg-cream">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 sm:grid-cols-2 lg:grid-cols-5 lg:px-10">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-white/60">
                <f.icon className="h-5 w-5 text-maroon" />
              </span>
              <h3 className="text-sm tracking-[0.18em] text-maroon uppercase">{f.title}</h3>
              <p className="text-xs text-muted-foreground">{f.copy}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* DEALS STRIP */}
      <section className="bg-royal">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-6 py-3 text-center text-[0.65rem] tracking-[0.25em] text-cream/90 uppercase">
          <span>
            Flat <b className="text-gold">10% OFF</b> when you buy 3 or more sarees
          </span>
          <span>
            Use <b className="text-gold">0849</b> for an extra 5% OFF
          </span>
          <span>Free delivery above ₹2,999</span>
          <span>Cash on delivery available</span>
        </div>
      </section>

      {/* TRENDING */}
      <section className="mx-auto max-w-7xl px-6 pt-24 lg:px-10">
        <div className="text-center">
          <p className="text-[0.65rem] tracking-[0.5em] text-maroon/60 uppercase">Shop Now</p>
          <h2 className="mt-4 font-display text-4xl text-maroon sm:text-5xl">Trending Sarees</h2>
          <div className="rule-gold mx-auto mt-6 w-40" />
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sarees
            .filter((s) => s.isTrending)
            .slice(0, 4)
            .map((s, i) => (
              <ProductCard key={s.id} saree={s} index={i} />
            ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            to="/shop"
            className="inline-block rounded-full bg-maroon px-9 py-3.5 text-[0.7rem] tracking-[0.3em] text-cream uppercase"
          >
            Shop All Sarees
          </Link>
        </div>
      </section>

      {/* COLLECTIONS */}
      <section className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
        <div className="text-center">
          <p className="text-[0.65rem] tracking-[0.5em] text-maroon/60 uppercase">The House of</p>
          <h2 className="mt-4 font-display text-4xl text-maroon sm:text-5xl">
            Signature Collections
          </h2>
          <div className="rule-gold mx-auto mt-6 w-40" />
        </div>

        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {categories.slice(0, 6).map((c, i) => (
            <motion.div
              key={c.slug}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.1 }}
            >
              <Link
                to="/shop"
                search={{ cat: c.title } as never}
                className="group relative block overflow-hidden rounded-3xl shadow-soft"
              >
                <img
                  src={c.image}
                  alt={c.title}
                  loading="lazy"
                  width={900}
                  height={1200}
                  className="h-[26rem] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-maroon-deep/90 via-maroon-deep/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <h3 className="font-display text-2xl text-cream">{c.title}</h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-cream/70 opacity-0 transition-all duration-500 group-hover:opacity-100">
                    {c.description}
                  </p>
                  <span className="mt-4 inline-block text-[0.6rem] tracking-[0.35em] text-gold uppercase">
                    View Collection →
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-24 text-center">
          <p className="text-[0.65rem] tracking-[0.5em] text-maroon/60 uppercase">Just In</p>
          <h2 className="mt-4 font-display text-4xl text-maroon sm:text-5xl">New Arrivals</h2>
          <div className="rule-gold mx-auto mt-6 w-40" />
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sarees
            .filter((s) => s.isNewArrival)
            .slice(0, 4)
            .map((s, i) => (
              <ProductCard key={s.id} saree={s} index={i} />
            ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            to="/shop"
            className="inline-block rounded-full border border-maroon/30 px-9 py-3.5 text-[0.7rem] tracking-[0.3em] text-maroon uppercase transition-colors hover:bg-maroon hover:text-cream"
          >
            View All Collections
          </Link>
        </div>
      </section>

      {/* HERITAGE STRIP */}
      <section className="relative overflow-hidden bg-royal py-24">
        <GoldParticles count={14} />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <h2 className="font-display text-4xl text-cream sm:text-5xl">
            Woven with <span className="text-gilded italic">Tamil heritage</span>
          </h2>
          <p className="mt-6 text-sm leading-relaxed text-cream/70">
            Our weavers still count each thread by hand. A single bridal saree can take forty days
            on the loom — three-ply silk, real zari, and a border joined by the traditional korvai
            technique that never frays.
          </p>
          <Link
            to="/about"
            className="mt-9 inline-block rounded-full border border-gold/50 px-9 py-3.5 text-[0.7rem] tracking-[0.3em] text-cream uppercase transition-colors hover:bg-gold/15"
          >
            Our Heritage
          </Link>
        </div>
      </section>
    </main>
  );
}
