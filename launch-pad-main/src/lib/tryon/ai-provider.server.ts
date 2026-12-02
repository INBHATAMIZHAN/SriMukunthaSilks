/**
 * AI Virtual Saree Try-On engine (server only).
 *
 * Architecture (provider abstraction — swap providers without touching the app):
 *
 *   TryOnProvider.generateTryOn({ personImage, sareeImages, prompt, negativePrompt })
 *     ├─ "lovable"  → Lovable AI Gateway  /v1/chat/completions
 *     ├─ "gemini"   → Google Generative Language API  (image editing)
 *     └─ "custom"   → your own image-to-image / virtual-try-on endpoint
 *
 * All providers used here accept IMAGE INPUT and perform image-to-image editing.
 * There is no demo/mock path: if generation fails, the error propagates and the
 * customer sees a friendly failure message (never a faked result).
 */
import type { TryOnGenerateRequest, TryOnResult } from "./types";
import { generateId } from "./uuid";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const DEFAULT_MODEL = "google/gemini-3.1-flash-image";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash-image";
const GENERATION_TIMEOUT_MS = 120_000;
const FETCH_TIMEOUT_MS = 20_000;
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

export type PreparedImage = { base64: string; mimeType: string };

export type ProviderInput = {
  /** IMAGE 1 — the person whose identity must be preserved (photo mode only). */
  personImage?: PreparedImage | undefined;
  /** IMAGE 2… — the exact saree selected from the catalogue. */
  sareeImages: PreparedImage[];
  prompt: string;
  negativePrompt: string;
};

export type TryOnProvider = {
  name: string;
  model: string;
  generateTryOn: (input: ProviderInput) => Promise<PreparedImage>;
};

/* ------------------------------------------------------------------ prompts */

export function buildPhotoModePrompt(req: TryOnGenerateRequest): string {
  return [
    "Create a photorealistic virtual saree try-on using the provided customer photograph and the provided saree reference image.",
    "The FIRST image contains the person whose appearance must be preserved. The SECOND image (and any further images) contains the EXACT saree selected from the Sri Mukuntha Silks product catalog. Do not reverse these roles.",
    `Selected saree: "${req.saree.title}" — colour: ${req.saree.color}, fabric: ${req.saree.fabric}, category: ${req.saree.category}.`,
    "Dress the person in the exact saree shown in the reference image.",
    "Preserve the person's recognizable facial appearance, hairstyle, skin tone, body proportions, pose, camera angle, background and overall identity as accurately as possible.",
    "Replace the existing clothing naturally with the selected saree.",
    "The saree must visually match the reference image, including primary colour, secondary colours, gold zari, border design, motifs, floral patterns, temple patterns, peacock patterns, pallu, fabric appearance, texture and overall design.",
    "Do not redesign the saree. Do not invent a different saree. Do not change the saree colour. Do not replace it with a generic silk saree.",
    "Create realistic Indian saree draping with natural waist draping, pleats, pallu, shoulder placement, fabric folds, fabric tension, shadows, highlights and zari reflections.",
    "The final result must look like a real photograph taken after the person actually wore the selected saree. Maintain realistic human anatomy: no extra fingers, extra limbs, distorted hands, distorted face or duplicated body parts.",
    "The output must be photorealistic and suitable for a premium saree e-commerce website.",
  ].join(" ");
}

