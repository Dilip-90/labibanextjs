import { coupons } from "@/data/promotions";
import type { Locale } from "@/i18n/config";
import type { CurrencyCode } from "@/i18n/currency";
import type {
  Address,
  CartItem,
  Coupon,
  Customer,
  DeliveryMethod,
  DeliveryMethodId,
  Order,
  OrderStatus,
  OrderTotals,
  PaymentMethod,
  PaymentMethodId,
} from "@/types";
import { readJSON, writeJSON, STORAGE_KEYS } from "./storage";

/** Subtotal above which standard delivery is free, in the base currency. */
export const FREE_SHIPPING_THRESHOLD = 3000;

export const deliveryMethods: DeliveryMethod[] = [
  {
    id: "standard",
    name: { en: "Standard delivery", ar: "توصيل عادي", bn: "স্ট্যান্ডার্ড ডেলিভারি" },
    description: {
      en: "3–5 working days",
      ar: "٣–٥ أيام عمل",
      bn: "৩–৫ কর্মদিবস",
    },
    fee: 120,
  },
  {
    id: "express",
    name: { en: "Express delivery", ar: "توصيل سريع", bn: "এক্সপ্রেস ডেলিভারি" },
    description: {
      en: "1–2 working days",
      ar: "يوم إلى يومين عمل",
      bn: "১–২ কর্মদিবস",
    },
    fee: 250,
  },
];

export const paymentMethods: PaymentMethod[] = [
  {
    id: "cod",
    name: { en: "Cash on delivery", ar: "الدفع عند الاستلام", bn: "ক্যাশ অন ডেলিভারি" },
    description: {
      en: "Pay the courier when your order arrives.",
      ar: "ادفع لمندوب التوصيل عند وصول طلبك.",
      bn: "অর্ডার পৌঁছালে ডেলিভারি কর্মীকে পরিশোধ করুন।",
    },
  },
  {
    id: "online",
    name: { en: "Card / online payment", ar: "بطاقة / دفع إلكتروني", bn: "কার্ড / অনলাইন পেমেন্ট" },
    description: {
      en: "Demonstration option only — no gateway is connected.",
      ar: "خيار للعرض التوضيحي فقط — لا توجد بوابة دفع متصلة.",
      bn: "শুধু প্রদর্শনীর জন্য — কোনো গেটওয়ে সংযুক্ত নয়।",
    },
  },
];

export function getDeliveryMethod(id: DeliveryMethodId): DeliveryMethod {
  return deliveryMethods.find((m) => m.id === id) ?? deliveryMethods[0];
}

export function getPaymentMethod(id: PaymentMethodId): PaymentMethod {
  return paymentMethods.find((m) => m.id === id) ?? paymentMethods[0];
}

/* ---------- Coupons ---------- */

export function findCoupon(code: string): Coupon | undefined {
  const normalised = code.trim().toUpperCase();
  return coupons.find((c) => c.code === normalised);
}

export type CouponCheck =
  | { ok: true; coupon: Coupon }
  | { ok: false; reason: "unknown" }
  | { ok: false; reason: "minimum"; minSubtotal: number };

export function validateCoupon(code: string, subtotal: number): CouponCheck {
  const coupon = findCoupon(code);
  if (!coupon) return { ok: false, reason: "unknown" };
  if (coupon.minSubtotal && subtotal < coupon.minSubtotal) {
    return { ok: false, reason: "minimum", minSubtotal: coupon.minSubtotal };
  }
  return { ok: true, coupon };
}

/* ---------- Totals ---------- */

/**
 * All amounts are in the base currency.
 * `subtotal` is at list price, so product reductions show as their own line.
 */
