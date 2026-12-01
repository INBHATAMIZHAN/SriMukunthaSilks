import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  LogOut,
  Mail,
  MessageSquare,
  PackageCheck,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Truck,
} from "lucide-react";
import { CatalogManager } from "@/components/admin/CatalogManager";
import { CustomerDirectory } from "@/components/admin/CustomerDirectory";

type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "new" | "in_progress" | "resolved";
  created_at: string;
  updated_at: string;
};

type CustomerOrder = {
  id: string;
  orderId: string;
  customer: { name: string; email?: string; phone: string; address: string };
  items: Array<{ title: string; size: string; quantity: number; unitPrice: number }>;
  total: number;
  status: "payment_verification_pending" | "paid";
  trackingStatus?: "confirmed" | "order_packed" | "courier_successfully";
  payment: { method: string; status: string; payeeAddress: string };
  createdAt: string;
};

type ApiPayload = {
  error?: string;
  username?: string;
  enquiries?: Enquiry[];
  orders?: CustomerOrder[];
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Sri Mukuntha Silks" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Admin,
});

async function readPayload(response: Response): Promise<ApiPayload> {
  return (await response.json().catch(() => ({}))) as ApiPayload;
}

function Admin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [notice, setNotice] = useState("");

  const refreshEnquiries = async () => {
    const response = await fetch("/api/admin/enquiries", { credentials: "same-origin" });
    const payload = await readPayload(response);
    if (!response.ok) throw new Error(payload.error ?? "Could not load enquiries.");
    setEnquiries(payload.enquiries ?? []);
  };

  const refreshOrders = async () => {
    const response = await fetch("/api/admin/orders", { credentials: "same-origin" });
    const payload = await readPayload(response);
    if (!response.ok) throw new Error(payload.error ?? "Could not load orders.");
    setOrders(payload.orders ?? []);
  };

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const response = await fetch("/api/admin/session", { credentials: "same-origin" });
        const payload = await readPayload(response);
        if (!active) return;
        if (response.status === 401) {
          setSignedIn(false);
        } else if (!response.ok) {
          setNotice(payload.error ?? "Admin service is unavailable.");
        } else {
          setUsername(payload.username ?? "");
          setSignedIn(true);
          await Promise.all([refreshEnquiries(), refreshOrders()]);
        }
      } catch {
        if (active) setNotice("Could not reach the admin service. Please try again.");
      } finally {
        if (active) setChecking(false);
      }
    };
    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payload.error ?? "Admin sign-in failed.");
      setPassword("");
      setUsername(payload.username ?? username);
      setSignedIn(true);
      await Promise.all([refreshEnquiries(), refreshOrders()]);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Admin sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id: string, status: Enquiry["status"]) => {
    setNotice("");
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payload.error ?? "Could not update enquiry.");
      await refreshEnquiries();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update enquiry.");
    }
  };

  const deleteEnquiry = async (id: string) => {
    if (!window.confirm("Permanently delete this enquiry?")) return;
    setNotice("");
    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payload.error ?? "Could not delete enquiry.");
      setEnquiries((current) => current.filter((enquiry) => enquiry.id !== id));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not delete enquiry.");
    }
  };

  const markOrderPaid = async (orderId: string) => {
    setNotice("");
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payload.error ?? "Could not verify this payment.");
      await refreshOrders();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not verify this payment.");
    }
  };

  const updateOrderTracking = async (
    orderId: string,
    trackingStatus: "order_packed" | "courier_successfully",
  ) => {
    setNotice("");
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, trackingStatus }),
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payload.error ?? "Could not update order tracking.");
      await refreshOrders();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update order tracking.");
    }
  };

  const logout = async () => {
    setNotice("");
    try {
      const response = await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin",
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payload.error ?? "Could not sign out.");
      setSignedIn(false);
      setEnquiries([]);
      setOrders([]);
      setPassword("");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not sign out.");
    }
  };

  if (checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-maroon-deep text-cream">
        <p className="text-sm tracking-[0.2em] uppercase">Checking secure admin session…</p>
      </main>
    );
  }

  if (!signedIn) {
    return (
      <main className="grid min-h-screen place-items-center bg-maroon-deep px-5 py-12">
        <section className="w-full max-w-md rounded-3xl border border-gold/25 bg-cream p-8 shadow-luxe sm:p-10">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-maroon/10">
            <ShieldCheck className="h-7 w-7 text-maroon" />
          </div>
          <p className="mt-6 text-center text-[0.65rem] tracking-[0.35em] text-maroon/65 uppercase">
            Sri Mukuntha Silks
          </p>
          <h1 className="mt-2 text-center font-display text-3xl text-maroon">Admin Sign In</h1>
          <p className="mt-3 text-center text-sm text-muted-foreground">
            This secure area is only for authorised administrators.
          </p>
          {notice && (
            <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
              {notice}
            </p>
          )}
          <form onSubmit={login} className="mt-7 space-y-5">
            <label className="block">
              <span className="text-xs tracking-[0.18em] text-maroon uppercase">Username</span>
              <input
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs tracking-[0.18em] text-maroon uppercase">Password</span>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
              />
            </label>
            <button
              disabled={submitting}
              className="w-full rounded-full bg-royal py-3.5 text-xs tracking-[0.25em] text-cream uppercase transition-colors hover:bg-maroon-deep disabled:opacity-60"
            >
              {submitting ? "Signing in…" : "Sign in securely"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-gold/20 bg-royal text-cream">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-5 sm:px-8">
          <div>
            <p className="text-[0.6rem] tracking-[0.3em] text-gold uppercase">Sri Mukuntha Silks</p>
            <h1 className="mt-1 font-display text-2xl">Admin Dashboard</h1>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-xs tracking-widest hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-9 sm:px-8">
        <nav
          aria-label="Admin dashboard sections"
          className="sticky top-0 z-30 -mx-5 mb-6 grid grid-cols-2 gap-2 border-b border-border bg-background/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:flex sm:flex-wrap sm:justify-end sm:px-8"
        >
          <a
            href="#admin-sarees"
            className="rounded-full border border-maroon/20 px-3 py-2 text-center text-xs text-maroon hover:bg-secondary sm:px-4"
          >
            Sarees
          </a>
          <a
            href="#admin-orders"
            className="rounded-full border border-maroon/20 px-3 py-2 text-center text-xs text-maroon hover:bg-secondary sm:px-4"
          >
            Orders
          </a>
          <a
            href="#admin-enquiries"
            className="rounded-full border border-maroon/20 px-3 py-2 text-center text-xs text-maroon hover:bg-secondary sm:px-4"
          >
            Customer Enquiries
          </a>
          <a
            href="#admin-customers"
            className="rounded-full border border-maroon/20 px-3 py-2 text-center text-xs text-maroon hover:bg-secondary sm:px-4"
          >
            Registered Customers
          </a>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
              Signed in as {username}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {orders.length} order{orders.length === 1 ? "" : "s"} · {enquiries.length} saved
              enquir{enquiries.length === 1 ? "y" : "ies"}
            </p>
          </div>
          <button
            onClick={() =>
              void Promise.all([refreshOrders(), refreshEnquiries()]).catch((error: unknown) =>
                setNotice(error instanceof Error ? error.message : "Could not refresh dashboard."),
              )
            }
            className="flex items-center gap-2 rounded-full border border-maroon/25 px-4 py-2 text-xs text-maroon hover:bg-secondary"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>

        {notice && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {notice}
          </p>
        )}

        <CatalogManager />

        <section id="admin-orders" className="mt-9 scroll-mt-24">
          <h2 className="font-display text-3xl text-maroon">Orders</h2>
          {orders.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-border bg-card px-6 py-10 text-center shadow-soft">
              <p className="text-sm text-muted-foreground">No UPI orders have been placed yet.</p>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {orders.map((order) => {
                const paymentPending = order.status === "payment_verification_pending";
                const trackingStatus =
                  order.trackingStatus ?? (order.status === "paid" ? "confirmed" : undefined);
                const trackingLabel =
                  trackingStatus === "courier_successfully"
                    ? "Courier successful"
                    : trackingStatus === "order_packed"
                      ? "Order packed"
                      : "Order confirmed";
                return (
                  <article
                    key={order.orderId}
                    className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs tracking-[0.18em] text-maroon/65 uppercase">
                          Order {order.orderId}
                        </p>
                        <h3 className="mt-1 font-display text-2xl text-maroon">
                          {order.customer.name}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Placed {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-4 py-2 text-xs font-medium ${
                          paymentPending
                            ? "bg-amber-100 text-amber-900"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {paymentPending
                          ? "Payment Verification Pending"
                          : `Payment Successful · ${trackingLabel}`}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                      {order.customer.email && (
                        <a
                          href={`mailto:${order.customer.email}`}
                          className="flex items-center gap-2 text-maroon hover:text-gold"
                        >
                          <Mail className="h-4 w-4" /> {order.customer.email}
                        </a>
                      )}
                      <a
                        href={`tel:${order.customer.phone}`}
                        className="flex items-center gap-2 text-maroon hover:text-gold"
                      >
                        <Phone className="h-4 w-4" /> {order.customer.phone}
                      </a>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{order.customer.address}</p>

                    <ul className="mt-5 space-y-2 rounded-2xl bg-background p-4 text-sm">
                      {order.items.map((item, index) => (
                        <li
                          key={`${item.title}-${item.size}-${index}`}
                          className="flex justify-between gap-3"
                        >
                          <span>
                            {item.title} · {item.size} × {item.quantity}
                          </span>
                          <span>
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                              maximumFractionDigits: 0,
                            }).format(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-display text-2xl text-maroon">
                          {new Intl.NumberFormat("en-IN", {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 0,
                          }).format(order.total)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          UPI · {order.payment.payeeAddress}
                        </p>
                      </div>
                      {paymentPending ? (
                        <button
                          onClick={() => void markOrderPaid(order.orderId)}
                          className="flex items-center gap-2 rounded-full bg-green-800 px-6 py-3 text-xs tracking-[0.16em] text-white uppercase transition-colors hover:bg-green-900"
                        >
                          <BadgeCheck className="h-4 w-4" /> Mark Paid &amp; Confirm Order
                        </button>
                      ) : trackingStatus === "confirmed" ? (
                        <button
                          onClick={() => void updateOrderTracking(order.orderId, "order_packed")}
                          className="flex items-center gap-2 rounded-full bg-maroon px-6 py-3 text-xs tracking-[0.16em] text-white uppercase transition-colors hover:bg-maroon-deep"
                        >
                          <PackageCheck className="h-4 w-4" /> Mark Order Packed
                        </button>
                      ) : trackingStatus === "order_packed" ? (
                        <button
                          onClick={() =>
                            void updateOrderTracking(order.orderId, "courier_successfully")
                          }
                          className="flex items-center gap-2 rounded-full bg-maroon px-6 py-3 text-xs tracking-[0.16em] text-white uppercase transition-colors hover:bg-maroon-deep"
                        >
                          <Truck className="h-4 w-4" /> Mark Courier Successful
                        </button>
                      ) : (
                        <span className="flex items-center gap-2 text-sm font-medium text-green-800">
                          <BadgeCheck className="h-5 w-5" /> Fulfillment complete
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <CustomerDirectory />

        <section id="admin-enquiries" className="mt-12 scroll-mt-24">
          <h2 className="font-display text-3xl text-maroon">Customer Enquiries</h2>
          {enquiries.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-border bg-card px-6 py-16 text-center shadow-soft">
              <MessageSquare className="mx-auto h-9 w-9 text-maroon/60" />
              <h3 className="mt-4 font-display text-2xl text-maroon">No enquiries yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                New customer messages will appear here after they are saved.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-5">
              {enquiries.map((enquiry) => (
                <article
                  key={enquiry.id}
                  className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl text-maroon">{enquiry.name}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Received {new Date(enquiry.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="sr-only" htmlFor={`status-${enquiry.id}`}>
                        Enquiry status
                      </label>
                      <select
                        id={`status-${enquiry.id}`}
                        value={enquiry.status}
                        onChange={(event) =>
                          void updateStatus(enquiry.id, event.target.value as Enquiry["status"])
                        }
                        className="rounded-full border border-border bg-background px-4 py-2 text-xs text-maroon"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        aria-label={`Delete enquiry from ${enquiry.name}`}
                        onClick={() => void deleteEnquiry(enquiry.id)}
                        className="grid h-9 w-9 place-items-center rounded-full border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <a
                      href={`mailto:${enquiry.email}`}
                      className="flex items-center gap-2 text-maroon hover:text-gold"
                    >
                      <Mail className="h-4 w-4" /> {enquiry.email}
                    </a>
                    <a
                      href={`tel:${enquiry.phone}`}
                      className="flex items-center gap-2 text-maroon hover:text-gold"
                    >
                      <Phone className="h-4 w-4" /> {enquiry.phone}
                    </a>
                  </div>
                  <p className="mt-5 whitespace-pre-wrap rounded-2xl bg-background p-4 text-sm leading-relaxed text-foreground">
                    {enquiry.message}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
