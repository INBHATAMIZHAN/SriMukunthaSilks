import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  customerBackendFailure,
  getCustomerProfile,
  isSameOriginCustomerRequest,
  updateCustomerAddress,
} from "@/lib/customer-auth.server";

const addressSchema = z.object({
  address: z.string().trim().min(6).max(500),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  pin: z.string().regex(/^[1-9]\d{5}$/),
});

export const Route = createFileRoute("/api/customer/profile")({
  server: {
    handlers: {
      PATCH: async ({ request }) => {
        if (!isSameOriginCustomerRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json(
            { error: "Please submit a valid delivery address." },
            { status: 400 },
          );
        }
        const parsed = addressSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: "Please check the delivery address and PIN code." },
            { status: 400 },
          );
        }
        try {
          const customer = await getCustomerProfile(request);
          if (!customer) {
            return Response.json({ error: "Customer sign-in required." }, { status: 401 });
          }
          const updated = await updateCustomerAddress(customer.id, parsed.data);
          return Response.json({ customer: updated });
        } catch (error) {
          return customerBackendFailure(error, "customer-profile-update");
        }
      },
    },
  },
});
