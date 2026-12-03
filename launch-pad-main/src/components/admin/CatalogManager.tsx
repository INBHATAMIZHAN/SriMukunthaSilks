import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import type { Saree } from "@/data/sarees";
import { useCatalog } from "@/lib/catalog-context";

type CatalogPayload = {
  error?: string;
  sarees?: Saree[];
  saree?: Saree;
  images?: string[];
  deleted?: boolean;
};

type ProductForm = {
  id: string;
  title: string;
  description: string;
  price: string;
  discountPrice: string;
  category: string;
  subCategory: string;
  brand: string;
  color: string;
  fabric: string;
  occasion: string;
  stock: string;
  sizes: string;
  rating: string;
  reviews: string;
  mainImage: string;
  galleryImages: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isNewArrival: boolean;
};

const emptyForm = (): ProductForm => ({
  id: "",
  title: "",
  description: "A new addition to the Sri Mukuntha Silks collection.",
  price: "",
  discountPrice: "",
  category: "New Collection",
  subCategory: "Saree",
  brand: "Sri Mukuntha Silks",
  color: "Not specified",
  fabric: "Not specified",
  occasion: "Any Occasion",
  stock: "1",
  sizes: "5.5m, 6.3m",
  rating: "0",
  reviews: "0",
  mainImage: "",
  galleryImages: [],
  isFeatured: false,
  isTrending: false,
  isNewArrival: true,
});

const MAX_PRODUCT_IMAGES = 10;

function toForm(saree: Saree): ProductForm {
  return {
    id: saree.id,
    title: saree.title,
    description: saree.description,
    price: String(saree.price),
    discountPrice: saree.discountPrice === null ? "" : String(saree.discountPrice),
    category: saree.category,
    subCategory: saree.subCategory,
    brand: saree.brand,
    color: saree.color,
    fabric: saree.fabric,
    occasion: saree.occasion,
    stock: String(saree.stock),
    sizes: saree.sizes.join(", "),
    rating: String(saree.rating),
    reviews: String(saree.reviews),
    mainImage: saree.mainImage,
    galleryImages: saree.galleryImages,
    isFeatured: saree.isFeatured,
    isTrending: saree.isTrending,
    isNewArrival: saree.isNewArrival,
  };
}

async function readPayload(response: Response): Promise<CatalogPayload> {
  return (await response.json().catch(() => ({}))) as CatalogPayload;
}

