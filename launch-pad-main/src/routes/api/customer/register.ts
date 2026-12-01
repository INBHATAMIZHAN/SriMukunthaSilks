import { createFileRoute } from "@tanstack/react-router";
import { MongoServerError } from "mongodb";
import { z } from "zod";
import {
  customerBackendFailure,
  customerSessionCookie,
  isSameOriginCustomerRequest,
  registerCustomer,
} from "@/lib/customer-auth.server";

const registrationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.union([z.literal(""), z.string().trim().email().max(254)]).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  password: z.string().min(8).max(128),
  address: z.string().trim().min(6).max(500),
  city: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(120),
  pin: z.string().regex(/^[1-9]\d{5}$/),
});

export const Route = createFileRoute("/api/customer/register")({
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
          return Response.json({ error: "Please enter your account details." }, { status: 400 });
        }
        const parsed = registrationSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: "Please check your name, mobile, password, and delivery address." },
            { status: 400 },
          );
        }
        try {
          const result = await registerCustomer({
            ...parsed.data,
            email: parsed.data.email ?? "",
          });
          return Response.json(
            { customer: result.profile },
            {
              status: 201,
              headers: { "Set-Cookie": customerSessionCookie(request, result.token) },
            },
          );
        } catch (error) {
          if (error instanceof MongoServerError && error.code === 11000) {
            return Response.json(
              { error: "An account already exists for this mobile number. Please sign in." },
              { status: 409 },
            );
          }
          return customerBackendFailure(error, "customer-registration");
        }
      },
    },
  },
});
