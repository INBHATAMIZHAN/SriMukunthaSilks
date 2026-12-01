import kanchipuram from "@/assets/cat-kanchipuram.jpg";
import bridal from "@/assets/cat-bridal.jpg";
import softsilk from "@/assets/cat-softsilk.jpg";

/**
 * Saree document shape — mirrors the intended database schema.
 * When the backend is connected, only `getSarees()` changes; every
 * component below consumes this same type.
 */
export type Saree = {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPrice: number | null;
  category: string;
  subCategory: string;
  brand: string;
  color: string;
  fabric: string;
  occasion: string;
  stock: number;
  sizes: string[];
  rating: number;
  reviews: number;
  mainImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
  /** AI Try-On: admin toggle — set false to hide the "AI Try Saree" button for this product. */
  tryOnEnabled: boolean;
  /** AI Try-On: highest-quality flat-lay image used as the AI's clothing reference. Falls back to mainImage. */
  tryOnReferenceImage?: string;
};

const base = (i: number): Pick<Saree, "sizes" | "brand"> => ({
  sizes: ["5.5m", "6.3m"],
  brand: i % 2 ? "Sri Mukuntha Heritage" : "Mukuntha Atelier",
});

const seeds: Array<
  Pick<
    Saree,
    | "title"
    | "description"
    | "price"
    | "discountPrice"
    | "category"
    | "subCategory"
    | "color"
    | "fabric"
    | "occasion"
    | "stock"
    | "rating"
    | "reviews"
    | "mainImage"
    | "isFeatured"
    | "isTrending"
    | "isNewArrival"
  >
