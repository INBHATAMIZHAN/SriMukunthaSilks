import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/tryon-health")({
  server: {
    handlers: {
      GET: async () => {
        const { sarees } = await import("@/data/sarees");
        let aiProvider = "not_configured";
        try {
          const { resolveProvider } = await import("@/lib/tryon/ai-provider.server");
          const p = resolveProvider();
          aiProvider = `configured (${p.name}:${p.model})`;
        } catch {
          aiProvider = "not_configured";
        }

        let database = "audit_not_configured";
        if (process.env["SUPABASE_URL"] && process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
          database = "disconnected";
          try {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const { error } = await supabaseAdmin
              .from("tryon_results" as never)
              .select("id")
              .limit(1);
            database = error ? "error" : "connected";
          } catch {
            database = "error";
          }
        }

        return Response.json({
          server: "ok",
          database,
          catalogSarees: sarees.length,
          aiProvider,
        });
      },
    },
  },
});
