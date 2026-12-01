import { createFileRoute } from "@tanstack/react-router";
import { ObjectId } from "mongodb";
import { z } from "zod";
import {
  backendFailure,
  getAdminUsername,
  isSameOriginRequest,
} from "@/lib/admin-auth.server";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

const updateSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i),
  status: z.enum(["new", "in_progress", "resolved"]),
});
const deleteSchema = z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i) });

async function authorize(request: Request): Promise<string | Response> {
  try {
    const username = await getAdminUsername(request);
    return username ?? Response.json({ error: "Admin authentication required." }, { status: 401 });
  } catch (error) {
    return backendFailure(error, "admin-enquiries-auth");
  }
}

export const Route = createFileRoute("/api/admin/enquiries")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;

        try {
          const database = await getMongoDatabase();
          const documents = await database
            .collection(mongoCollections.enquiries)
            .find({})
            .sort({ createdAt: -1 })
            .toArray();
          const enquiries = documents.map(({ _id, ...enquiry }) => ({
            ...enquiry,
            id: _id.toString(),
            created_at:
              enquiry["createdAt"] instanceof Date
                ? enquiry["createdAt"].toISOString()
                : enquiry["createdAt"],
            updated_at:
              enquiry["updatedAt"] instanceof Date
                ? enquiry["updatedAt"].toISOString()
                : enquiry["updatedAt"],
          }));
          return Response.json({ enquiries });
        } catch (error) {
          return backendFailure(error, "admin-enquiries-list");
        }
      },
      PATCH: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid enquiry update." }, { status: 400 });
        }
        const parsed = updateSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid enquiry update." }, { status: 400 });
        }

        try {
          const database = await getMongoDatabase();
          const result = await database.collection(mongoCollections.enquiries).updateOne(
            { _id: new ObjectId(parsed.data.id) },
            { $set: { status: parsed.data.status, updatedAt: new Date() } },
          );
          if (result.matchedCount === 0) {
            return Response.json({ error: "Enquiry not found." }, { status: 404 });
          }
          return Response.json({ ok: true });
        } catch (error) {
          return backendFailure(error, "admin-enquiry-update");
        }
      },
      DELETE: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid enquiry request." }, { status: 400 });
        }
        const parsed = deleteSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid enquiry request." }, { status: 400 });
        }

        try {
          const database = await getMongoDatabase();
          const result = await database
            .collection(mongoCollections.enquiries)
            .deleteOne({ _id: new ObjectId(parsed.data.id) });
          if (result.deletedCount === 0) {
            return Response.json({ error: "Enquiry not found." }, { status: 404 });
          }
          return Response.json({ ok: true });
        } catch (error) {
          return backendFailure(error, "admin-enquiry-delete");
        }
      },
    },
  },
});
