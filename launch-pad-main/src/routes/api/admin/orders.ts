import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { backendFailure, getAdminUsername, isSameOriginRequest } from "@/lib/admin-auth.server";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

const updateOrderSchema = z.object({
  orderId: z.string().min(8).max(64),
  trackingStatus: z.enum(["order_packed", "courier_successfully"]).optional(),
});

async function authorize(request: Request): Promise<string | Response> {
  try {
    const username = await getAdminUsername(request);
    return username ?? Response.json({ error: "Admin authentication required." }, { status: 401 });
  } catch (error) {
    return backendFailure(error, "admin-orders-auth");
  }
}

export const Route = createFileRoute("/api/admin/orders")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authorize(request);
        if (auth instanceof Response) return auth;

        try {
          const database = await getMongoDatabase();
          const orders = await database
            .collection(mongoCollections.orders)
            .find({})
            .sort({ createdAt: -1 })
            .limit(200)
            .toArray();
          return Response.json({
            orders: orders.map(({ _id, ...order }) => ({
              ...order,
              id: _id.toString(),
              createdAt:
                order["createdAt"] instanceof Date
                  ? order["createdAt"].toISOString()
                  : order["createdAt"],
            })),
          });
        } catch (error) {
          return backendFailure(error, "admin-orders-list");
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
          return Response.json({ error: "Invalid order update." }, { status: 400 });
        }
        const parsed = updateOrderSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid order update." }, { status: 400 });
        }

        try {
          const database = await getMongoDatabase();
          const orders = database.collection(mongoCollections.orders);
          if (parsed.data.trackingStatus) {
            const order = await orders.findOne(
              { orderId: parsed.data.orderId, status: "paid" },
              { projection: { trackingStatus: 1 } },
            );
            if (!order) {
              const exists = await orders.findOne(
                { orderId: parsed.data.orderId },
                { projection: { _id: 1 } },
              );
              return Response.json(
                {
                  error: exists
                    ? "Verify payment before updating delivery tracking."
                    : "Order not found.",
                },
                { status: exists ? 409 : 404 },
              );
            }
            const currentStatus = order["trackingStatus"] ?? "confirmed";
            const expectedNext =
              currentStatus === "confirmed"
                ? "order_packed"
                : currentStatus === "order_packed"
                  ? "courier_successfully"
                  : null;
            if (parsed.data.trackingStatus !== expectedNext) {
              return Response.json(
                { error: "Move tracking forward one step at a time." },
                { status: 409 },
              );
            }
            const currentStatusFilter = order["trackingStatus"]
              ? { trackingStatus: currentStatus }
              : { trackingStatus: { $exists: false } };
            const result = await orders.updateOne(
              { orderId: parsed.data.orderId, status: "paid", ...currentStatusFilter },
              { $set: { trackingStatus: parsed.data.trackingStatus, updatedAt: new Date() } },
            );
            if (result.matchedCount === 0) {
              return Response.json(
                { error: "The order tracking changed. Refresh and try again." },
                { status: 409 },
              );
            }
            return Response.json({ ok: true, trackingStatus: parsed.data.trackingStatus });
          }

          const result = await orders.updateOne(
            {
              orderId: parsed.data.orderId,
              status: "payment_verification_pending",
            },
            {
              $set: {
                status: "paid",
                "payment.status": "paid",
                trackingStatus: "confirmed",
                updatedAt: new Date(),
                confirmedAt: new Date(),
              },
            },
          );
          if (result.matchedCount === 0) {
            const existing = await orders.findOne(
              { orderId: parsed.data.orderId },
              { projection: { _id: 1 } },
            );
            return Response.json(
              { error: existing ? "This order is already verified." : "Order not found." },
              { status: existing ? 409 : 404 },
            );
          }
          return Response.json({ ok: true, status: "paid" });
        } catch (error) {
          return backendFailure(error, "admin-order-mark-paid");
        }
      },
    },
  },
});