export function calculateTotals(
  items: CartItem[],
  options: {
    deliveryMethod?: DeliveryMethodId;
    couponCode?: string;
  } = {},
): OrderTotals {
  const subtotal = items.reduce(
    (sum, item) => sum + (item.compareAtPrice ?? item.price) * item.quantity,
    0,
  );
  const payable = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productDiscount = Math.max(0, subtotal - payable);

  if (!items.length) {
    return {
      subtotal: 0,
      productDiscount: 0,
      couponDiscount: 0,
      shipping: 0,
      total: 0,
    };
  }

  const method = getDeliveryMethod(options.deliveryMethod ?? "standard");
  let shipping = method.fee;
  if (method.id === "standard" && payable >= FREE_SHIPPING_THRESHOLD) {
    shipping = 0;
  }

  let couponDiscount = 0;
  const coupon = options.couponCode ? findCoupon(options.couponCode) : undefined;
  if (coupon && (!coupon.minSubtotal || payable >= coupon.minSubtotal)) {
    if (coupon.type === "percent") {
      couponDiscount = Math.round((payable * coupon.value) / 100);
      if (coupon.maxDiscount) {
        couponDiscount = Math.min(couponDiscount, coupon.maxDiscount);
      }
    } else if (coupon.type === "fixed") {
      couponDiscount = Math.min(coupon.value, payable);
    } else if (coupon.type === "shipping") {
      shipping = 0;
    }
  }

  const total = Math.max(0, payable - couponDiscount + shipping);

  return { subtotal, productDiscount, couponDiscount, shipping, total };
}

/* ---------- Orders ---------- */

export function generateOrderNumber(date = new Date()): string {
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
  const sequence = String(Math.floor(1000 + Math.random() * 9000));
  return `LF-${stamp}-${sequence}`;
}

export function getOrders(): Order[] {
  return readJSON<Order[]>(STORAGE_KEYS.orders, []);
}

export function getOrderById(orderNumber: string): Order | undefined {
  return getOrders().find(
    (o) => o.orderNumber.toUpperCase() === orderNumber.toUpperCase(),
  );
}

export function createOrder(input: {
  items: CartItem[];
  customer: Customer;
  address: Address;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  couponCode?: string;
  currency: CurrencyCode;
  locale: Locale;
  accountEmail?: string;
}): Order {
  const placedAt = new Date();
  const orderNumber = generateOrderNumber(placedAt);

  const order: Order = {
    id: orderNumber,
    orderNumber,
    placedAt: placedAt.toISOString(),
    items: input.items,
    customer: input.customer,
    address: input.address,
    deliveryMethod: input.deliveryMethod,
    paymentMethod: input.paymentMethod,
    couponCode: input.couponCode,
    totals: calculateTotals(input.items, {
      deliveryMethod: input.deliveryMethod,
      couponCode: input.couponCode,
    }),
    currency: input.currency,
    locale: input.locale,
    accountEmail: input.accountEmail,
  };

  writeJSON(STORAGE_KEYS.orders, [order, ...getOrders()].slice(0, 25));
  return order;
}

/* ---------- Order progress ---------- */

/**
 * Where an order has reached, worked out from how long ago it was placed.
 * Deterministic for a given moment, so it needs no stored state — but it does
 * depend on the current time, so only render it after hydration.
 */
export function orderStatus(order: Order, now: Date = new Date()): OrderStatus {
  const hours = (now.getTime() - Date.parse(order.placedAt)) / 3_600_000;
  if (Number.isNaN(hours) || hours < 0) return "placed";

  // Express moves through the same steps at roughly twice the pace.
  const pace = order.deliveryMethod === "express" ? 0.5 : 1;
  const at = (days: number) => days * 24 * pace;

  if (hours >= at(5)) return "delivered";
  if (hours >= at(2)) return "shipped";
  if (hours >= at(1)) return "packed";
  if (hours >= at(0.25)) return "confirmed";
  return "placed";
}

export const ORDER_STAGES: OrderStatus[] = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
];

export const orderStageIndex = (status: OrderStatus) =>
  ORDER_STAGES.indexOf(status);

/** Orders belonging to one account, newest first. */
export function getOrdersForAccount(email: string): Order[] {
  const target = email.trim().toLowerCase();
  return getOrders()
    .filter((o) => (o.accountEmail ?? "").toLowerCase() === target)
    .sort((a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt));
}

export const orderItemCount = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.quantity, 0);
