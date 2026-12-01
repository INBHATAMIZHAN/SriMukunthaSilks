import { randomBytes } from "node:crypto";
import { z } from "zod";
import { priceOf } from "@/data/catalog";
import { DELIVERY_CHARGE, FREE_SHIPPING_ABOVE } from "@/lib/brand";
import { getCatalogSarees } from "@/lib/catalog.server";
import type { CustomerProfile } from "@/lib/customer-auth.server";
import { getMongoDatabase, mongoCollections } from "@/lib/mongo.server";

export type TrackingStatus = "confirmed" | "order_packed" | "courier_successfully";

const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.union([z.literal(""), z.string().trim().email().max(254)]).optional(),
    phone: z.string().trim().min(7).max(32),
    pin: z.string().regex(/^[1-9]\d{5}$/),
    address: z.string().trim().min(6).max(500),
    city: z.string().trim().min(1).max(120),
    state: z.string().trim().min(1).max(120),
  }),
  items: z
    .array(
      z.object({
        id: z.string().min(1).max(200),
        size: z.string().min(1).max(30),
        qty: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(20),
  coupon: z.string().trim().max(32).optional(),
});

export type CheckoutRequest = z.infer<typeof checkoutSchema>;

export type OrderQuote = {
  mrp: number;
  subtotal: number;
  productDiscount: number;
  firstOrderDiscount: number;
  bulkDiscount: number;
  couponDiscount: number;
  shipping: number;
  total: number;
  items: Array<{
    id: string;
    title: string;
    size: string;
    quantity: number;
    unitPrice: number;
  }>;
};

export function parseCheckoutRequest(input: unknown) {
  return checkoutSchema.safeParse(input);
}

export async function calculateOrderQuote(
  input: CheckoutRequest,
  customer: CustomerProfile,
): Promise<OrderQuote> {
  const database = await getMongoDatabase();
  const sarees = await getCatalogSarees();
  const existingOrder = await database.collection(mongoCollections.orders).findOne(
    {
      $or: [
        { customerId: customer.id },
        { "customer.phone": customer.phone },
        ...(customer.email ? [{ "customer.email": customer.email.toLowerCase() }] : []),
      ],
      status: { $in: ["payment_verification_pending", "paid"] },
    },
    { projection: { _id: 1 } },
  );

  let mrp = 0;
  let subtotal = 0;
  let quantity = 0;
  const items = input.items.map((line) => {
    const saree = sarees.find((item) => item.id === line.id);
    if (!saree) throw new Error("A selected saree is no longer available.");
    if (!saree.sizes.includes(line.size)) {
      throw new Error(`The selected size is not available for ${saree.title}.`);
    }
    if (saree.stock < line.qty) {
      throw new Error(`${saree.title} does not have enough stock for this order.`);
    }
    const unitPrice = priceOf(saree);
    mrp += saree.price * line.qty;
    subtotal += unitPrice * line.qty;
    quantity += line.qty;
    return {
      id: saree.id,
      title: saree.title,
      size: line.size,
      quantity: line.qty,
      unitPrice,
    };
  });

  const productDiscount = mrp - subtotal;
  const firstOrderDiscount = !existingOrder && subtotal >= 5000 ? 500 : 0;
  const afterFirstOrder = subtotal - firstOrderDiscount;
  const bulkDiscount = quantity >= 3 ? Math.round(afterFirstOrder * 0.1) : 0;
  const afterBulk = afterFirstOrder - bulkDiscount;

  let couponDiscount = 0;
  if (input.coupon) {
    if (input.coupon.toUpperCase() !== "0849") {
      throw new Error("That discount code is not valid.");
    }
    couponDiscount = Math.round(afterBulk * 0.05);
  }

  const afterDiscounts = afterBulk - couponDiscount;
  const shipping =
    afterDiscounts === 0 || afterDiscounts >= FREE_SHIPPING_ABOVE ? 0 : DELIVERY_CHARGE;

  return {
    mrp,
    subtotal,
    productDiscount,
    firstOrderDiscount,
    bulkDiscount,
    couponDiscount,
    shipping,
    total: afterDiscounts + shipping,
    items,
  };
}

export async function createPendingUpiOrder(
  input: CheckoutRequest,
  customerProfile: CustomerProfile,
) {
  const payeeAddress = process.env["UPI_PAYEE_ADDRESS"];
  if (!payeeAddress) throw new Error("Missing UPI_PAYEE_ADDRESS environment variable.");

  const database = await getMongoDatabase();
  const quote = await calculateOrderQuote(input, customerProfile);
  const orderId = `SMS${Date.now()}${randomBytes(3).toString("hex").toUpperCase()}`;
  const createdAt = new Date();
  const customer = {
    name: customerProfile.name,
    ...(customerProfile.email ? { email: customerProfile.email.toLowerCase() } : {}),
    phone: customerProfile.phone,
    pin: input.customer.pin,
    address: `${input.customer.address}, ${input.customer.city}, ${input.customer.state} - ${input.customer.pin}`,
  };
  const order = {
    orderId,
    customerId: customerProfile.id,
    customer,
    items: quote.items,
    pricing: {
      mrp: quote.mrp,
      subtotal: quote.subtotal,
      productDiscount: quote.productDiscount,
      firstOrderDiscount: quote.firstOrderDiscount,
      bulkDiscount: quote.bulkDiscount,
      couponDiscount: quote.couponDiscount,
      shipping: quote.shipping,
      total: quote.total,
    },
    total: quote.total,
    payment: {
      method: "upi",
      status: "payment_verification_pending",
      payeeAddress,
    },
    status: "payment_verification_pending",
    createdAt,
    updatedAt: createdAt,
  };
  await database.collection(mongoCollections.orders).insertOne(order);

  const paymentUrl = new URL("upi://pay");
  paymentUrl.searchParams.set("pa", payeeAddress);
  paymentUrl.searchParams.set("pn", "Sri Mukuntha Silks");
  paymentUrl.searchParams.set("am", quote.total.toFixed(2));
  paymentUrl.searchParams.set("cu", "INR");
  paymentUrl.searchParams.set("tn", `Sri Mukuntha order ${orderId}`);
  paymentUrl.searchParams.set("tr", orderId);

  return {
    orderId,
    amount: quote.total,
    status: order.status,
    upiId: payeeAddress,
    upiUrl: paymentUrl.toString(),
  };
}
