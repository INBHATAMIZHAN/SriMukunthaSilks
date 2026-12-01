/**
 * Catalogue synced from the MongoDB Atlas `Silks.sarees` collection (cluster0).
 * Google Drive file links are rewritten to direct-view thumbnail URLs so they
 * render in <img>. Re-sync to refresh.
 */
export type MongoSaree = {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
};

export const mongoSarees: MongoSaree[] = [
  {
    id: "6a75e0707d53a09276d008d7",
    name: "Heritage Silk Saree",
    price: 600,
    category: "Silk Saree",
    description: "Premium heritage silk saree",
    images: [
      "https://drive.google.com/thumbnail?id=1EsWVojIatRpgSwqh55fs0lZyMlsjhS9j&sz=w1600",
      "https://drive.google.com/thumbnail?id=1NmONt7CkQAjmaqekgCB7ZHQONeigkuAA&sz=w1600",
      "https://drive.google.com/thumbnail?id=1SrLOME4fYshzTmaNxUMJ9bxFQqS0tLhU&sz=w1600",
      "https://drive.google.com/thumbnail?id=1SueKFwsfFSxpqVfRjAy8LyhfV9CeivyL&sz=w1600",
      "https://drive.google.com/thumbnail?id=1YMINjSeOKEzEpApcWxccbcmE4oqT_CjB&sz=w1600",
      "https://drive.google.com/thumbnail?id=1_X2GuE9yy-_KFEB5WAE1WBAOVQxOrTL4&sz=w1600",
      "https://drive.google.com/thumbnail?id=1iP3mi0c3VwsM2FE8QX8eJ-zMATvxChus&sz=w1600",
      "https://drive.google.com/thumbnail?id=1v1wNKl_WnDncvnnV_QLcIvQ58CFv_T8L&sz=w1600",
      "https://drive.google.com/thumbnail?id=1vlEn8g3C5RYDYHWOzWxIijAmmhq5cDj4&sz=w1600",
    ],
  },
];

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
