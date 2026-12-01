import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  LogOut,
  MapPin,
  PackageCheck,
  RefreshCw,
  Truck,
  UserRound,
} from "lucide-react";
import { useCustomer, type DeliveryAddress } from "@/lib/customer-context";

type CustomerOrder = {
  orderId: string;
  items: Array<{ title: string; size: string; quantity: number; unitPrice: number }>;
  total: number;
  status: "payment_verification_pending" | "paid";
  trackingStatus: "confirmed" | "order_packed" | "courier_successfully" | null;
  createdAt: string;
};

type AccountResponse = { orders?: CustomerOrder[]; error?: string };

const trackingSteps = [
  { id: "confirmed", label: "Order confirmed", icon: BadgeCheck },
  { id: "order_packed", label: "Order packed", icon: PackageCheck },
  { id: "courier_successfully", label: "Courier successful", icon: Truck },
] as const;

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "Your Account — Sri Mukuntha Silks" }] }),
  component: CustomerAccount,
});

function inr(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

async function readResponse(response: Response): Promise<AccountResponse> {
  return (await response.json().catch(() => ({}))) as AccountResponse;
}

function CustomerAccount() {
  const { customer, loading, updateAddress, logout } = useCustomer();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [editingAddress, setEditingAddress] = useState(false);
  const [address, setAddress] = useState<DeliveryAddress>({
    address: "",
    city: "",
    state: "",
    pin: "",
  });

  useEffect(() => {
    if (customer) {
      setAddress({
        address: customer.address,
        city: customer.city,
        state: customer.state,
        pin: customer.pin,
      });
    }
  }, [customer]);

  const refreshOrders = useCallback(async () => {
    const response = await fetch("/api/customer/orders", { credentials: "same-origin" });
    const payload = await readResponse(response);
    if (!response.ok) throw new Error(payload.error ?? "Could not load your orders.");
    setOrders(payload.orders ?? []);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!customer) {
      void navigate({ to: "/login", search: { redirect: "/account" }, replace: true });
      return;
    }
    let active = true;
    void refreshOrders()
      .catch((error: unknown) => {
        if (active)
          setNotice(error instanceof Error ? error.message : "Could not load your orders.");
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [customer, loading, navigate, refreshOrders]);

  const saveAddress = async () => {
    setBusy(true);
    setNotice("");
    try {
      await updateAddress(address);
      setEditingAddress(false);
      setNotice("Your saved delivery address has been updated.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not update your address.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setNotice("");
    try {
      await logout();
      await navigate({ to: "/shop" });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !customer) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-background px-5 pt-28 text-sm text-muted-foreground">
        Checking your account…
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-background px-4 pt-32 pb-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[0.6rem] tracking-[0.3em] text-maroon/60 uppercase">
              Your Sri Mukuntha account
            </p>
            <h1 className="mt-2 font-display text-4xl text-maroon">Hello, {customer.name}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{customer.phone}</p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void signOut()}
            className="flex items-center gap-2 rounded-full border border-maroon/25 px-5 py-2.5 text-xs tracking-widest text-maroon uppercase hover:bg-secondary disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>

        {notice && (
          <p role="status" className="mt-5 rounded-xl bg-secondary px-4 py-3 text-sm text-maroon">
            {notice}
          </p>
        )}

        <section className="mt-8 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="flex items-center gap-2 font-display text-2xl text-maroon">
              <MapPin className="h-5 w-5" /> Saved delivery address
            </h2>
            {!editingAddress && (
              <button
                type="button"
                onClick={() => setEditingAddress(true)}
                className="rounded-full border border-maroon/25 px-4 py-2 text-xs tracking-widest text-maroon uppercase hover:bg-secondary"
              >
                Edit Address
              </button>
            )}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs text-muted-foreground">Address</span>
              <textarea
                rows={2}
                readOnly={!editingAddress}
                value={address.address}
                onChange={(event) =>
                  setAddress((current) => ({ ...current, address: event.target.value }))
                }
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm read-only:text-muted-foreground focus:border-gold focus:outline-none"
              />
            </label>
            {(
              [
                ["city", "City"],
                ["state", "State"],
                ["pin", "PIN code"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className={key === "pin" ? "sm:col-span-2" : ""}>
                <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
                <input
                  readOnly={!editingAddress}
                  inputMode={key === "pin" ? "numeric" : undefined}
                  maxLength={key === "pin" ? 6 : undefined}
                  value={address[key]}
                  onChange={(event) =>
                    setAddress((current) => ({
                      ...current,
                      [key]:
                        key === "pin"
                          ? event.target.value.replace(/\D/g, "").slice(0, 6)
                          : event.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm read-only:text-muted-foreground focus:border-gold focus:outline-none"
                />
              </label>
            ))}
          </div>
          {editingAddress && (
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => void saveAddress()}
                className="rounded-full bg-maroon px-5 py-2.5 text-xs tracking-widest text-cream uppercase disabled:opacity-60"
              >
                Save Address
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddress({
                    address: customer.address,
                    city: customer.city,
                    state: customer.state,
                    pin: customer.pin,
                  });
                  setEditingAddress(false);
                }}
                className="rounded-full border border-border px-5 py-2.5 text-xs tracking-widest text-maroon uppercase"
              >
                Cancel
              </button>
            </div>
          )}
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-3xl text-maroon">My orders</h2>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setBusy(true);
                setNotice("");
                void refreshOrders()
                  .catch((error: unknown) =>
                    setNotice(
                      error instanceof Error ? error.message : "Could not refresh your orders.",
                    ),
                  )
                  .finally(() => setBusy(false));
              }}
              className="flex items-center gap-2 rounded-full border border-maroon/25 px-4 py-2 text-xs text-maroon hover:bg-secondary disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
          </div>
          {orders.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-soft">
              <UserRound className="mx-auto h-8 w-8 text-maroon/60" />
              <p className="mt-3 text-sm text-muted-foreground">
                Your orders and delivery updates will appear here.
              </p>
              <Link
                to="/shop"
                className="mt-5 inline-block rounded-full bg-gilded px-6 py-3 text-xs tracking-widest text-maroon-deep uppercase"
              >
                Explore collections
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-5">
              {orders.map((order) => {
                const paymentPending = order.status === "payment_verification_pending";
                const activeStep = trackingSteps.findIndex(
                  (step) => step.id === order.trackingStatus,
                );
                return (
                  <article
                    key={order.orderId}
                    className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-7"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs tracking-[0.15em] text-maroon/65 uppercase">
                          Order {order.orderId}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Placed {new Date(order.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-4 py-2 text-xs font-medium ${
                          paymentPending
                            ? "bg-amber-100 text-amber-900"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {paymentPending ? "Payment verification pending" : "Payment successful"}
                      </span>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm">
                      {order.items.map((item, index) => (
                        <li
                          key={`${item.title}-${item.size}-${index}`}
                          className="flex justify-between gap-3"
                        >
                          <span>
                            {item.title} · {item.size} × {item.quantity}
                          </span>
                          <span>{inr(item.unitPrice * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 border-t border-border pt-3 font-display text-2xl text-maroon">
                      Order total · {inr(order.total)}
                    </p>
                    {paymentPending ? (
                      <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                        Our team will update your order here after verifying the UPI payment.
                      </p>
                    ) : (
                      <ol className="mt-6 grid gap-3 sm:grid-cols-3">
                        {trackingSteps.map(({ id, label, icon: Icon }, index) => {
                          const complete = activeStep >= index;
                          return (
                            <li
                              key={id}
                              className={`rounded-2xl border px-4 py-4 ${
                                complete
                                  ? "border-green-700/30 bg-green-50 text-green-900"
                                  : "border-border text-muted-foreground"
                              }`}
                            >
                              <Icon className={`h-5 w-5 ${complete ? "text-green-700" : ""}`} />
                              <p className="mt-2 text-xs font-medium">{label}</p>
                              {activeStep === index && (
                                <span className="mt-1 block text-[0.6rem] uppercase">
                                  Current status
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
