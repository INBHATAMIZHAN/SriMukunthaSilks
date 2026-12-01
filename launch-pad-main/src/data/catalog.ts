import { sarees, type Saree } from "@/data/sarees";
import { mongoSarees } from "@/data/mongo-sarees";

const live: Saree[] = mongoSarees.map((m, i) => ({
  id: `live-${m.id}`,
  title: m.name,
  description: m.description,
  price: m.price,
  discountPrice: null,
  category: m.category,
  subCategory: "In Store",
  brand: "Sri Mukuntha Silks",
  color: "Assorted",
  fabric: "Silk",
  occasion: "Festival",
  stock: 10,
  sizes: ["5.5m", "6.3m"],
  rating: 4.5,
  reviews: 12 + i,
  mainImage: m.images[0] ?? "",
  galleryImages: m.images,
  isFeatured: false,
  isTrending: false,
  isNewArrival: true,
  tryOnEnabled: true,
}));

export const allSarees: Saree[] = [...sarees, ...live];
export const getSaree = (id: string) => allSarees.find((s) => s.id === id);
export const priceOf = (s: Saree) => s.discountPrice ?? s.price;
