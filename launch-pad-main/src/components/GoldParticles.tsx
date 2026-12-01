import { motion } from "framer-motion";

/** Slow-drifting gold motes used behind hero content. */
export function GoldParticles({ count = 26 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const size = 2 + ((i * 7) % 5);
        const left = (i * 37) % 100;
        const duration = 12 + ((i * 5) % 14);
        return (
          <motion.span
            key={i}
            className="absolute rounded-full bg-gold/70 blur-[1px]"
            style={{ width: size, height: size, left: `${left}%`, bottom: -20 }}
            animate={{ y: [0, -900], opacity: [0, 0.9, 0] }}
            transition={{ duration, repeat: Infinity, delay: (i % 10) * 1.4, ease: "linear" }}
          />
        );
      })}
    </div>
  );
}
