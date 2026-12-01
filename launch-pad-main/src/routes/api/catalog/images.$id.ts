import { createFileRoute } from "@tanstack/react-router";
import { Readable } from "node:stream";
import { GridFSBucket, ObjectId } from "mongodb";
import { customerBackendFailure } from "@/lib/customer-auth.server";
import { getMongoDatabase } from "@/lib/mongo.server";

export const Route = createFileRoute("/api/catalog/images/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^[a-f0-9]{24}$/i.test(params.id)) {
          return Response.json({ error: "Image not found." }, { status: 404 });
        }
        try {
          const database = await getMongoDatabase();
          const bucket = new GridFSBucket(database, { bucketName: "catalog_images" });
          const file = await bucket.find({ _id: new ObjectId(params.id) }).next();
          if (!file) return Response.json({ error: "Image not found." }, { status: 404 });
          const contentType =
            typeof file.metadata?.["contentType"] === "string"
              ? file.metadata["contentType"]
              : "application/octet-stream";
          return new Response(
            Readable.toWeb(bucket.openDownloadStream(file._id)) as ReadableStream<Uint8Array>,
            {
              headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=31536000, immutable",
                "X-Content-Type-Options": "nosniff",
              },
            },
          );
        } catch (error) {
          return customerBackendFailure(error, "catalog-image-read");
        }
      },
    },
  },
});
