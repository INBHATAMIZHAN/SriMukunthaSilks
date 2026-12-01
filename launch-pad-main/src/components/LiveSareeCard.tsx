import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { inr, type MongoSaree } from "@/data/mongo-sarees";
import { AiTryOnButton } from "@/components/tryon/AiTryOnButton";
import { TryOnModal } from "@/components/tryon/TryOnModal";

/** Product card for sarees synced from the Silks catalogue, with a thumbnail gallery. */
export function LiveSareeCard({ saree }: { saree: MongoSaree }) {
  const [active, setActive] = useState(0);
  const [tryOnOpen, setTryOnOpen] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7 }}
      className="grid gap-8 overflow-hidden rounded-3xl bg-card p-6 shadow-soft md:grid-cols-2 md:p-8"
    >
      <div>
        <div className="overflow-hidden rounded-2xl bg-muted">
          <img
            src={saree.images[active]}
            alt={`${saree.name} — view ${active + 1}`}
            loading="lazy"
            className="h-[26rem] w-full object-cover transition-transform duration-700 hover:scale-105"
          />
        </div>
        {saree.images.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {saree.images.map((src, i) => (
              <button
                key={src}
                onClick={() => setActive(i)}
                aria-label={`View image ${i + 1}`}
                className={`h-14 w-14 overflow-hidden rounded-lg border transition-colors ${
                  i === active ? "border-gold" : "border-border hover:border-gold/50"
                }`}
              >
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center">
        <span className="text-[0.6rem] tracking-[0.35em] text-maroon/60 uppercase">
          {saree.category}
        </span>
        <h3 className="mt-3 font-display text-3xl text-maroon">{saree.name}</h3>
        <div className="rule-gold mt-5 w-24" />
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{saree.description}</p>
        <p className="mt-6 font-display text-3xl text-gilded">{inr(saree.price)}</p>
        <p className="mt-2 text-xs text-muted-foreground">Inclusive of all taxes · Free shipping</p>

        <AiTryOnButton
          onClick={(e) => {
            e.stopPropagation();
            setTryOnOpen(true);
          }}
          className="mt-6 w-full sm:w-fit"
        />
      </div>

      <AnimatePresence>
        {tryOnOpen && (
          <TryOnModal
            saree={{
              id: saree.id,
              title: saree.name,
              price: saree.price,
              discountPrice: null,
              fabric: "Pure Silk",
              color: saree.category,
              category: saree.category,
              mainImage: saree.images[0] ?? "",
              galleryImages: saree.images,
              tryOnReferenceImage: saree.images[0],
            }}
            onClose={() => setTryOnOpen(false)}
          />
        )}
      </AnimatePresence>
    </motion.article>
  );
}
