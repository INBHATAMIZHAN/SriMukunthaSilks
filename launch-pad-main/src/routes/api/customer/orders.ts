import { createFileRoute } from "@tanstack/react-router";
import { customerBackendFailure, getCustomerProfile } from "@/lib/customer-auth.server";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

export const Route = createFileRoute("/api/customer/orders")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const customer = await getCustomerProfile(request);
          if (!customer) {
            return Response.json({ error: "Customer sign-in required." }, { status: 401 });
          }
          const database = await getMongoDatabase();
          const orders = await database
            .collection(mongoCollections.orders)
            .find(
              { customerId: customer.id },
              {
                projection: {
                  _id: 0,
                  orderId: 1,
                  items: 1,
                  total: 1,
                  status: 1,
                  trackingStatus: 1,
                  createdAt: 1,
                  updatedAt: 1,
                },
              },
            )
            .sort({ createdAt: -1 })
            .limit(100)
            .toArray();
          return Response.json({
            orders: orders.map((order) => ({
              ...order,
              trackingStatus:
                order["trackingStatus"] ?? (order["status"] === "paid" ? "confirmed" : null),
              createdAt:
                order["createdAt"] instanceof Date
                  ? order["createdAt"].toISOString()
                  : order["createdAt"],
              updatedAt:
                order["updatedAt"] instanceof Date
                  ? order["updatedAt"].toISOString()
                  : order["updatedAt"],
            })),
          });
        } catch (error) {
          return customerBackendFailure(error, "customer-orders-list");
        }
      },
    },
  },
});