> = [
  {
    title: "Arakku Maroon Korvai Silk",
    description:
      "Three-ply mulberry silk with a hand-joined korvai border and mayil chakram motifs.",
    price: 48500,
    discountPrice: 41200,
    category: "Heritage Silk",
    subCategory: "Korvai",
    color: "Maroon",
    fabric: "Pure Silk",
    occasion: "Wedding",
    stock: 4,
    rating: 4.9,
    reviews: 128,
    mainImage: kanchipuram,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
  },
  {
    title: "Ivory Gold Muhurtham Bridal Silk",
    description: "Bridal ivory silk with a broad tissue zari border and temple pallu.",
    price: 89000,
    discountPrice: 79900,
    category: "Bridal Collection",
    subCategory: "Muhurtham",
    color: "Ivory",
    fabric: "Pure Silk",
    occasion: "Bridal",
    stock: 2,
    rating: 5,
    reviews: 64,
    mainImage: bridal,
    isFeatured: true,
    isTrending: false,
    isNewArrival: true,
  },
  {
    title: "Peach Blush Soft Silk",
    description:
      "Feather-light soft silk with a fine gold-tipped selvedge, made for long evenings.",
    price: 15400,
    discountPrice: 12900,
    category: "Soft Silk",
    subCategory: "Everyday Luxe",
    color: "Peach",
    fabric: "Soft Silk",
    occasion: "Party",
    stock: 12,
    rating: 4.6,
    reviews: 212,
    mainImage: softsilk,
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
  },
  {
    title: "Rani Pink Temple Border Silk",
    description: "Classic rani pink with gopuram border and contrast mustard pallu.",
    price: 52000,
    discountPrice: null,
    category: "Heritage Silk",
    subCategory: "Temple Border",
    color: "Pink",
    fabric: "Pure Silk",
    occasion: "Festival",
    stock: 0,
    rating: 4.8,
    reviews: 91,
    mainImage: kanchipuram,
    isFeatured: true,
    isTrending: false,
    isNewArrival: false,
  },
  {
    title: "Champagne Zari Designer Drape",
    description: "Contemporary champagne weave with sequin-flecked buttas.",
    price: 26800,
    discountPrice: 22800,
    category: "Designer Collection",
    subCategory: "Contemporary",
    color: "Gold",
    fabric: "Silk Blend",
    occasion: "Reception",
    stock: 7,
    rating: 4.7,
    reviews: 45,
    mainImage: softsilk,
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
  },
  {
    title: "Kumkum Red Festival Silk",
    description: "Auspicious kumkum red with annapakshi motifs, woven for Pongal mornings.",
    price: 34500,
    discountPrice: 29900,
    category: "Festival Collection",
    subCategory: "Traditional",
    color: "Red",
    fabric: "Pure Silk",
    occasion: "Festival",
    stock: 9,
    rating: 4.8,
    reviews: 156,
    mainImage: kanchipuram,
    isFeatured: false,
    isTrending: false,
    isNewArrival: false,
  },
  {
    title: "Pearl White Linen Weave",
    description: "Slub linen with a whisper-thin gold border for understated days.",
    price: 8900,
    discountPrice: 7400,
    category: "Linen Sarees",
    subCategory: "Minimal",
    color: "White",
    fabric: "Linen",
    occasion: "Casual",
    stock: 18,
    rating: 4.4,
    reviews: 77,
    mainImage: softsilk,
    isFeatured: false,
    isTrending: false,
    isNewArrival: true,
  },
  {
    title: "Emerald Reception Silk",
    description: "Deep emerald silk with an antique gold korvai and scalloped edge.",
    price: 61000,
    discountPrice: 54900,
    category: "Wedding Collection",
    subCategory: "Reception",
    color: "Green",
    fabric: "Pure Silk",
    occasion: "Reception",
    stock: 5,
    rating: 4.9,
    reviews: 38,
    mainImage: bridal,
    isFeatured: true,
    isTrending: true,
    isNewArrival: false,
  },
  {
    title: "Mustard Handloom Cotton",
    description: "Breathable Chettinad cotton finished with a fine zari-tipped border.",
    price: 5400,
    discountPrice: 4600,
    category: "Cotton Sarees",
    subCategory: "Handloom",
    color: "Yellow",
    fabric: "Cotton",
    occasion: "Casual",
    stock: 24,
    rating: 4.3,
    reviews: 143,
    mainImage: kanchipuram,
    isFeatured: false,
    isTrending: false,
    isNewArrival: false,
  },
  {
    title: "Midnight Blue Party Shimmer",
    description: "Midnight blue with sequin shimmer and sculpted pleats.",
    price: 19800,
    discountPrice: 16900,
    category: "Party Wear",
    subCategory: "Evening",
    color: "Blue",
    fabric: "Silk Blend",
    occasion: "Party",
    stock: 11,
    rating: 4.5,
    reviews: 59,
    mainImage: softsilk,
    isFeatured: false,
    isTrending: true,
    isNewArrival: true,
  },
  {
    title: "Sandal Beige Fancy Weave",
    description: "Soft sandal beige with pastel buttas for daytime functions.",
    price: 11200,
    discountPrice: null,
    category: "Fancy Sarees",
    subCategory: "Daywear",
    color: "Beige",
    fabric: "Silk Blend",
    occasion: "Festival",
    stock: 15,
    rating: 4.2,
    reviews: 34,
    mainImage: bridal,
    isFeatured: false,
    isTrending: false,
    isNewArrival: false,
  },
  {
    title: "Royal Purple Bridal Silk",
    description: "Regal purple with a wide gold pallu and traditional yaali border.",
    price: 74500,
    discountPrice: 66900,
    category: "Bridal Collection",
    subCategory: "Grand",
    color: "Purple",
    fabric: "Pure Silk",
    occasion: "Bridal",
    stock: 3,
    rating: 4.9,
    reviews: 27,
    mainImage: bridal,
    isFeatured: true,
    isTrending: false,
    isNewArrival: true,
  },
];

export const sarees: Saree[] = seeds.map((s, i) => ({
  id: `saree-${i + 1}`,
  galleryImages: [s.mainImage],
  tryOnEnabled: true,
  tryOnReferenceImage: s.mainImage,
  ...base(i),
  ...s,
}));

export const FABRICS = [...new Set(sarees.map((s) => s.fabric))];
export const COLORS = [...new Set(sarees.map((s) => s.color))];
export const OCCASIONS = [...new Set(sarees.map((s) => s.occasion))];
export const CATEGORIES = [...new Set(sarees.map((s) => s.category))];

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
