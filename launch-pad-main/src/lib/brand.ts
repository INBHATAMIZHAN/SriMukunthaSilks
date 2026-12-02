export const LOGO_URL = "/logo.png";
export const INTRO_LANDSCAPE = "/intro-landscape.mp4";
export const INTRO_PORTRAIT = "/intro-portrait.mp4";
export const UPI_PAYEE_ADDRESS = "srimukunthasilkssms@okicici";
export const FREE_SHIPPING_ABOVE = 2999;
export const DELIVERY_CHARGE = 50;
export const COUPONS: Record<
  string,
  { label: string; type: "pct" | "flat"; value: number; min: number }
> = {
  "0849": { label: "5% off", type: "pct", value: 5, min: 0 },
};
