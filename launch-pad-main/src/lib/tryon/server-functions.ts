/**
 * Backend layer for the AI Saree Try-On feature.
 *
 * TanStack Start's `createServerFn` is this project's equivalent of the
 * Express `/api/tryon/*` routes: the function body only ever runs on the
 * server, so the AI provider key and the Supabase service-role key never
 * reach the browser. The client just calls these like normal async
 * functions — no fetch/JSON wiring needed.
 *
 *   React ──▶ generateTryOn() ──▶ (server) validate → live catalog → AI provider ──▶ result
 * Supabase is optional for result auditing and does not gate preview generation.
 */
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024; // 10MB, matches the spec's upload limit
const ALLOWED_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

/**
 * `tryon_results` / `tryon_profiles` aren't in the generated `Database` type
 * yet — `src/integrations/supabase/types.ts` is regenerated automatically
 * once the migration in `supabase/migrations/` is applied. Until then, this
 * single narrow cast (documented, in one place) lets us query them safely.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function untyped(client: SupabaseClient): any {
  return client;
}

const measurementsSchema = z.object({
  heightFt: z.number().min(3).max(8),
  heightIn: z.number().min(0).max(11),
  weightKg: z.number().min(20).max(250).optional(),
  bodyShape: z.enum(["hourglass", "pear", "apple", "rectangle", "inverted_triangle", "not_sure"]),
  bustCm: z.number().min(40).max(200).optional(),
  waistCm: z.number().min(30).max(200).optional(),
  hipCm: z.number().min(40).max(200).optional(),
  shoulderCm: z.number().min(20).max(100).optional(),
  skinTone: z.enum(["fair", "wheatish", "medium", "tan", "deep"]).optional(),
  ageRange: z.enum(["18-24", "25-34", "35-44", "45-54", "55+"]).optional(),
});

const generateSchema = z.object({
  sareeId: z.string().min(1).max(200),
  mode: z.enum(["photo", "measurements"]),
  photoBase64: z
    .string()
    .max(Math.ceil((MAX_PHOTO_BYTES * 4) / 3) + 4)
    .optional(),
  photoMimeType: z.string().max(100).optional(),
  measurements: measurementsSchema.optional(),
  sessionId: z.string().min(1).max(128),
});

/** Friendly, non-technical messages only — never leak provider/stack errors to the customer. */
const FRIENDLY_ERROR = "Sorry, we couldn't create your preview right now. Please try again.";
const FRIENDLY_PHOTO_ERROR =
  "Please upload a clear full-body photograph for a better virtual try-on result.";

/** Map internal error codes to safe, user-facing messages (never leak provider detail). */
function friendlyFor(err: unknown): string {
  const code = err instanceof Error ? err.message : "";
  if (code.startsWith("reference_image"))
    return "This saree is currently unavailable for AI Try-On.";
  if (code === "ai_not_configured")
    return "AI generation is temporarily unavailable. Please try again.";
  if (code === "ai_provider_invalid")
    return "AI generation is temporarily unavailable. Please try again.";
  if (code === "ai_rate_limited")
    return "AI Try-On is busy right now. Please try again in a moment.";
  if (code === "ai_returned_no_image" || code === "ai_provider_error")
    return "We couldn't create your preview this time. Please try again.";
  if (code.includes("abort") || code.includes("timeout"))
    return "Your preview is taking longer than expected. Please try again.";
  return FRIENDLY_ERROR;
}

function estimateBase64Bytes(base64: string): number {
  return Math.floor((base64.length * 3) / 4);
}

