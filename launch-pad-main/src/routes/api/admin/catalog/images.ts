import { createFileRoute } from "@tanstack/react-router";
import { GridFSBucket, ObjectId } from "mongodb";
import {
  adminCatalogFailure,
  getAdminUsername,
  isSameOriginRequest,
} from "@/lib/admin-auth.server";
import { getMongoDatabase } from "@/lib/mongo.server";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_IMAGES = 10;

function isValidImage(type: string, bytes: Buffer) {
  if (type === "image/jpeg")
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    );
  }
  if (type === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
    );
  }
  return false;
}

export const Route = createFileRoute("/api/admin/catalog/images")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        try {
          const username = await getAdminUsername(request);
          if (!username) {
            return Response.json({ error: "Admin authentication required." }, { status: 401 });
          }
        } catch (error) {
          return adminCatalogFailure(error, "admin-image-auth");
        }

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return Response.json({ error: "Please upload valid image files." }, { status: 400 });
        }
        const files = form
          .getAll("images")
          .filter((entry): entry is File => typeof entry !== "string");
        if (files.length === 0 || files.length > MAX_IMAGES) {
          return Response.json(
            { error: `Choose between 1 and ${MAX_IMAGES} images.` },
            { status: 400 },
          );
        }
        if (files.some((file) => file.size === 0 || file.size > MAX_IMAGE_BYTES)) {
          return Response.json({ error: "Each image must be smaller than 5 MB." }, { status: 400 });
        }

        try {
          const database = await getMongoDatabase();
          const bucket = new GridFSBucket(database, { bucketName: "catalog_images" });
          const uploaded: string[] = [];
          for (const file of files) {
            const bytes = Buffer.from(await file.arrayBuffer());
            if (!isValidImage(file.type, bytes)) {
              await Promise.all(
                uploaded.map((id) => bucket.delete(new ObjectId(id)).catch(() => undefined)),
              );
              return Response.json(
                { error: "Use a valid JPEG, PNG, or WebP image." },
                { status: 400 },
              );
            }

            const id = new ObjectId();
            const stream = bucket.openUploadStreamWithId(id, file.name, {
              metadata: { contentType: file.type },
            });
            const completed = new Promise<void>((resolve, reject) => {
              stream.once("finish", resolve);
              stream.once("error", reject);
            });
            stream.end(bytes);
            await completed;
            uploaded.push(id.toString());
          }
          return Response.json({
            images: uploaded.map((id) => `/api/catalog/images/${id}`),
          });
        } catch (error) {
          return adminCatalogFailure(error, "admin-image-upload");
        }
      },
    },
  },
});
