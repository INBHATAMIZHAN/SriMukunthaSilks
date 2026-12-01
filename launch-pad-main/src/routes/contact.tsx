import { createFileRoute } from "@tanstack/react-router";
import { Building2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { useState, type FormEvent } from "react";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>) => ({
    product: typeof search["product"] === "string" ? search["product"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Contact — Sri Mukuntha Silks" },
      {
        name: "description",
        content:
          "Visit our Elampillai branch, call, WhatsApp or write to Sri Mukuntha Silks for saree enquiries.",
      },
      { property: "og:title", content: "Contact — Sri Mukuntha Silks" },
      { property: "og:description", content: "Reach Sri Mukuntha Silks in Elampillai, Salem." },
    ],
  }),
  component: Contact,
});

const MAP_LINK = "https://maps.app.goo.gl/LZ3NsJ9oNxcBfq6t7?g_st=ac";
const MAP_EMBED =
  "https://www.google.com/maps?q=Sri%20Mukuntha%20Silks%20Edaganasalai%20Tamil%20Nadu%20637502&output=embed";

const details = [
  {
    icon: MapPin,
    label: "Branch",
    value: "Chinnappampatty Main Road, Mottur, Elampillai – 637502, Salem Dt., Tamil Nadu.",
  },
  { icon: Building2, label: "Head Office (H.O.)", value: "Meyyanur, Edanganasalai." },
  { icon: Phone, label: "Phone", value: "+91 91508 55305", href: "tel:+919150855305" },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "+91 91508 55305",
    href: "https://wa.me/919150855305",
  },
  {
    icon: Mail,
    label: "Email",
    value: "care@srimukunthasilks.com",
    href: "mailto:care@srimukunthasilks.com",
  },
];

function Contact() {
  const { product: productId } = Route.useSearch();
  const { sarees } = useCatalog();
  const product = productId ? sarees.find((saree) => saree.id === productId) : undefined;
  const [sending, setSending] = useState(false);

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSending(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.get("name"),
          email: values.get("email"),
          phone: values.get("phone"),
          message: values.get("message"),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "We couldn't send your enquiry. Please try again.");
      }
      form.reset();
      toast.success("Thank you — your enquiry has been received. Our team will be in touch.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "We couldn't send your enquiry. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="bg-background pt-32 pb-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center">
          <p className="text-[0.65rem] tracking-[0.5em] text-maroon/60 uppercase">
            We're Listening
          </p>
          <h1 className="mt-4 font-display text-5xl text-maroon">Contact Us</h1>
          <div className="rule-gold mx-auto mt-6 w-40" />
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            {details.map((d) => (
              <div
                key={d.label}
                className="flex gap-5 rounded-3xl border border-border bg-card p-6 shadow-soft"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon/8">
                  <d.icon className="h-4.5 w-4.5 text-maroon" />
                </span>
                <div>
                  <p className="text-[0.6rem] tracking-[0.3em] text-maroon/60 uppercase">
                    {d.label}
                  </p>
                  {"href" in d && d.href ? (
                    <a
                      href={d.href}
                      target={d.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="mt-1.5 block text-sm text-foreground hover:text-gold"
                    >
                      {d.value}
                    </a>
                  ) : (
                    <p className="mt-1.5 text-sm text-foreground">{d.value}</p>
                  )}
                </div>
              </div>
            ))}
            <div className="overflow-hidden rounded-3xl shadow-soft">
              <iframe
                title="Sri Mukuntha Silks location"
                src={MAP_EMBED}
                loading="lazy"
                className="h-72 w-full border-0"
              />
              <a
                href={MAP_LINK}
                target="_blank"
                rel="noreferrer"
                className="block bg-royal py-3 text-center text-[0.65rem] tracking-[0.3em] text-cream uppercase hover:text-gold"
              >
                Open in Google Maps · Get Directions
              </a>
            </div>
          </div>

          <form
            onSubmit={submitEnquiry}
            className="h-fit rounded-3xl border border-border bg-card p-8 shadow-soft"
          >
            <h2 className="font-display text-3xl text-maroon">Send an Enquiry</h2>
            {product && (
              <div className="mt-4 rounded-2xl bg-secondary px-4 py-3">
                <p className="text-[0.6rem] tracking-[0.25em] text-maroon/70 uppercase">
                  Enquiring about
                </p>
                <p className="mt-1 font-display text-lg text-maroon">{product.title}</p>
              </div>
            )}
            <div className="mt-7 space-y-5">
              {[
                { name: "name", label: "Full Name", type: "text" },
                { name: "email", label: "Email", type: "email" },
                { name: "phone", label: "Phone", type: "tel" },
              ].map((f) => (
                <div key={f.name}>
                  <label
                    htmlFor={f.name}
                    className="text-[0.6rem] tracking-[0.3em] text-maroon/70 uppercase"
                  >
                    {f.label}
                  </label>
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type}
                    required
                    maxLength={120}
                    className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
              ))}
              <div>
                <label
                  htmlFor="message"
                  className="text-[0.6rem] tracking-[0.3em] text-maroon/70 uppercase"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  maxLength={1000}
                  defaultValue={
                    product
                      ? `I'm interested in the ${product.title}. Please share more details.`
                      : undefined
                  }
                  className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                />
              </div>
              <button
                disabled={sending}
                className="w-full rounded-full bg-royal py-3.5 text-[0.7rem] tracking-[0.3em] text-cream uppercase transition-transform duration-300 hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60"
              >
                {sending ? "Sending…" : "Send Enquiry"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