export function buildMeasurementModePrompt(req: TryOnGenerateRequest): string {
  const m = req.measurements;
  const height = m ? `${m.heightFt}ft ${m.heightIn}in` : "average height";
  const details = [
    m?.weightKg ? `approximate weight ${m.weightKg}kg` : null,
    m?.bustCm ? `bust ${m.bustCm}cm` : null,
    m?.waistCm ? `waist ${m.waistCm}cm` : null,
    m?.hipCm ? `hip ${m.hipCm}cm` : null,
    m?.skinTone ? `${m.skinTone} skin tone` : null,
    m?.ageRange ? `age range ${m.ageRange}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  return [
    "Create a photorealistic adult Indian fashion model based on the approximate body information supplied by the customer.",
    `Approximate height ${height}, body shape "${m?.bodyShape ?? "not_sure"}"${details ? `, ${details}` : ""}.`,
    "Use the supplied height and body shape to create realistic approximate proportions. This is NOT an exact body scan and should be treated as an approximate visualization.",
    `Dress the generated model in the EXACT saree provided in the reference image: "${req.saree.title}" (${req.saree.color}, ${req.saree.fabric}).`,
    "Preserve the saree's actual colour, pattern, zari, border, motifs, pallu and fabric appearance.",
    "Create realistic Indian saree draping with natural pleats, natural pallu, realistic fabric folds, realistic shadows and realistic fabric tension.",
    "Create a professional luxury fashion photograph. Do not invent a different saree. Do not change the primary saree colour. Do not generate cartoon or CGI imagery.",
  ].join(" ");
}

export const NEGATIVE_PROMPT = [
  "Do not generate: cartoon, anime, illustration, 3D render, plastic skin, fake face, a different person,",
  "a different saree, a random saree, incorrect saree colour, incorrect border, incorrect motifs, distorted hands,",
  "extra fingers, extra limbs, missing limbs, duplicated body, warped face, floating fabric, broken saree pleats,",
  "unrealistic fabric, text, watermark, logo, or AI artifacts.",
].join(" ");

/* -------------------------------------------------- image preparation layer */

function withTimeout(ms: number): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(t) };
}

/**
 * prepareImageForAI — retrieve, validate and convert a catalogue image into the
 * base64 form the AI provider needs. Never sends an unreachable/invalid URL.
 */
export async function prepareImageForAI(url: string, origin?: string): Promise<PreparedImage> {
  let absolute = url;
  if (url.startsWith("//")) absolute = `https:${url}`;
  else if (!/^https?:\/\//i.test(url)) {
    if (!origin) throw new Error("reference_image_unreachable");
    absolute = new URL(url, origin).toString();
  } else if (absolute.startsWith("http://")) {
    absolute = `https://${absolute.slice("http://".length)}`;
  }

  const { signal, clear } = withTimeout(FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(absolute, { signal });
    if (!res.ok) throw new Error(`reference_image_download_failed_${res.status}`);
    const contentType = (res.headers.get("content-type") ?? "").split(";")[0]!.toLowerCase();
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength < 512) throw new Error("reference_image_invalid");
    const mimeType = ALLOWED_IMAGE_MIME.has(contentType) ? contentType : sniffMime(buffer);
    if (!mimeType) throw new Error("reference_image_unsupported_format");
    return { base64: buffer.toString("base64"), mimeType };
  } finally {
    clear();
  }
}

function sniffMime(buf: Buffer): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50) return "image/png";
  if (buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP")
    return "image/webp";
  return null;
}

const dataUrl = (img: PreparedImage) => `data:${img.mimeType};base64,${img.base64}`;

/* ------------------------------------------------------------- providers */

function imageFromDataUrl(url: string): PreparedImage | null {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([a-z0-9+/]+={0,2})$/i.exec(url);
  if (!match) return null;
  const mimeType = match[1]!.toLowerCase();
  const base64 = match[2]!;
  if (Buffer.from(base64, "base64").byteLength < 512) return null;
  return { base64, mimeType };
}

