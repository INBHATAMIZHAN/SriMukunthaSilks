import { inr } from "@/data/sarees";
import { useStore } from "@/lib/store";

export function PriceSummary() {
  const { totals, coupon } = useStore();
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between"><dt>Price (MRP)</dt><dd>{inr(totals.mrp)}</dd></div>
      {totals.discount > 0 && <div className="flex justify-between text-green-700"><dt>Discount</dt><dd>− {inr(totals.discount)}</dd></div>}
      {totals.firstOrderOff > 0 && <div className="flex justify-between text-green-700"><dt>First order offer</dt><dd>− {inr(totals.firstOrderOff)}</dd></div>}
      {totals.bulkOff > 0 && <div className="flex justify-between text-green-700"><dt>3+ sarees offer</dt><dd>− {inr(totals.bulkOff)}</dd></div>}
      {totals.couponOff > 0 && <div className="flex justify-between text-green-700"><dt>Coupon ({coupon})</dt><dd>− {inr(totals.couponOff)}</dd></div>}
      <div className="flex justify-between"><dt>Delivery</dt><dd>{totals.shipping ? inr(totals.shipping) : <span className="text-green-700">Free</span>}</dd></div>
      <div className="flex justify-between border-t border-border pt-3 font-display text-2xl text-maroon"><dt>Total</dt><dd>{inr(totals.total)}</dd></div>
      {totals.discount + totals.firstOrderOff + totals.bulkOff + totals.couponOff > 0 && <p className="text-xs text-green-700">You save {inr(totals.discount + totals.firstOrderOff + totals.bulkOff + totals.couponOff)} on this order 🎉</p>}
    </dl>
  );
}

