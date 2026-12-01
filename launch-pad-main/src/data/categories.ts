import kanchipuram from "@/assets/cat-kanchipuram.jpg";
import bridal from "@/assets/cat-bridal.jpg";
import softsilk from "@/assets/cat-softsilk.jpg";

export type Category = {
  slug: string;
  title: string;
  description: string;
  image: string;
};

/**
 * Category showcase content. Product (saree) records will be served from the
 * database once the backend is connected — these are curated collection tiles.
 */
export const categories: Category[] = [
  {
    slug: "heritage-silk",
    title: "Heritage Silk",
    description: "Pure mulberry silk with three-ply zari and timeless traditional motifs.",
    image: kanchipuram,
  },
  {
    slug: "bridal-collection",
    title: "Bridal Collection",
    description:
      "Heirloom drapes for the muhurtham — heavy zari, korvai borders, timeless grandeur.",
    image: bridal,
  },
  {
    slug: "soft-silk",
    title: "Soft Silk",
    description: "Feather-light silks with a liquid fall, made for long celebratory evenings.",
    image: softsilk,
  },
  {
    slug: "wedding-collection",
    title: "Wedding Collection",
    description: "Curated ensembles for every ritual, from nichayathartham to reception.",
    image: bridal,
  },
  {
    slug: "designer-collection",
    title: "Designer Collection",
    description: "Contemporary motifs interpreted by master weavers for the modern connoisseur.",
    image: softsilk,
  },
  {
    slug: "festival-collection",
    title: "Festival Collection",
    description: "Auspicious hues for Pongal, Deepavali and Navaratri mornings.",
    image: kanchipuram,
  },
  {
    slug: "party-wear",
    title: "Party Wear",
    description: "Statement sarees with shimmer, sequin work and sculpted pleats.",
    image: softsilk,
  },
  {
    slug: "cotton-sarees",
    title: "Cotton Sarees",
    description: "Breathable handloom cottons finished with fine gold-tipped borders.",
    image: kanchipuram,
  },
  {
    slug: "linen-sarees",
    title: "Linen Sarees",
    description: "Understated luxury in slub linen with minimalist ivory palettes.",
    image: softsilk,
  },
  {
    slug: "fancy-sarees",
    title: "Fancy Sarees",
    description: "Playful weaves and modern colourways for everyday elegance.",
    image: bridal,
  },
];
