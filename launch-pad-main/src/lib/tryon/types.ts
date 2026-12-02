/** Shared types for the AI Saree Virtual Try-On feature (client + server). */

export type BodyShape =
  "hourglass" | "pear" | "apple" | "rectangle" | "inverted_triangle" | "not_sure";

export const BODY_SHAPES: { value: BodyShape; label: string }[] = [
  { value: "hourglass", label: "Hourglass" },
  { value: "pear", label: "Pear" },
  { value: "apple", label: "Apple" },
  { value: "rectangle", label: "Rectangle" },
  { value: "inverted_triangle", label: "Inverted Triangle" },
  { value: "not_sure", label: "Not Sure" },
];

export type SkinTone = "fair" | "wheatish" | "medium" | "tan" | "deep";

export const SKIN_TONES: { value: SkinTone; swatch: string; label: string }[] = [
  { value: "fair", swatch: "#F4D6BE", label: "Fair" },
  { value: "wheatish", swatch: "#E0AC79", label: "Wheatish" },
  { value: "medium", swatch: "#C68A5D", label: "Medium" },
  { value: "tan", swatch: "#A56B3E", label: "Tan" },
  { value: "deep", swatch: "#6B4226", label: "Deep" },
];

export const AGE_RANGES = ["18-24", "25-34", "35-44", "45-54", "55+"] as const;

export type TryOnMode = "photo" | "measurements";

export type TryOnMeasurements = {
  heightFt: number;
  heightIn: number;
  weightKg?: number | undefined;
  bodyShape: BodyShape;
  bustCm?: number | undefined;
  waistCm?: number | undefined;
  hipCm?: number | undefined;
  shoulderCm?: number | undefined;
  skinTone?: SkinTone | undefined;
  ageRange?: (typeof AGE_RANGES)[number] | undefined;
};

export type TryOnSareeRef = {
  id: string;
  title: string;
  price: number;
  discountPrice?: number | null | undefined;
  fabric: string;
  color: string;
  category: string;
  mainImage: string;
  galleryImages: string[];
  sizes?: string[] | undefined;
  tryOnReferenceImage?: string | undefined;
};

export type GenerationStage =
  "idle" | "preparing" | "understanding" | "draping" | "creating" | "ready" | "error";

export const STAGE_MESSAGES: Record<GenerationStage, string> = {
  idle: "",
  preparing: "Preparing Your Look…",
  understanding: "Understanding Your Saree…",
  draping: "Draping Your Saree…",
  creating: "Creating Your Preview…",
  ready: "Your Look Is Ready ✨",
  error: "",
};

export type TryOnResult = {
  id: string;
  imageUrl: string;
  sourceImageUrl?: string | undefined;
  isDemo: boolean;
  createdAt: string;
};

export type TryOnGenerateRequest = {
  saree: TryOnSareeRef;
  mode: TryOnMode;
  photoBase64?: string | undefined;
  photoMimeType?: string | undefined;
  measurements?: TryOnMeasurements | undefined;
};
