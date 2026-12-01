import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import heritage from "@/assets/hero-saree.jpg";
import showroom from "@/assets/cat-bridal.jpg";
import weave from "@/assets/cat-kanchipuram.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "எங்கள் பாரம்பரியம் — ஸ்ரீ முகுந்தா சில்க்ஸ்" },
      {
        name: "description",
        content: "1986 முதல் நம்பிக்கையுடன் தரமான பட்டுப் புடவைகளை வழங்கும் ஸ்ரீ முகுந்தா சில்க்ஸ்.",
      },
      { property: "og:title", content: "எங்கள் பாரம்பரியம் — ஸ்ரீ முகுந்தா சில்க்ஸ்" },
      {
        property: "og:description",
        content: "1986 முதல் தொடரும் நெசவுப் பாரம்பரியமும் வாடிக்கையாளர் நம்பிக்கையும்.",
      },
    ],
  }),
  component: About,
});

const pillars = [
  {
    title: "எங்கள் நோக்கம்",
    copy: "நெசவாளர்களின் உழைப்பை மதித்து, தரமான பட்டுப் புடவைகளை நியாயமான விலையில் உங்களிடம் சேர்ப்பதே எங்கள் நோக்கம்.",
  },
  {
    title: "எங்கள் இலக்கு",
    copy: "ஒவ்வொரு குடும்பத்தின் மகிழ்ச்சியான தருணங்களுக்கும் பொருந்தும் அழகான புடவைகளை வழங்கி, அனைவரின் நம்பிக்கையையும் தொடர்ந்து பெற விரும்புகிறோம்.",
  },
  {
    title: "தமிழர் நெசவுப் பாரம்பரியம்",
    copy: "கோபுர வடிவங்கள், மயில் வேலைப்பாடுகள், அழகிய சரிகை கரைகள் என நம் மரபின் சிறப்பை ஒவ்வொரு சேலையிலும் கொண்டுவருகிறோம்.",
  },
];

function About() {
  return (
    <main className="bg-background">
      <section className="relative h-[60vh] min-h-[420px] overflow-hidden bg-maroon-deep">
        <img
          src={heritage}
          alt="Heritage silk saree"
          width={1600}
          height={1104}
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_oklab,var(--maroon-deep)_95%,transparent),transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-14 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="font-display text-5xl text-cream sm:text-6xl"
          >
            Since <span className="text-gilded italic">1986</span>
          </motion.h1>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-20 text-center lg:px-10">
        <p className="text-[0.65rem] tracking-[0.5em] text-maroon/60 uppercase">எங்கள் பயணம்</p>
        <div className="rule-gold mx-auto mt-6 w-40" />
        <p className="mt-8 text-base leading-relaxed text-muted-foreground">
          1986ஆம் ஆண்டு தொடங்கிய ஸ்ரீ முகுந்தா சில்க்ஸ், தரமான புடவைகளையும் நேர்மையான சேவையையும்
          வாடிக்கையாளர்களிடம் கொண்டு சேர்க்கும் குடும்ப நிறுவனமாக வளர்ந்துள்ளது. திருமணம், விழா, பண்டிகை மற்றும்
          அன்றாடப் பயன்பாட்டிற்கு ஏற்ற பாரம்பரிய பட்டுப் புடவைகள் உள்ளிட்ட பல்வேறு தேர்வுகளை கவனமாக வழங்குகிறோம்.
          ஒவ்வொரு புடவையையும் தரம், அழகு, நம்பிக்கை ஆகியவற்றை மனதில் வைத்து தேர்ந்தெடுத்து, உங்களுக்கு அன்புடன்
          சேவை செய்வதே எங்கள் பெருமை.
        </p>
      </section>

      <section className="mx-auto grid max-w-7xl gap-7 px-6 pb-20 md:grid-cols-3 lg:px-10">
        {pillars.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className="rounded-3xl border border-border bg-card p-9 shadow-soft"
          >
            <h2 className="font-display text-2xl text-maroon">{p.title}</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{p.copy}</p>
          </motion.div>
        ))}
      </section>

      <section className="bg-cream py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <h2 className="text-center font-display text-4xl text-maroon">எங்கள் விற்பனையகம்</h2>
          <div className="rule-gold mx-auto mt-6 w-40" />
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[showroom, weave, heritage].map((src, i) => (
              <motion.img
                key={i}
                src={src}
                alt="ஸ்ரீ முகுந்தா சில்க்ஸ் விற்பனையகம்"
                loading="lazy"
                width={900}
                height={1200}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.1 }}
                className="h-96 w-full rounded-3xl object-cover shadow-soft"
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