/** Lovable AI Gateway — Gemini image editing (image input + image output). */
function lovableGatewayProvider(apiKey: string, model: string): TryOnProvider {
  return {
    name: "lovable",
    model,
    async generateTryOn({ personImage, sareeImages, prompt, negativePrompt }) {
      const content: unknown[] = [{ type: "text", text: `${prompt}\n\n${negativePrompt}` }];
      if (personImage)
        content.push({ type: "image_url", image_url: { url: dataUrl(personImage) } });
      for (const img of sareeImages)
        content.push({ type: "image_url", image_url: { url: dataUrl(img) } });

      const { signal, clear } = withTimeout(GENERATION_TIMEOUT_MS);
      try {
        const res = await fetch(GATEWAY_URL, {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content }],
            modalities: ["image", "text"],
          }),
          signal,
        });
        if (!res.ok) {
          const detail = await res.text().catch(() => "");
          console.error("[TRYON] AI_PROVIDER_ERROR", {
            provider: "lovable",
            model,
            status: res.status,
            detail: detail.slice(0, 500),
          });
          throw new Error(res.status === 429 ? "ai_rate_limited" : "ai_provider_error");
        }
        const json = (await res.json()) as {
          data?: { b64_json?: string }[];
          choices?: {
            message?: {
              images?: { image_url?: { url?: string } }[];
              content?: { type?: string; image_url?: { url?: string } }[];
            };
          }[];
          error?: { message?: string };
        };
        const message = json.choices?.[0]?.message;
        const outputImageUrl =
          message?.images?.find((item) => item.image_url?.url)?.image_url?.url ??
          (Array.isArray(message?.content)
            ? message.content.find((item) => item.image_url?.url)?.image_url?.url
            : undefined);
        const image =
          (outputImageUrl ? imageFromDataUrl(outputImageUrl) : null) ??
          (json.data?.[0]?.b64_json
            ? { base64: json.data[0].b64_json, mimeType: "image/png" }
            : null);
        if (!image) {
          console.error("[TRYON] AI_PROVIDER_ERROR no image in response", {
            provider: "lovable",
            model,
            message: json.error?.message,
          });
          throw new Error("ai_returned_no_image");
        }
        return image;
      } finally {
        clear();
      }
    },
  };
}

/** Google Generative Language API — direct Gemini image editing. */
function geminiProvider(apiKey: string, model: string): TryOnProvider {
  return {
    name: "gemini",
    model,
    async generateTryOn({ personImage, sareeImages, prompt, negativePrompt }) {
      const parts: unknown[] = [{ text: `${prompt}\n\n${negativePrompt}` }];
      for (const img of [personImage, ...sareeImages].filter(Boolean) as PreparedImage[])
        parts.push({ inline_data: { mime_type: img.mimeType, data: img.base64 } });

      const { signal, clear } = withTimeout(GENERATION_TIMEOUT_MS);
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
            body: JSON.stringify({
              contents: [{ role: "user", parts }],
              generationConfig: { responseModalities: ["TEXT", "IMAGE"] },
            }),
            signal,
          },
        );
        if (!res.ok) {
          console.error("[TRYON] AI_PROVIDER_ERROR", {
            provider: "gemini",
            model,
            status: res.status,
          });
          throw new Error(res.status === 429 ? "ai_rate_limited" : "ai_provider_error");
        }
        const data = (await res.json()) as {
          candidates?: {
            content?: {
              parts?: {
                inline_data?: { mime_type?: string; data?: string };
                inlineData?: { mimeType?: string; data?: string };
              }[];
            };
          }[];
        };
        const part = data.candidates?.[0]?.content?.parts?.find(
          (p) => p.inline_data?.data ?? p.inlineData?.data,
        );
        const inline = part?.inline_data ?? part?.inlineData;
        const b64 = inline?.data;
        if (!b64) throw new Error("ai_returned_no_image");
        const mimeType =
          (inline as { mime_type?: string; mimeType?: string }).mime_type ??
          (inline as { mimeType?: string }).mimeType ??
          "image/png";
        return { base64: b64, mimeType };
      } finally {
        clear();
      }
    },
  };
}

