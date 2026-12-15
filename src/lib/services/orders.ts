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

/*
 * One way to pay. There is no payment gateway and none is planned here, so
 * card and online options have been taken out rather than offered and refused.
 */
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

/*
 * Orders live in the shop's database. They are placed and read through the
 * storefront's own endpoint, which attaches the session cookie; see
 * src/app/api/shop/[...path]/route.ts.
 *
 * Prices are not sent. The server reads each variant's price and stock from
 * the catalogue and works the totals out itself, so what is charged cannot be
 * changed from the browser. calculateTotals() above is what the customer is
 * shown while they shop; the two agree, and the server's figure is the one
 * that is stored.
 */

const SHOP_API = "/api/shop";

/**
 * The email an order was placed under, so a guest can still see their
 * confirmation after a refresh. Kept for the tab's lifetime only, and it is
 * the address the customer just typed, not a credential.
 */
const GUEST_EMAIL_KEY = "lf.order.email";

function rememberOrderEmail(orderNumber: string, email: string): void {
  try {
    sessionStorage.setItem(`${GUEST_EMAIL_KEY}.${orderNumber.toUpperCase()}`, email);
  } catch {
    /* Storage can be refused; the signed-in path does not need this. */
  }
}

function recallOrderEmail(orderNumber: string): string | null {
  try {
    return sessionStorage.getItem(`${GUEST_EMAIL_KEY}.${orderNumber.toUpperCase()}`);
  } catch {
    return null;
  }
}

export type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; reason: "out-of-stock" | "rejected" | "unavailable"; message: string };

export async function placeOrder(input: {
  items: CartItem[];
  customer: Customer;
  address: Address;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  couponCode?: string;
  currency: CurrencyCode;
  locale: Locale;
}): Promise<PlaceOrderResult> {
  let response: Response;

  try {
    response = await fetch(`${SHOP_API}/orders`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        /* Only what identifies the variant and how many: never a price. */
        items: input.items.map((item) => ({
          productId: item.productId,
          size: item.size,
          colorSlug: item.colorSlug,
          quantity: item.quantity,
        })),
        customer: input.customer,
        address: input.address,
        deliveryMethod: input.deliveryMethod,
        paymentMethod: input.paymentMethod,
        couponCode: input.couponCode,
        currency: input.currency,
        locale: input.locale,
      }),
    });
  } catch {
    return {
      ok: false,
      reason: "unavailable",
      message: "The shop could not be reached. Your basket has been kept.",
    };
  }

  let payload: { data?: Order; error?: { message?: string; details?: { reason?: string } } } = {};

  try {
    payload = await response.json();
  } catch {
    /* Handled by the status check below. */
  }

  if (!response.ok || !payload.data) {
    const reason = payload.error?.details?.reason;

    return {
      ok: false,
      reason: reason === "out-of-stock" ? "out-of-stock" : "rejected",
      message: payload.error?.message ?? "The order could not be placed.",
    };
  }

  rememberOrderEmail(payload.data.orderNumber, input.customer.email);

  return { ok: true, order: payload.data };
}

/**
 * One order by its number. The session reads its own orders; a guest is
 * recognised by the email the order was placed under.
 */
export async function fetchOrder(orderNumber: string): Promise<Order | null> {
  const number = encodeURIComponent(orderNumber.toUpperCase());

  const read = async (query: string): Promise<Response | null> => {
    try {
      return await fetch(`${SHOP_API}/orders/${number}${query}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
    } catch {
      return null;
    }
  };

  let response = await read("");

  /* Not this session's order: fall back to the address it was placed under. */
  if (response !== null && response.status === 403) {
    const email = recallOrderEmail(orderNumber);

    if (email) {
      response = await read(`?email=${encodeURIComponent(email)}`);
    }
  }

  if (response === null || !response.ok) return null;

  try {
    const payload = (await response.json()) as { data?: Order };

    return payload.data ?? null;
  } catch {
    return null;
  }
}

/** Every order on the signed-in account, newest first. */
export async function fetchMyOrders(): Promise<Order[]> {
  let response: Response;

  try {
    response = await fetch(`${SHOP_API}/orders/mine`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return [];
  }

  if (!response.ok) return [];

  try {
    const payload = (await response.json()) as { data?: Order[] };

    return payload.data ?? [];
  } catch {
    return [];
  }
}

/** Cancels an order the signed-in customer placed. Returns the updated order. */
export async function cancelOrder(orderNumber: string): Promise<Order | null> {
  try {
    const response = await fetch(`${SHOP_API}/orders/${encodeURIComponent(orderNumber)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({ status: "cancelled" }),
    });

    if (!response.ok) return null;

    const payload = (await response.json()) as { data?: Order };

    return payload.data ?? null;
  } catch {
    return null;
  }
}

/* ---------- Order progress ---------- */

/**
 * Where the order has reached. The shop records every status change, so this
 * reads the stored status rather than guessing from the elapsed time — and it
 * no longer depends on the current clock, so it is safe to render anywhere.
 */
export function orderStatus(order: Order): OrderStatus {
  return order.status;
}

/** The steps of a fulfilled order. `cancelled` is not one of them. */
export const ORDER_STAGES: OrderStatus[] = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
];

export const orderStageIndex = (status: OrderStatus) =>
  ORDER_STAGES.indexOf(status);

export const orderItemCount = (order: Order) =>
  order.items.reduce((sum, item) => sum + item.quantity, 0);
