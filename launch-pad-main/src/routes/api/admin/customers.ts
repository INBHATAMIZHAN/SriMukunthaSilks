import { createFileRoute } from "@tanstack/react-router";
import { backendFailure, getAdminUsername } from "@/lib/admin-auth.server";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

async function authorize(request: Request) {
  try {
    const username = await getAdminUsername(request);
    return username ?? Response.json({ error: "Admin authentication required." }, { status: 401 });
  } catch (error) {
    return backendFailure(error, "admin-customers-auth");
  }
}

export const Route = createFileRoute("/api/admin/customers")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;
        try {
          const database = await getMongoDatabase();
          const customers = await database
            .collection(mongoCollections.customers)
            .find({}, { projection: { passwordHash: 0 } })
            .sort({ createdAt: -1 })
            .limit(500)
            .toArray();
          return Response.json({
            customers: customers.map(({ _id, passwordHash: _passwordHash, ...customer }) => ({
              ...customer,
              id: _id.toString(),
              createdAt:
                customer["createdAt"] instanceof Date
                  ? customer["createdAt"].toISOString()
                  : customer["createdAt"],
            })),
          });
        } catch (error) {
          return backendFailure(error, "admin-customers-list");
        }
      },
    },
  },
});