/** Custom image-to-image / virtual-try-on endpoint. */
function customProvider(apiKey: string, model: string, url: string): TryOnProvider {
  return {
    name: "custom",
    model,
    async generateTryOn({ personImage, sareeImages, prompt, negativePrompt }) {
      const { signal, clear } = withTimeout(GENERATION_TIMEOUT_MS);
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
          body: JSON.stringify({
            model,
            prompt,
            negative_prompt: negativePrompt,
            person_image: personImage ? dataUrl(personImage) : null,
            garment_images: sareeImages.map(dataUrl),
          }),
          signal,
        });
        if (!res.ok) {
          console.error("[TRYON] AI_PROVIDER_ERROR", { provider: "custom", status: res.status });
          throw new Error("ai_provider_error");
        }
        const data = (await res.json()) as { imageBase64?: string; mimeType?: string };
        if (!data.imageBase64) throw new Error("ai_returned_no_image");
        return { base64: data.imageBase64, mimeType: data.mimeType ?? "image/png" };
      } finally {
        clear();
      }
    },
  };
}

/** Resolve the configured provider. Throws when no image-capable provider is available. */
export function resolveProvider(): TryOnProvider {
  const configured = (process.env["AI_PROVIDER"] ?? process.env["AI_TRYON_PROVIDER"] ?? "")
    .trim()
    .toLowerCase();
  const apiKey = process.env["AI_API_KEY"] ?? process.env["AI_TRYON_API_KEY"];
  const model = process.env["AI_MODEL"] ?? DEFAULT_MODEL;
  const customUrl = process.env["AI_API_URL"] ?? process.env["AI_TRYON_API_URL"];
  const gatewayKey = process.env["LOVABLE_API_KEY"];

  if (configured === "gemini" || (!configured && !gatewayKey && apiKey)) {
    if (!apiKey) throw new Error("ai_not_configured");
    return geminiProvider(apiKey, process.env["AI_MODEL"] ?? DEFAULT_GEMINI_MODEL);
  }
  if (configured === "custom") {
    if (!apiKey || !customUrl) throw new Error("ai_not_configured");
    return customProvider(apiKey, model, customUrl);
  }
  if (configured === "lovable" || (!configured && gatewayKey)) {
    if (!gatewayKey) throw new Error("ai_not_configured");
    return lovableGatewayProvider(gatewayKey, model);
  }
  if (!configured) throw new Error("ai_not_configured");
  throw new Error("ai_provider_invalid");
}

/* ------------------------------------------------------------ orchestration */

export async function generateSareeTryOnImage(
  req: TryOnGenerateRequest & { referenceImageUrls: string[]; origin?: string | undefined },
): Promise<TryOnResult> {
  const provider = resolveProvider();
  console.info("[TRYON] Preparing AI request", {
    provider: provider.name,
    model: provider.model,
    mode: req.mode,
    sareeId: req.saree.id,
  });

  const sareeImages: PreparedImage[] = [];
  let lastError: unknown = null;
  for (const url of req.referenceImageUrls.slice(0, 3)) {
    try {
      sareeImages.push(await prepareImageForAI(url, req.origin));
    } catch (err) {
      lastError = err;
    }
    if (sareeImages.length >= 2) break;
  }
  if (sareeImages.length === 0) {
    console.error("[TRYON] Reference image preparation failed", lastError);
    throw new Error("reference_image_unavailable");
  }
  console.info("[TRYON] Reference image found", { count: sareeImages.length });

  const personImage: PreparedImage | undefined =
    req.mode === "photo" && req.photoBase64
      ? { base64: req.photoBase64, mimeType: req.photoMimeType ?? "image/jpeg" }
      : undefined;

  const prompt = req.mode === "photo" ? buildPhotoModePrompt(req) : buildMeasurementModePrompt(req);

  console.info("[TRYON] Sending request to AI provider");
  const image = await provider.generateTryOn({
    personImage,
    sareeImages,
    prompt,
    negativePrompt: NEGATIVE_PROMPT,
  });
  console.info("[TRYON] AI generation completed");

  return {
    id: generateId(),
    imageUrl: dataUrl(image),
    ...(personImage ? { sourceImageUrl: dataUrl(personImage) } : {}),
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
}