export function CatalogManager() {
  const { refreshCatalog } = useCatalog();
  const [products, setProducts] = useState<Saree[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingExisting, setEditingExisting] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const imageInputRef = useRef<HTMLInputElement>(null);

  const refreshProducts = async () => {
    const response = await fetch("/api/admin/catalog", {
      credentials: "same-origin",
      cache: "no-store",
    });
    const payload = await readPayload(response);
    if (!response.ok || !payload.sarees) {
      throw new Error(payload.error ?? "Could not load the saree collection.");
    }
    setProducts(payload.sarees);
  };

  useEffect(() => {
    let active = true;
    void refreshProducts()
      .catch((error: unknown) => {
        if (active)
          setNotice(error instanceof Error ? error.message : "Could not load the collection.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const update = (key: keyof ProductForm, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const chooseProduct = (id: string) => {
    setImages([]);
    setNotice("");
    setOptionsOpen(Boolean(id));
    const selected = products.find((saree) => saree.id === id);
    setForm(selected ? toForm(selected) : emptyForm());
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      let galleryImages = form.galleryImages;
      let mainImage = form.mainImage;
      if (images.length > 0) {
        const upload = new FormData();
        images.forEach((image) => upload.append("images", image));
        const uploadResponse = await fetch("/api/admin/catalog/images", {
          method: "POST",
          credentials: "same-origin",
          body: upload,
        });
        const uploadPayload = await readPayload(uploadResponse);
        if (!uploadResponse.ok || !uploadPayload.images?.length) {
          throw new Error(uploadPayload.error ?? "Could not upload the product images.");
        }
        galleryImages = uploadPayload.images;
        const firstImage = galleryImages[0];
        if (!firstImage) throw new Error("The uploaded images could not be saved.");
        mainImage = firstImage;
      }
      if (!mainImage || galleryImages.length === 0) {
        setOptionsOpen(true);
        throw new Error("Add at least one product image in Additional options before saving.");
      }

      const sizes = form.sizes
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean);
      const product = {
        ...(form.id ? { id: form.id } : {}),
        title: form.title.trim(),
        description:
          form.description.trim() || "A new addition to the Sri Mukuntha Silks collection.",
        price: Number(form.price),
        discountPrice: form.discountPrice.trim() ? Number(form.discountPrice) : null,
        category: form.category.trim() || "New Collection",
        subCategory: form.subCategory.trim() || "Saree",
        brand: form.brand.trim() || "Sri Mukuntha Silks",
        color: form.color.trim() || "Not specified",
        fabric: form.fabric.trim() || "Not specified",
        occasion: form.occasion.trim() || "Any Occasion",
        stock: form.stock.trim() ? Number(form.stock) : 1,
        sizes: sizes.length > 0 ? sizes : ["5.5m", "6.3m"],
        rating: Number(form.rating),
        reviews: Number(form.reviews),
        mainImage,
        galleryImages,
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        isNewArrival: form.isNewArrival,
      };
      const response = await fetch("/api/admin/catalog", {
        method: form.id ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      const payload = await readPayload(response);
      if (!response.ok || !payload.saree) {
        throw new Error(payload.error ?? "Could not save this saree.");
      }
      await Promise.all([refreshProducts(), refreshCatalog()]);
      if (form.id) {
        setForm(toForm(payload.saree));
      } else {
        setForm(emptyForm());
        setEditingExisting(false);
        setOptionsOpen(false);
      }
      setImages([]);
      setNotice(
        form.id ? "Saree collection updated for shoppers." : "Saree added to the collection.",
      );
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save this saree.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!form.id || !window.confirm(`Delete "${form.title}" from the saree collection?`)) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch(`/api/admin/catalog?id=${encodeURIComponent(form.id)}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const payload = await readPayload(response);
      if (!response.ok || !payload.deleted) {
        throw new Error(payload.error ?? "Could not delete this saree.");
      }
      await Promise.all([refreshProducts(), refreshCatalog()]);
      setForm(emptyForm());
      setImages([]);
      setEditingExisting(false);
      setOptionsOpen(false);
      setNotice("Saree removed from the customer collection.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not delete this saree.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="admin-sarees"
      className="mt-8 scroll-mt-24 rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.6rem] tracking-[0.25em] text-maroon/60 uppercase">
            Store catalogue
          </p>
          <h2 className="mt-1 font-display text-3xl text-maroon">Manage Saree Collection</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingExisting(false);
              chooseProduct("");
            }}
            className="flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-xs tracking-widest text-cream uppercase"
          >
            <Plus className="h-4 w-4" /> Add a saree
          </button>
          <button
            type="button"
            disabled={loading || products.length === 0}
            onClick={() => setEditingExisting(true)}
            className="flex items-center gap-2 rounded-full border border-maroon/30 px-5 py-2.5 text-xs tracking-widest text-maroon uppercase disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> Update existing saree
          </button>
        </div>
      </div>
      {notice && (
        <p role="status" className="mt-5 rounded-xl bg-secondary px-4 py-3 text-sm text-maroon">
          {notice}
        </p>
      )}
      <label className="mt-6 block max-w-xl">
        <span className="mb-1 block text-xs text-muted-foreground">Choose a saree to edit</span>
        <select
          value={form.id}
          disabled={loading}
          onChange={(event) => {
            setEditingExisting(true);
            chooseProduct(event.target.value);
          }}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-maroon"
        >
          <option value="">Choose a saree</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.title}
            </option>
          ))}
        </select>
      </label>

      {editingExisting && !form.id ? (
        <p className="mt-5 text-sm text-muted-foreground">
          Choose a saree above to edit its details and images.
        </p>
      ) : (
        <form onSubmit={save} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Saree name</span>
            <input
              required
              type="text"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-muted-foreground">Price (₹)</span>
            <input
              required
              type="number"
              min={1}
              step={1}
              value={form.price}
              onChange={(event) => update("price", event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
            />
          </label>
          <details
            open={optionsOpen}
            onToggle={(event) => setOptionsOpen(event.currentTarget.open)}
            className="rounded-2xl border border-border bg-background p-4 sm:col-span-2"
          >
            <summary className="cursor-pointer text-sm font-medium text-maroon">
              More options: images, description, stock and product details
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-xs text-muted-foreground">
                  Product images (up to 10 on mobile or desktop; 5 MB max each)
                </span>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={busy || images.length >= MAX_PRODUCT_IMAGES}
                    onClick={() => imageInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-full border border-maroon/30 px-4 py-2.5 text-sm text-maroon disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" /> Add images
                  </button>
                  <span className="text-xs text-muted-foreground">
                    Choose photos one at a time or select several, then tap Add images again.
                  </span>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    tabIndex={-1}
                    aria-label="Choose product images"
                    onChange={(event) => {
                      const selected = Array.from(event.currentTarget.files ?? []);
                      event.currentTarget.value = "";
                      if (images.length + selected.length > MAX_PRODUCT_IMAGES) {
                        setNotice(`You can add up to ${MAX_PRODUCT_IMAGES} images per saree.`);
                        return;
                      }
                      setImages((current) => [...current, ...selected]);
                      setNotice("");
                    }}
                    className="sr-only"
                  />
                </div>
                {images.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {images.length} of {MAX_PRODUCT_IMAGES} images selected. First image will be
                      the cover.
                    </p>
                    {images.map((image, index) => (
                      <div
                        key={`${image.name}-${image.lastModified}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-xs"
                      >
                        <span className="min-w-0 truncate">
                          {index === 0 ? "Cover: " : ""}
                          {image.name}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            setImages((current) => current.filter((_, i) => i !== index))
                          }
                          aria-label={`Remove ${image.name}`}
                          className="shrink-0 text-maroon underline disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : form.mainImage ? (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={form.mainImage}
                      alt="Current cover"
                      className="h-24 w-20 rounded-xl object-cover"
                    />
                    <span className="text-xs text-muted-foreground">
                      Current image is kept unless you choose replacement images.
                    </span>
                  </div>
                ) : (
                  <span className="mt-2 block text-xs text-muted-foreground">
                    Add at least one image before saving a new saree.
                  </span>
                )}
              </label>
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Saree name and price are required. Other details use sensible defaults if left
                blank.
              </p>
              {(
                [
                  ["brand", "Brand"],
                  ["category", "Collection"],
                  ["subCategory", "Style"],
                  ["discountPrice", "Offer price (optional)"],
                  ["color", "Colour"],
                  ["fabric", "Fabric"],
                  ["occasion", "Occasion"],
                  ["stock", "Stock quantity"],
                  ["sizes", "Available sizes (comma separated)"],
                  ["rating", "Rating"],
                  ["reviews", "Review count"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-xs text-muted-foreground">{label}</span>
                  <input
                    type={
                      ["price", "discountPrice", "stock", "rating", "reviews"].includes(key)
                        ? "number"
                        : "text"
                    }
                    min={["price", "stock", "rating", "reviews"].includes(key) ? 0 : undefined}
                    step={key === "rating" ? "0.1" : "1"}
                    value={form[key]}
                    onChange={(event) => update(key, event.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                  />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className="mb-1 block text-xs text-muted-foreground">Description</span>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) => update("description", event.target.value)}
                  className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-gold focus:outline-none"
                />
              </label>
              <div className="flex flex-wrap gap-x-6 gap-y-3 sm:col-span-2">
                {(
                  [
                    ["isFeatured", "Feature on the home page"],
                    ["isTrending", "Show in trending"],
                    ["isNewArrival", "Show in new arrivals"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(event) => update(key, event.target.checked)}
                      className="h-4 w-4 accent-maroon"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>
          </details>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={busy || loading}
              className="flex items-center justify-center gap-2 rounded-full bg-gilded px-7 py-3 text-xs tracking-widest text-maroon-deep uppercase disabled:opacity-60"
            >
              {form.id ? <Save className="h-4 w-4" /> : <ImagePlus className="h-4 w-4" />}
              {busy ? "Saving…" : form.id ? "Save collection updates" : "Add saree"}
            </button>
            {form.id && (
              <button
                type="button"
                disabled={busy || loading}
                onClick={() => void remove()}
                className="flex items-center justify-center gap-2 rounded-full border border-red-300 px-6 py-3 text-xs tracking-widest text-red-700 uppercase hover:bg-red-50 disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" /> Delete this collection
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