export const generateTryOn = createServerFn({ method: "POST" })
  .validator(generateSchema)
  .handler(async ({ data }) => {
    const { generateSareeTryOnImage } = await import("./ai-provider.server");
    const { getSareeById, pickReferenceImage } = await import("./catalog.server");

    console.info("[TRYON] Request received", { mode: data.mode, sareeId: data.sareeId });

    // ---- Basic validation (section 4 of the spec) ----
    if (data.mode === "photo") {
      if (!data.photoBase64 || !data.photoMimeType) {
        throw new Error(FRIENDLY_PHOTO_ERROR);
      }
      if (!ALLOWED_MIME.has(data.photoMimeType.toLowerCase())) {
        throw new Error(FRIENDLY_PHOTO_ERROR);
      }
      if (data.photoBase64.length % 4 !== 0 || !/^[a-z0-9+/]+={0,2}$/i.test(data.photoBase64)) {
        throw new Error(FRIENDLY_PHOTO_ERROR);
      }
      if (estimateBase64Bytes(data.photoBase64) > MAX_PHOTO_BYTES) {
        throw new Error(FRIENDLY_PHOTO_ERROR);
      }
    } else if (data.mode === "measurements" && !data.measurements) {
      throw new Error(FRIENDLY_ERROR);
    }

    // ---- Saree is resolved server-side; the browser only sends an id ----
    const saree = await getSareeById(data.sareeId);
    if (!saree) throw new Error("This saree is currently unavailable for AI Try-On.");
    if (!saree.tryOnEnabled) throw new Error("This saree is currently unavailable for AI Try-On.");
    const primaryReference = pickReferenceImage(saree);
    if (!primaryReference)
      throw new Error("This saree does not have a valid AI try-on reference image.");
    console.info("[TRYON] Saree found", { sareeId: saree.id });

    const referenceImageUrls = Array.from(
      new Set(
        [saree.tryOnReferenceImage, saree.mainImage, ...saree.galleryImages].filter(
          (v): v is string => Boolean(v),
        ),
      ),
    );

    let origin: string | undefined;
    try {
      const req = getRequest();
      if (req?.url) origin = new URL(req.url).origin;
    } catch {
      origin = undefined;
    }

    // Supabase result auditing is optional; it must not block try-on generation.
    let userId: string | null = null;
    let auditClient: SupabaseClient | null = null;
    let auditRowId: string | null = null;
    if (process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        auditClient = supabaseAdmin;
        const request = getRequest();
        const authHeader = request?.headers.get("authorization");
        if (authHeader?.startsWith("Bearer ")) {
          const token = authHeader.replace("Bearer ", "");
          const { data: claims } = await supabaseAdmin.auth.getClaims(token);
          userId = claims?.claims?.sub ?? null;
        }
        const { data: row, error: insertError } = await untyped(supabaseAdmin)
          .from("tryon_results")
          .insert({
            user_id: userId,
            session_id: data.sessionId,
            saree_id: saree.id,
            mode: data.mode,
            status: "processing",
          })
          .select()
          .single();

        if (insertError) {
          console.error("[tryon] failed to create result row", insertError);
          auditClient = null;
        } else {
          auditRowId = row?.id ?? null;
        }
      } catch (error) {
        console.error("[tryon] result auditing is unavailable", error);
        auditClient = null;
      }
    } else {
      console.warn(
        "[TRYON] Supabase service role key is not configured; try-on audit logging is disabled.",
      );
    }

    try {
      const result = await generateSareeTryOnImage({
        saree,
        mode: data.mode,
        photoBase64: data.photoBase64,
        photoMimeType: data.photoMimeType,
        measurements: data.measurements,
        referenceImageUrls,
        origin,
      });
      console.info("[TRYON] Returning result", { sareeId: saree.id });

      if (auditClient && auditRowId) {
        try {
          const { error } = await untyped(auditClient)
            .from("tryon_results")
            .update({
              status: "completed",
              is_demo: result.isDemo,
            })
            .eq("id", auditRowId);
          if (error) console.error("[tryon] failed to complete result audit row", error);
        } catch (error) {
          console.error("[tryon] failed to complete result audit row", error);
        }
      }

      return result;
    } catch (err) {
      console.error("[TRYON] generation failed", err);
      if (auditClient && auditRowId) {
        try {
          const { error } = await untyped(auditClient)
            .from("tryon_results")
            .update({ status: "failed", error_message: "generation_failed" })
            .eq("id", auditRowId);
          if (error) console.error("[tryon] failed to update result audit row", error);
        } catch (auditError) {
          console.error("[tryon] failed to update result audit row", auditError);
        }
      }
      throw new Error(friendlyFor(err));
    }
  });

const profileSchema = z.object({
  heightFt: z.number(),
  heightIn: z.number(),
  weightKg: z.number().optional(),
  bodyShape: z.enum(["hourglass", "pear", "apple", "rectangle", "inverted_triangle", "not_sure"]),
  bustCm: z.number().optional(),
  waistCm: z.number().optional(),
  hipCm: z.number().optional(),
  shoulderCm: z.number().optional(),
  skinTone: z.string().optional(),
  ageRange: z.string().optional(),
  photoConsent: z.boolean().default(false),
});

function cmFromFtIn(ft: number, inches: number): number {
  return Math.round((ft * 12 + inches) * 2.54 * 10) / 10;
}

async function requireUserId(): Promise<string> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const request = getRequest();
  const authHeader = request?.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer "))
    throw new Error("Please sign in to save your try-on profile.");
  const token = authHeader.replace("Bearer ", "");
  const { data, error } = await supabaseAdmin.auth.getClaims(token);
  if (error || !data?.claims?.sub) throw new Error("Please sign in to save your try-on profile.");
  return data.claims.sub as string;
}

/** Save (upsert) the customer's measurement-based try-on profile — requires login. */
export const saveTryOnProfile = createServerFn({ method: "POST" })
  .validator(profileSchema)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const userId = await requireUserId();

    const { error } = await untyped(supabaseAdmin)
      .from("tryon_profiles")
      .upsert(
        {
          user_id: userId,
          height_cm: cmFromFtIn(data.heightFt, data.heightIn),
          weight_kg: data.weightKg,
          body_shape: data.bodyShape,
          bust_cm: data.bustCm,
          waist_cm: data.waistCm,
          hip_cm: data.hipCm,
          shoulder_cm: data.shoulderCm,
          skin_tone: data.skinTone,
          age_range: data.ageRange,
          photo_consent: data.photoConsent,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
    if (error) throw new Error("We couldn't save your profile. Please try again.");
    return { ok: true };
  });

export const getTryOnProfile = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return null;
  }
  const { data } = await untyped(supabaseAdmin)
    .from("tryon_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  return data;
});

export const deleteTryOnProfile = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const userId = await requireUserId();
  const { error } = await untyped(supabaseAdmin)
    .from("tryon_profiles")
    .delete()
    .eq("user_id", userId);
  if (error) throw new Error("We couldn't delete your profile. Please try again.");
  return { ok: true };
});
