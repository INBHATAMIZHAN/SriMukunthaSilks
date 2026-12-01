import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import paymentQr from "@/assets/QR.jpeg";
import { priceOf } from "@/data/catalog";
import { inr } from "@/data/sarees";
import { useStore } from "@/lib/store";
import { useCustomer } from "@/lib/customer-context";
import { useCatalog } from "@/lib/catalog-context";

type CheckoutFields = {
  name: string;
  email: string;
  phone: string;
  pin: string;
  address: string;
  city: string;
  state: string;
};

type Quote = {
  mrp: number;
  subtotal: number;
  productDiscount: number;
  firstOrderDiscount: number;
  bulkDiscount: number;
  couponDiscount: number;
  shipping: number;
  total: number;
  items: Array<{ id: string; title: string; size: string; quantity: number; unitPrice: number }>;
};

type PendingPayment = {
  orderId: string;
  amount: number;
  status: "payment_verification_pending";
  upiId: string;
  upiUrl: string;
};

type ApiResponse = {
  error?: string;
  quote?: Quote;
  orderId?: string;
  amount?: number;
  status?: PendingPayment["status"];
  upiId?: string;
  upiUrl?: string;
};

const PENDING_PAYMENT_KEY = "sms-pending-upi-payment";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Sri Mukuntha Silks" }] }),
  component: Checkout,
});

async function readResponse(response: Response): Promise<ApiResponse> {
  return (await response.json().catch(() => ({}))) as ApiResponse;
}

