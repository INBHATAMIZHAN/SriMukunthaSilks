import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { backendFailure } from "@/lib/admin-auth.server";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(32),
  message: z.string().trim().min(5).max(1000),
});

export const Route = createFileRoute("/api/enquiries")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Please submit a valid enquiry." }, { status: 400 });
        }

        const parsed = enquirySchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Please check your enquiry details and try again." }, { status: 400 });
        }

        try {
          const database = await getMongoDatabase();
          const now = new Date();
          const result = await database.collection(mongoCollections.enquiries).insertOne({
            ...parsed.data,
            status: "new",
            createdAt: now,
            updatedAt: now,
          });
          return Response.json({ id: result.insertedId.toString() }, { status: 201 });
        } catch (error) {
          return backendFailure(error, "enquiry-submit");
        }
      },
    },
  },
});
