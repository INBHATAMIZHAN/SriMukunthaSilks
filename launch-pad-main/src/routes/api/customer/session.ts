import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  customerBackendFailure,
  customerSessionCookie,
  expiredCustomerSessionCookie,
  getCustomerProfile,
  isSameOriginCustomerRequest,
  loginCustomer,
  removeCustomerSession,
} from "@/lib/customer-auth.server";

const loginSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/),
  password: z.string().min(1).max(128),
});

export const Route = createFileRoute("/api/customer/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const profile = await getCustomerProfile(request);
          return profile
            ? Response.json({ customer: profile })
            : Response.json({ error: "Customer sign-in required." }, { status: 401 });
        } catch (error) {
          return customerBackendFailure(error, "customer-session-read");
        }
      },
      POST: async ({ request }) => {
        if (!isSameOriginCustomerRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json(
            { error: "Enter your mobile number and password." },
            { status: 400 },
          );
        }
        const parsed = loginSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json(
            { error: "Enter a valid mobile number and password." },
            { status: 400 },
          );
        }
        try {
          const result = await loginCustomer(parsed.data.phone, parsed.data.password);
          if (!result) {
            return Response.json(
              { error: "The mobile number or password is incorrect." },
              { status: 401 },
            );
          }
          return Response.json(
            { customer: result.profile },
            { headers: { "Set-Cookie": customerSessionCookie(request, result.token) } },
          );
        } catch (error) {
          return customerBackendFailure(error, "customer-login");
        }
      },
      DELETE: async ({ request }) => {
        if (!isSameOriginCustomerRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        try {
          await removeCustomerSession(request);
          return Response.json(
            { ok: true },
            { headers: { "Set-Cookie": expiredCustomerSessionCookie() } },
          );
        } catch (error) {
          return customerBackendFailure(error, "customer-logout");
        }
      },
    },
  },
});
