import { Camera, Ruler } from "lucide-react";
import { motion } from "framer-motion";

export function ChooseModeStep({
  onChoose,
}: {
  onChoose: (mode: "photo" | "measurements") => void;
}) {
  const cards = [
    {
      mode: "photo" as const,
      icon: Camera,
      title: "Upload Your Photo",
      body: "Upload a clear full-body photo and let AI create a virtual preview.",
      cta: "Upload Photo",
    },
    {
      mode: "measurements" as const,
      icon: Ruler,
      title: "Enter Your Measurements",
      body: "Don't want to upload a photo? Enter your basic measurements and let AI generate an approximate preview.",
      cta: "Enter Measurements",
    },
  ];

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {cards.map(({ mode, icon: Icon, title, body, cta }, i) => (
        <motion.button
          key={mode}
          type="button"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          onClick={() => onChoose(mode)}
          className="group flex flex-col items-center gap-4 rounded-3xl border border-gold/30 bg-cream/60 p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-luxe"
        >
          <span className="grid h-16 w-16 place-items-center rounded-full bg-gilded text-maroon-deep">
            <Icon className="h-7 w-7" />
          </span>
          <h3 className="font-display text-xl text-maroon">{title}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
          <span className="mt-2 rounded-full border border-gold/50 px-5 py-2 text-[0.6rem] font-medium tracking-[0.2em] text-maroon uppercase transition-colors group-hover:bg-maroon-deep group-hover:text-cream">
            {cta}
          </span>
        </motion.button>
      ))}
    </div>
  );
}