function Checkout() {
  const { cart, coupon, clearCart } = useStore();
  const { customer, loading: customerLoading, updateAddress } = useCustomer();
  const { sarees } = useCatalog();
  const [fields, setFields] = useState<CheckoutFields>({
    name: "",
    email: "",
    phone: "",
    pin: "",
    address: "",
    city: "",
    state: "Tamil Nadu",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteKey, setQuoteKey] = useState("");
  const [pendingPayment, setPendingPayment] = useState<PendingPayment | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);

  const currentQuoteKey = JSON.stringify({
    customerId: customer?.id,
    delivery: {
      pin: fields.pin,
      address: fields.address,
      city: fields.city,
      state: fields.state,
    },
    items: cart.map(({ id, size, qty }) => ({ id, size, qty })),
    coupon,
  });
  const quoteIsCurrent = quote !== null && quoteKey === currentQuoteKey;

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(PENDING_PAYMENT_KEY);
      if (saved) setPendingPayment(JSON.parse(saved) as PendingPayment);
    } catch {
      sessionStorage.removeItem(PENDING_PAYMENT_KEY);
    }
  }, []);

  useEffect(() => {
    if (customer) {
      setFields({
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        pin: customer.pin,
        address: customer.address,
        city: customer.city,
        state: customer.state,
      });
      setEditingAddress(false);
    }
  }, [customer]);

  useEffect(() => {
    if (!customerLoading && !customer) {
      void window.location.replace("/login?redirect=%2Fcheckout");
    }
  }, [customer, customerLoading]);

  const setField =
    (key: keyof CheckoutFields) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFields((current) => ({ ...current, [key]: event.target.value }));
      setQuote(null);
      setQuoteKey("");
    };

  const checkoutRequest = () => ({
    customer: {
      ...fields,
      name: fields.name.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      pin: fields.pin.trim(),
      address: fields.address.trim(),
      city: fields.city.trim(),
      state: fields.state.trim(),
    },
    items: cart.map(({ id, size, qty }) => ({ id, size, qty })),
    ...(coupon ? { coupon } : {}),
  });

  const validateFields = () => {
    const nextErrors: Record<string, string> = {};
    if (fields.name.trim().length < 2) nextErrors["name"] = "Your account name is missing";
    if (!/^[1-9]\d{5}$/.test(fields.pin.trim())) nextErrors["pin"] = "Enter a valid 6-digit PIN";
    if (fields.address.trim().length < 6) nextErrors["address"] = "Enter your full address";
    if (!fields.city.trim()) nextErrors["city"] = "Enter your city";
    if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
      nextErrors["email"] = "Enter a valid email address";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pendingPayment) return;
    if (!validateFields()) {
      setNotice("Please fix the highlighted details before continuing.");
      return;
    }

    setBusy(true);
    setNotice("");
    try {
      if (!quoteIsCurrent) {
        const response = await fetch("/api/orders/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(checkoutRequest()),
        });
        const payload = await readResponse(response);
        if (!response.ok || !payload.quote) {
          throw new Error(payload.error ?? "Could not calculate your order total.");
        }
        setQuote(payload.quote);
        setQuoteKey(currentQuoteKey);
        return;
      }

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkoutRequest()),
      });
      const payload = await readResponse(response);
      if (
        !response.ok ||
        !payload.orderId ||
        typeof payload.amount !== "number" ||
        !payload.upiId ||
        !payload.upiUrl
      ) {
        throw new Error(payload.error ?? "Could not create your UPI order.");
      }

      const pending: PendingPayment = {
        orderId: payload.orderId,
        amount: payload.amount,
        status: "payment_verification_pending",
        upiId: payload.upiId,
        upiUrl: payload.upiUrl,
      };
      sessionStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify(pending));
      setPendingPayment(pending);
      clearCart();
      window.location.href = pending.upiUrl;
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (customerLoading || !customer) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-background px-5 pt-28 text-sm text-muted-foreground">
        Checking your account…
      </main>
    );
  }

  if (pendingPayment) {
    return (
      <main className="min-h-[70vh] bg-background px-5 pt-36 pb-24">
        <section className="mx-auto max-w-2xl rounded-3xl border border-gold/25 bg-card p-7 text-center shadow-luxe sm:p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-gold" />
          <p className="mt-5 text-[0.65rem] tracking-[0.3em] text-maroon/65 uppercase">
            Order {pendingPayment.orderId}
          </p>
          <h1 className="mt-3 font-display text-4xl text-maroon">Payment Verification Pending</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Your order has been saved. Complete the UPI payment, then return here. We’ll confirm the
            order after our team verifies the payment.
          </p>
          <p className="mt-7 font-display text-4xl text-maroon">{inr(pendingPayment.amount)}</p>
          <img
            src={paymentQr}
            alt="Sri Mukuntha Silks UPI payment QR code"
            className="mx-auto mt-5 h-48 w-48 rounded-2xl border border-border bg-white object-contain p-2"
            width={192}
            height={192}
          />
          <p className="mt-2 text-sm text-muted-foreground">Pay to {pendingPayment.upiId}</p>
          <a
            href={pendingPayment.upiUrl}
            className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-gilded px-8 py-3.5 text-xs font-medium tracking-[0.2em] text-maroon-deep uppercase shadow-luxe"
          >
            Pay {inr(pendingPayment.amount)} via UPI <ExternalLink className="h-4 w-4" />
          </a>
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-maroon" />
            Your order will be confirmed only after admin payment verification.
          </p>
          <Link
            to="/account"
            className="mt-8 inline-block text-xs tracking-[0.2em] text-maroon underline uppercase"
          >
            Track this order
          </Link>
        </section>
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-[70vh] bg-background pt-40 text-center">
        <h1 className="font-display text-3xl text-maroon">Nothing to checkout</h1>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-full bg-maroon px-8 py-3.5 text-xs tracking-[0.25em] text-cream uppercase"
        >
          Shop sarees
        </Link>
      </main>
    );
  }

  const addressField = (key: "pin" | "city" | "state", label: string) => (
    <label className="block">
      <span className="mb-1 block text-[0.65rem] tracking-[0.25em] text-maroon uppercase">
        {label}
      </span>
      <input
        type="text"
        inputMode={key === "pin" ? "numeric" : undefined}
        maxLength={key === "pin" ? 6 : undefined}
        readOnly={!editingAddress}
        value={fields[key]}
        onChange={setField(key)}
        className={`w-full rounded-xl border bg-background px-4 py-3 text-sm read-only:text-muted-foreground focus:outline-none ${
          errors[key] ? "border-red-500" : "border-border"
        }`}
      />
      {errors[key] && <span className="text-xs text-red-600">{errors[key]}</span>}
    </label>
  );

  return (
    <main className="bg-background pt-28 pb-28 lg:pb-24">
      <form onSubmit={handleSubmit} className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <h1 className="font-display text-4xl text-maroon">Checkout</h1>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            <section className="rounded-2xl bg-card p-6 shadow-soft">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-maroon">Delivery details</h2>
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
              <div className="mt-4 rounded-xl bg-background px-4 py-3 text-sm">
                <p className="font-medium text-maroon">{customer.name}</p>
                <p className="mt-1 text-muted-foreground">{customer.phone}</p>
                {customer.email && <p className="mt-1 text-muted-foreground">{customer.email}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-[0.65rem] tracking-[0.25em] text-maroon uppercase">
                    Delivery address
                  </span>
                  <textarea
                    readOnly={!editingAddress}
                    value={fields.address}
                    onChange={setField("address")}
                    rows={2}
                    className={`w-full rounded-xl border bg-background px-4 py-3 text-sm read-only:text-muted-foreground focus:outline-none ${
                      errors["address"] ? "border-red-500" : "border-border"
                    }`}
                  />
                  {errors["address"] && (
                    <span className="text-xs text-red-600">{errors["address"]}</span>
                  )}
                </label>
                {addressField("city", "City")}
                {addressField("state", "State")}
                {addressField("pin", "PIN code")}
              </div>
              {editingAddress && (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setBusy(true);
                      setNotice("");
                      void updateAddress({
                        address: fields.address.trim(),
                        city: fields.city.trim(),
                        state: fields.state.trim(),
                        pin: fields.pin.trim(),
                      })
                        .then(() => {
                          setEditingAddress(false);
                          setQuote(null);
                          setNotice("Saved delivery address updated.");
                        })
                        .catch((error: unknown) =>
                          setNotice(
                            error instanceof Error ? error.message : "Could not save your address.",
                          ),
                        )
                        .finally(() => setBusy(false));
                    }}
                    className="rounded-full bg-maroon px-5 py-2.5 text-xs tracking-widest text-cream uppercase disabled:opacity-60"
                  >
                    Save address to account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFields((current) => ({
                        ...current,
                        address: customer.address,
                        city: customer.city,
                        state: customer.state,
                        pin: customer.pin,
                      }));
                      setEditingAddress(false);
                      setQuote(null);
                    }}
                    className="rounded-full border border-border px-5 py-2.5 text-xs tracking-widest text-maroon uppercase"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin className="h-4 w-4" />
                Your saved address is filled automatically. You can edit it for this order or save
                it to your account.
              </p>
            </section>

            <section className="rounded-2xl bg-card p-6 shadow-soft">
              <h2 className="mb-3 font-display text-2xl text-maroon">Pay via UPI</h2>
              <div className="rounded-xl border border-maroon/15 bg-background px-4 py-4">
                <p className="font-medium text-maroon">
                  Google Pay · PhonePe · Paytm · any UPI app
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your UPI app opens with the verified order amount and payee details.
                </p>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Your order stays pending until our team verifies your payment.
              </p>
            </section>
          </div>

          <aside className="h-fit space-y-5 rounded-2xl bg-card p-6 shadow-soft lg:sticky lg:top-28">
            <h2 className="font-display text-2xl text-maroon">Order summary</h2>
            <ul className="space-y-2 text-xs">
              {cart.map((line) => {
                const saree = sarees.find((item) => item.id === line.id);
                return (
                  saree && (
                    <li key={line.id + line.size} className="flex justify-between gap-3">
                      <span className="line-clamp-1">
                        {saree.title} · {line.size} × {line.qty}
                      </span>
                      <span>{inr(priceOf(saree) * line.qty)}</span>
                    </li>
                  )
                );
              })}
            </ul>

            {quoteIsCurrent && quote ? (
              <dl className="space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between">
                  <dt>Price (MRP)</dt>
                  <dd>{inr(quote.mrp)}</dd>
                </div>
                {quote.productDiscount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <dt>Saree discounts</dt>
                    <dd>− {inr(quote.productDiscount)}</dd>
                  </div>
                )}
                {quote.firstOrderDiscount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <dt>First order offer</dt>
                    <dd>− {inr(quote.firstOrderDiscount)}</dd>
                  </div>
                )}
                {quote.bulkDiscount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <dt>3+ sarees offer</dt>
                    <dd>− {inr(quote.bulkDiscount)}</dd>
                  </div>
                )}
                {quote.couponDiscount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <dt>Website code 0849</dt>
                    <dd>− {inr(quote.couponDiscount)}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt>Delivery</dt>
                  <dd>{quote.shipping ? inr(quote.shipping) : "Free"}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-3 font-display text-2xl text-maroon">
                  <dt>Final amount</dt>
                  <dd>{inr(quote.total)}</dd>
                </div>
              </dl>
            ) : (
              <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                Enter your details, then calculate the final amount. Offers and delivery are
                verified against the current order before payment.
              </p>
            )}

            {notice && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
                {notice}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-gilded py-3.5 text-[0.7rem] font-medium tracking-[0.22em] text-maroon-deep uppercase shadow-luxe disabled:cursor-wait disabled:opacity-60"
            >
              {busy
                ? quoteIsCurrent
                  ? "Preparing UPI payment…"
                  : "Calculating total…"
                : quoteIsCurrent && quote
                  ? `Pay ${inr(quote.total)} via UPI`
                  : "Calculate final total"}
            </button>
          </aside>
        </div>
      </form>
    </main>
  );
}
