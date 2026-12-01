import { motion, AnimatePresence } from "framer-motion";
import { STAGE_MESSAGES, type GenerationStage } from "@/lib/tryon/types";

export function GeneratingStep({ stage }: { stage: GenerationStage }) {
  const message = STAGE_MESSAGES[stage] || STAGE_MESSAGES.preparing;

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-20 text-center">
      <div className="relative h-28 w-28">
        <motion.span
          className="absolute inset-0 rounded-full border border-gold/40"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        />
        <motion.span
          className="absolute inset-3 rounded-full border border-dashed border-gold/70"
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        />
        <motion.span
          className="absolute inset-8 rounded-full bg-gilded"
          animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={message}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.4 }}
          className="font-display text-2xl text-maroon"
        >
          {message}
        </motion.p>
      </AnimatePresence>
      <p className="max-w-xs text-xs tracking-wide text-muted-foreground">
        This usually takes a few moments. Please keep this window open.
      </p>
    </div>
  );
}
