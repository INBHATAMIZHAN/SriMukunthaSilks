import { createFileRoute } from "@tanstack/react-router";
import { customerBackendFailure } from "@/lib/customer-auth.server";
import { getCatalogSarees } from "@/lib/catalog.server";

export const Route = createFileRoute("/api/catalog")({
  server: {
    handlers: {
      GET: async () => {
        try {
          return Response.json(
            { sarees: await getCatalogSarees() },
            { headers: { "Cache-Control": "no-store" } },
          );
        } catch (error) {
          return customerBackendFailure(error, "catalog-read");
        }
      },
    },
  },
});
