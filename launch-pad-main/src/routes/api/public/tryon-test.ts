/**
 * Development diagnostic: verifies the AI provider is configured, reachable,
 * accepts image input and returns an image. Never returns credentials.
 */
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/tryon-test")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const diagnosticToken = process.env["TRYON_DIAGNOSTIC_TOKEN"];
        if (
          !diagnosticToken ||
          request.headers.get("authorization") !== `Bearer ${diagnosticToken}`
        ) {
          return Response.json({ success: false, error: "not_found" }, { status: 404 });
        }

        const url = new URL(request.url);
        const sareeId = url.searchParams.get("sareeId") ?? "saree-1";
        try {
          const { resolveProvider, prepareImageForAI, NEGATIVE_PROMPT } =
            await import("@/lib/tryon/ai-provider.server");
          const { getSareeById, pickReferenceImage } = await import("@/lib/tryon/catalog.server");

          const saree = await getSareeById(sareeId);
          if (!saree) return Response.json({ success: false, error: "saree_not_found" });
          const ref = pickReferenceImage(saree);
          if (!ref) return Response.json({ success: false, error: "reference_image_missing" });

          const provider = resolveProvider();
          const sareeImage = await prepareImageForAI(ref, url.origin);
          const image = await provider.generateTryOn({
            sareeImages: [sareeImage],
            prompt: `Create a photorealistic fashion catalogue photograph of an Indian model wearing the exact saree shown in the reference image: "${saree.title}" (${saree.color}, ${saree.fabric}). Preserve the saree's colour, border, zari and motifs exactly.`,
            negativePrompt: NEGATIVE_PROMPT,
          });

          return Response.json({
            success: true,
            provider: provider.name,
            model: provider.model,
            sareeId: saree.id,
            imageBytes: Math.floor((image.base64.length * 3) / 4),
            message: "AI Try-On provider is working.",
          });
        } catch (err) {
          return Response.json({
            success: false,
            error: err instanceof Error ? err.message : "unknown_error",
          });
        }
      },
    },
  },
});
