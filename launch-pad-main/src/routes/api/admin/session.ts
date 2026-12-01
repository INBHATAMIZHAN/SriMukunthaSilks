import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import {
  adminSessionCookie,
  backendFailure,
  createAdminSession,
  expiredAdminSessionCookie,
  getAdminUsername,
  isSameOriginRequest,
  removeAdminSession,
  verifyAdminCredentials,
} from "@/lib/admin-auth.server";

const credentialsSchema = z.object({
  username: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(256),
});

export const Route = createFileRoute("/api/admin/session")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const username = await getAdminUsername(request);
          return username
            ? Response.json({ username })
            : Response.json({ error: "Admin authentication required." }, { status: 401 });
        } catch (error) {
          return backendFailure(error, "admin-session-read");
        }
      },
      POST: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Enter your admin username and password." }, { status: 400 });
        }
        const parsed = credentialsSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Enter your admin username and password." }, { status: 400 });
        }

        try {
          const isAdmin = await verifyAdminCredentials(parsed.data.username, parsed.data.password);
          if (!isAdmin) {
            return Response.json({ error: "The username or password is incorrect." }, { status: 401 });
          }
          const token = await createAdminSession(parsed.data.username);
          return Response.json(
            { username: parsed.data.username },
            { headers: { "Set-Cookie": adminSessionCookie(request, token) } },
          );
        } catch (error) {
          return backendFailure(error, "admin-login");
        }
      },
      DELETE: async ({ request }) => {
        if (!isSameOriginRequest(request)) {
          return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
        }
        try {
          await removeAdminSession(request);
          return Response.json(
            { ok: true },
            { headers: { "Set-Cookie": expiredAdminSessionCookie() } },
          );
        } catch (error) {
          return backendFailure(error, "admin-logout");
        }
      },
    },
  },
});
