import { createFileRoute } from "@tanstack/react-router";
import {
  customerBackendFailure,
  getCustomerProfile,
  isSameOriginCustomerRequest,
} from "@/lib/customer-auth.server";

export const Route = createFileRoute("/api/orders/quote")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isSameOriginCustomerRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Please submit valid checkout details." }, { status: 400 });
        }

        try {
          const customer = await getCustomerProfile(request);
          if (!customer) {
            return Response.json({ error: "Sign in before checking out." }, { status: 401 });
          }
          const { calculateOrderQuote, parseCheckoutRequest } = await import("@/lib/orders.server");
          const parsed = parseCheckoutRequest(body);
          if (!parsed.success) {
            return Response.json(
              { error: "Please check your delivery and payment details." },
              { status: 400 },
            );
          }
          const quote = await calculateOrderQuote(parsed.data, customer);
          return Response.json({ quote });
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Could not calculate the order total.";
          if (
            message.includes("no longer available") ||
            message.includes("not available") ||
            message.includes("not enough stock") ||
            message.includes("discount code")
          ) {
            return Response.json({ error: message }, { status: 400 });
          }
          return customerBackendFailure(error, "order-quote");
        }
      },
    },
  },
});
