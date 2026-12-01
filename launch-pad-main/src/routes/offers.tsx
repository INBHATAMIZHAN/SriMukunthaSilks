import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { GoldParticles } from "@/components/GoldParticles";

export const Route = createFileRoute("/offers")({
  head: () => ({
    meta: [
      { title: "Offers — Sri Mukuntha Silks" },
      {
        name: "description",
        content:
          "Seasonal savings on silk sarees, bridal trousseau bundles and festival collections at Sri Mukuntha Silks.",
      },
      { property: "og:title", content: "Offers — Sri Mukuntha Silks" },
      { property: "og:description", content: "Seasonal savings on pure silk sarees." },
    ],
  }),
  component: Offers,
});

const offers = [
  {
    tag: "For Your First Order",
    title: "Enjoy ₹500 OFF",
    copy: "A warm welcome from us: save ₹500 on your first order of ₹5,000 or more.",
  },
  {
    tag: "Everyday Elegance",
    title: "Beautiful sarees at thoughtful prices",
    copy: "Explore affordable cotton, linen and soft-silk styles, with selected sarees under ₹10,000.",
  },
  {
    tag: "Celebrate Together",
    title: "Flat 10% OFF on 3 or more sarees",
    copy: "Choose any three or more sarees and enjoy an additional 10% savings on your basket.",
  },
  {
    tag: "Website Exclusive",
    title: "Extra 5% OFF with code 0849",
    copy: "Enter code 0849 in your shopping bag to receive an additional 5% off your order.",
  },
];

function Offers() {
  return (
    <main className="bg-background">
      <section className="relative overflow-hidden bg-royal pt-40 pb-24">
        <GoldParticles count={18} />
        <div className="relative mx-auto max-w-3xl px-6 text-center">
          <p className="text-[0.65rem] tracking-[0.5em] text-gold uppercase">Privileges</p>
          <h1 className="mt-5 font-display text-5xl text-cream sm:text-6xl">
            Current <span className="text-gilded italic">Offers</span>
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid gap-7 md:grid-cols-2">
          {offers.map((o, i) => (
            <motion.div
              key={o.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="rounded-3xl border border-gold/30 bg-card p-9 shadow-soft transition-shadow hover:shadow-luxe"
            >
              <span className="rounded-full bg-maroon/8 px-3 py-1 text-[0.55rem] tracking-[0.28em] text-maroon uppercase">
                {o.tag}
              </span>
              <h2 className="mt-5 font-display text-2xl text-maroon">{o.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{o.copy}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link
            to="/shop"
            className="inline-block rounded-full bg-gilded px-9 py-3.5 text-[0.7rem] tracking-[0.3em] text-maroon-deep uppercase"
          >
            Explore Sarees
          </Link>
          <Link
            to="/shop"
            search={{ budget: true } as never}
            className="mt-4 inline-block rounded-full border border-maroon/30 px-9 py-3.5 text-[0.7rem] tracking-[0.3em] text-maroon uppercase transition-colors hover:bg-maroon hover:text-cream"
          >
            Browse Sarees Under ₹10,000
          </Link>
        </div>
      </section>
    </main>
  );
}
