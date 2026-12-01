import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, LockKeyhole, ShoppingBag, UserRound } from "lucide-react";
import { useCustomer, type CustomerRegistration } from "@/lib/customer-context";

type LoginSearch = { redirect?: string };

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    ...(typeof search["redirect"] === "string" ? { redirect: search["redirect"] } : {}),
  }),
  head: () => ({ meta: [{ title: "Customer Sign In — Sri Mukuntha Silks" }] }),
  component: CustomerLogin,
});

function safeRedirect(path: string | undefined) {
  if (
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\") ||
    path.startsWith("/api/")
  ) {
    return "/account";
  }
  return path;
}

function CustomerLogin() {
  const { redirect } = Route.useSearch();
  const { customer, loading, login, register } = useCustomer();
  const [mode, setMode] = useState<"sign-in" | "register">("sign-in");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [details, setDetails] = useState<Omit<CustomerRegistration, "password" | "phone">>({
    name: "",
    email: "",
    address: "",
    city: "",
    state: "Tamil Nadu",
    pin: "",
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const destination = safeRedirect(redirect);

  useEffect(() => {
    if (!loading && customer) window.location.replace(destination);
  }, [customer, destination, loading]);

  const updateDetail = (key: keyof typeof details, value: string) => {
    setDetails((current) => ({ ...current, [key]: value }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    if (mode === "register" && password !== confirmPassword) {
      setNotice("Your passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "sign-in") {
        await login(phone, password);
      } else {
        await register({ ...details, phone, password });
      }
      window.location.assign(destination);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "We could not sign you in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-[75vh] bg-background px-5 pt-32 pb-24">
      <section className="mx-auto max-w-xl rounded-3xl border border-gold/20 bg-card p-6 shadow-luxe sm:p-10">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs text-maroon/75 hover:text-maroon"
        >
          <ArrowLeft className="h-4 w-4" /> Back to collections
        </Link>
        <div className="mx-auto mt-5 grid h-14 w-14 place-items-center rounded-full bg-secondary text-maroon">
          {mode === "sign-in" ? (
            <LockKeyhole className="h-6 w-6" />
          ) : (
            <UserRound className="h-6 w-6" />
          )}
        </div>
        <p className="mt-5 text-center text-[0.6rem] tracking-[0.32em] text-maroon/60 uppercase">
          Sri Mukuntha Silks
        </p>
        <h1 className="mt-2 text-center font-display text-3xl text-maroon">
          {mode === "sign-in" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Sign in to shop online and keep track of your orders.
        </p>

        <div className="mt-7 grid grid-cols-2 rounded-full bg-secondary p-1">
          {(["sign-in", "register"] as const).map((nextMode) => (
            <button
              key={nextMode}
              type="button"
              onClick={() => {
                setMode(nextMode);
                setNotice("");
              }}
              className={`rounded-full py-2.5 text-xs tracking-[0.12em] uppercase transition-colors ${
                mode === nextMode ? "bg-maroon text-cream shadow-soft" : "text-maroon/70"
              }`}
            >
              {nextMode === "sign-in" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        {notice && (
          <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
            {notice}
          </p>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "register" && (
            <>
              <label className="block">
                <span className="mb-1 block text-xs text-maroon">Your name</span>
                <input
                  required
                  autoComplete="name"
                  value={details.name}
                  onChange={(event) => updateDetail("name", event.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs text-maroon">Email (optional)</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={details.email}
                  onChange={(event) => updateDetail("email", event.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                />
              </label>
            </>
          )}

          <label className="block">
            <span className="mb-1 block text-xs text-maroon">Mobile number</span>
            <input
              required
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
            />
          </label>

          {mode === "register" && (
            <>
              <label className="block">
                <span className="mb-1 block text-xs text-maroon">Delivery address</span>
                <textarea
                  required
                  autoComplete="street-address"
                  rows={2}
                  value={details.address}
                  onChange={(event) => updateDetail("address", event.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs text-maroon">City</span>
                  <input
                    required
                    autoComplete="address-level2"
                    value={details.city}
                    onChange={(event) => updateDetail("city", event.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-maroon">State</span>
                  <input
                    required
                    autoComplete="address-level1"
                    value={details.state}
                    onChange={(event) => updateDetail("state", event.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs text-maroon">PIN code</span>
                <input
                  required
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={details.pin}
                  onChange={(event) =>
                    updateDetail("pin", event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                />
              </label>
            </>
          )}

          <label className="block">
            <span className="mb-1 block text-xs text-maroon">Password</span>
            <input
              required
              type="password"
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              minLength={mode === "register" ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
            />
            {mode === "register" && (
              <span className="mt-1 block text-xs text-muted-foreground">
                Use at least 8 characters.
              </span>
            )}
          </label>

          {mode === "register" && (
            <label className="block">
              <span className="mb-1 block text-xs text-maroon">Confirm password</span>
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={busy || loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gilded py-3.5 text-xs font-medium tracking-[0.2em] text-maroon-deep uppercase shadow-luxe transition-colors hover:bg-gold disabled:opacity-60"
          >
            <ShoppingBag className="h-4 w-4" />
            {busy
              ? "Please wait…"
              : mode === "sign-in"
                ? "Sign in and continue"
                : "Create account and continue"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Your account stays signed in on this device until you sign out.
        </p>
      </section>
    </main>
  );
}
