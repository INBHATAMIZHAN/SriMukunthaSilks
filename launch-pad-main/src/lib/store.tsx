import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { COUPONS, DELIVERY_CHARGE, FREE_SHIPPING_ABOVE } from "@/lib/brand";
import { priceOf } from "@/data/catalog";
import { useCatalog } from "@/lib/catalog-context";

export type CartLine = { id: string; size: string; qty: number };
export type Order = {
  orderId: string;
  date: string;
  total: number;
  payment: string;
  name: string;
  address: string;
  lines: { title: string; qty: number; price: number }[];
};

type Ctx = {
  cart: CartLine[];
  wishlist: string[];
  recent: string[];
  orders: Order[];
  coupon: string | null;
  cartCount: number;
  addToCart: (id: string, size?: string, qty?: number) => void;
  setQty: (id: string, size: string, qty: number) => void;
  removeFromCart: (id: string, size: string) => void;
  clearCart: () => void;
  toggleWish: (id: string) => void;
  addRecent: (id: string) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  addOrder: (o: Order) => void;
  totals: {
    mrp: number;
    subtotal: number;
    discount: number;
    firstOrderOff: number;
    bulkOff: number;
    couponOff: number;
    shipping: number;
    total: number;
  };
};

const StoreCtx = createContext<Ctx | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const { sarees, loading: catalogLoading, error: catalogError } = useCatalog();
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupon, setCoupon] = useState<string | null>(null);
  const lastUnavailableCartRef = useRef("");

  useEffect(() => {
    setCart(load("sms-cart", []));
    setWishlist(load("sms-wish", []));
    setRecent(load("sms-recent", []));
    setOrders(load("sms-orders", []));
    setCoupon(load("sms-coupon", null));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("sms-cart", JSON.stringify(cart));
      localStorage.setItem("sms-wish", JSON.stringify(wishlist));
      localStorage.setItem("sms-recent", JSON.stringify(recent));
      localStorage.setItem("sms-orders", JSON.stringify(orders));
      localStorage.setItem("sms-coupon", JSON.stringify(coupon));
    } catch {
      /* storage unavailable */
    }
  }, [ready, cart, wishlist, recent, orders, coupon]);

  useEffect(() => {
    if (!ready || catalogLoading || catalogError) return;

    const unavailable = cart.filter((line) => {
      const saree = sarees.find((item) => item.id === line.id);
      return !saree || !saree.sizes.includes(line.size);
    });
    if (unavailable.length === 0) return;

    const signature = unavailable.map(({ id, size }) => `${id}:${size}`).join("|");
    if (lastUnavailableCartRef.current !== signature) {
      toast.error("Unavailable sarees were removed from your bag. Please review your cart.");
      lastUnavailableCartRef.current = signature;
    }

    setCart((current) =>
      current.filter((line) => {
        const saree = sarees.find((item) => item.id === line.id);
        return saree?.sizes.includes(line.size) ?? false;
      }),
    );
  }, [cart, catalogError, catalogLoading, ready, sarees]);

  const addToCart = useCallback(
    (id: string, size = "5.5m", qty = 1) => {
      const s = sarees.find((item) => item.id === id);
      if (!s || s.stock === 0) return toast.error("Sorry, this saree is sold out.");
      setCart((c) => {
        const i = c.findIndex((l) => l.id === id && l.size === size);
        if (i >= 0)
          return c.map((l, k) =>
            k === i ? { ...l, qty: Math.min(l.qty + qty, Math.max(s.stock, 1), 10) } : l,
          );
        return [...c, { id, size, qty }];
      });
      toast.success("Added to your bag");
    },
    [sarees],
  );

  const setQty = useCallback(
    (id: string, size: string, qty: number) => {
      const s = sarees.find((item) => item.id === id);
      const max = Math.min(s?.stock || 10, 10);
      setCart((c) =>
        c.map((l) =>
          l.id === id && l.size === size ? { ...l, qty: Math.max(1, Math.min(qty, max)) } : l,
        ),
      );
    },
    [sarees],
  );
  const removeFromCart = useCallback(
    (id: string, size: string) =>
      setCart((c) => c.filter((l) => !(l.id === id && l.size === size))),
    [],
  );
  const clearCart = useCallback(() => {
    setCart([]);
    setCoupon(null);
  }, []);
  const toggleWish = useCallback((id: string) => {
    setWishlist((w) => {
      const has = w.includes(id);
      toast.success(has ? "Removed from wishlist" : "Saved to your wishlist");
      return has ? w.filter((x) => x !== id) : [...w, id];
    });
  }, []);
  const addRecent = useCallback(
    (id: string) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 8)),
    [],
  );
  const addOrder = useCallback((o: Order) => setOrders((x) => [o, ...x]), []);

  const totals = useMemo(() => {
    let mrp = 0,
      subtotal = 0;
    for (const l of cart) {
      const s = sarees.find((item) => item.id === l.id);
      if (!s) continue;
      mrp += s.price * l.qty;
      subtotal += priceOf(s) * l.qty;
    }
    const quantity = cart.reduce((total, line) => total + line.qty, 0);
    const firstOrderOff = orders.length === 0 && subtotal >= 5000 ? 500 : 0;
    const afterFirstOrder = subtotal - firstOrderOff;
    const bulkOff = quantity >= 3 ? Math.round(afterFirstOrder * 0.1) : 0;
    const discountedSubtotal = afterFirstOrder - bulkOff;
    const c = coupon ? COUPONS[coupon] : null;
    const couponOff =
      c && discountedSubtotal >= c.min
        ? c.type === "pct"
          ? Math.round((discountedSubtotal * c.value) / 100)
          : c.value
        : 0;
    const after = discountedSubtotal - couponOff;
    const shipping = after === 0 || after >= FREE_SHIPPING_ABOVE ? 0 : DELIVERY_CHARGE;
    return {
      mrp,
      subtotal,
      discount: mrp - subtotal,
      firstOrderOff,
      bulkOff,
      couponOff,
      shipping,
      total: after + shipping,
    };
  }, [cart, coupon, orders, sarees]);

  const applyCoupon = useCallback(
    (code: string) => {
      const k = code.trim().toUpperCase();
      const c = COUPONS[k];
      if (!c) {
        toast.error("Invalid coupon code");
        return false;
      }
      if (totals.subtotal < c.min) {
        toast.error(`Add items worth ₹${c.min.toLocaleString("en-IN")} to use ${k}`);
        return false;
      }
      setCoupon(k);
      toast.success(`${k} applied — ${c.label}`);
      return true;
    },
    [totals.subtotal],
  );
  const removeCoupon = useCallback(() => setCoupon(null), []);

  const value: Ctx = {
    cart,
    wishlist,
    recent,
    orders,
    coupon,
    cartCount: cart.reduce((n, l) => n + l.qty, 0),
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    toggleWish,
    addRecent,
    applyCoupon,
    removeCoupon,
    addOrder,
    totals,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}
