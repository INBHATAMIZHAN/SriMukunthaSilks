import { useEffect, useState } from "react";
import { Mail, Phone, Users } from "lucide-react";

type Customer = {
  id: string;
  name: string;
  email?: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  createdAt: string;
};

type Payload = { customers?: Customer[]; error?: string };

async function readPayload(response: Response): Promise<Payload> {
  return (await response.json().catch(() => ({}))) as Payload;
}

export function CustomerDirectory() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void fetch("/api/admin/customers", { credentials: "same-origin" })
      .then(async (response) => {
        const payload = await readPayload(response);
        if (!response.ok) throw new Error(payload.error ?? "Could not load customer accounts.");
        if (active) setCustomers(payload.customers ?? []);
      })
      .catch((error: unknown) => {
        if (active)
          setNotice(error instanceof Error ? error.message : "Could not load customer accounts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="admin-customers" className="mt-12 scroll-mt-24">
      <div className="flex items-center gap-3">
        <Users className="h-6 w-6 text-maroon" />
        <h2 className="font-display text-3xl text-maroon">Registered Customers</h2>
      </div>
      {notice && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {notice}
        </p>
      )}
      {loading ? (
        <p className="mt-5 text-sm text-muted-foreground">Loading customer accounts…</p>
      ) : customers.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-border bg-card px-6 py-10 text-center shadow-soft">
          <p className="text-sm text-muted-foreground">No customer accounts have registered yet.</p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {customers.map((customer) => (
            <article
              key={customer.id}
              className="rounded-3xl border border-border bg-card p-5 shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl text-maroon">{customer.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Joined {new Date(customer.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a
                  href={`tel:${customer.phone}`}
                  className="flex items-center gap-2 text-maroon hover:text-gold"
                >
                  <Phone className="h-4 w-4" /> {customer.phone}
                </a>
                {customer.email && (
                  <a
                    href={`mailto:${customer.email}`}
                    className="flex items-center gap-2 text-maroon hover:text-gold"
                  >
                    <Mail className="h-4 w-4" /> {customer.email}
                  </a>
                )}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {customer.address}, {customer.city}, {customer.state} — {customer.pin}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
