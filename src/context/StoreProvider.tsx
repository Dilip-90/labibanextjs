"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  useSyncExternalStore,
} from "react";
import { readJSON, writeJSON, STORAGE_KEYS } from "@/lib/services/storage";
import {
  effectivePrice,
  getProductById,
  variantStock,
} from "@/lib/services/products";
import type { CartItem, Coupon, Order, Product, Size } from "@/types";

/*
 * Cart, wishlist, recently viewed and orders in one provider.
 *
 * Stored state is read in the useState/useReducer initialisers, which return
 * the fallback during server rendering. `hydrated` comes from
 * useSyncExternalStore so it is false on the server and on the first client
 * render; every count badge and stored list is gated on it, which is what
 * keeps the two passes identical.
 */

const MAX_QTY = 20;
const MAX_RECENT = 8;

export const cartKey = (productId: string, size: string, colorSlug: string) =>
  `${productId}:${size}:${colorSlug}`;

/* ---------- Hydration flag ---------- */

const noopSubscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/* ---------- Cart ---------- */

type CartAction =
  | { type: "add"; item: CartItem }
  | { type: "remove"; key: string }
  | { type: "setQty"; key: string; quantity: number }
  | { type: "clear" };

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      const existing = state.find((i) => i.key === action.item.key);
      if (existing) {
        // Merge instead of creating a duplicate line, capped at stock.
        const ceiling = Math.min(action.item.maxStock, MAX_QTY);
        return state.map((i) =>
          i.key === action.item.key
            ? {
                ...i,
                quantity: Math.min(i.quantity + action.item.quantity, ceiling),
              }
            : i,
        );
      }
      return [...state, action.item];
    }

    case "remove":
      return state.filter((i) => i.key !== action.key);

    case "setQty":
      return state.map((i) =>
        i.key === action.key
          ? {
              ...i,
              quantity: Math.max(
                1,
                Math.min(action.quantity, Math.min(i.maxStock, MAX_QTY)),
              ),
            }
          : i,
      );

    case "clear":
      return [];

    default:
      return state;
  }
}

/** Drops lines whose product or variant has gone, and clamps quantities. */
function loadCart(): CartItem[] {
  return readJSON<CartItem[]>(STORAGE_KEYS.cart, [])
    .map((line) => {
      const product = getProductById(line.productId);
      if (!product) return null;
      const stock = variantStock(product, line.size, line.colorSlug);
      if (stock <= 0) return null;
      return {
        ...line,
        maxStock: stock,
        quantity: Math.max(1, Math.min(line.quantity, stock)),
      };
    })
    .filter((line): line is CartItem => line !== null);
}

/** Failure reasons are codes so the UI can translate them. */
export type AddToCartResult =
  | { ok: true }
  | { ok: false; reason: "no-colour" }
  | { ok: false; reason: "out-of-stock" }
  | { ok: false; reason: "max-reached"; stock: number };

interface StoreValue {
  hydrated: boolean;

  /* cart */
  items: CartItem[];
  itemCount: number;
  cartSubtotal: number;
  addToCart: (
    product: Product,
    size: Size,
    colorSlug: string,
    quantity?: number,
  ) => AddToCartResult;
  removeItem: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;

  /* coupon */
  coupon: Coupon | null;
  setCoupon: (coupon: Coupon | null) => void;

  /* wishlist */
  wishlist: string[];
  wishlistCount: number;
  toggleWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  isWished: (productId: string) => boolean;

  /* recently viewed */
  recentlyViewed: string[];
  recordView: (productId: string) => void;

  /* orders */
  orders: Order[];
  refreshOrders: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    clientSnapshot,
    serverSnapshot,
  );

  const [items, dispatch] = useReducer(cartReducer, null, loadCart);
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJSON<string[]>(STORAGE_KEYS.wishlist, []),
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readJSON<string[]>(STORAGE_KEYS.recentlyViewed, []),
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readJSON<Order[]>(STORAGE_KEYS.orders, []),
  );
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  /* Persist: updating an external system from React state. */
  useEffect(() => {
    writeJSON(STORAGE_KEYS.cart, items);
  }, [items]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.wishlist, wishlist);
  }, [wishlist]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.recentlyViewed, recentlyViewed);
  }, [recentlyViewed]);

  /* ---------- Cart actions ---------- */

  const addToCart = useCallback(
    (
      product: Product,
      size: Size,
      colorSlug: string,
      quantity = 1,
    ): AddToCartResult => {
      const color = product.colors.find((c) => c.slug === colorSlug);
      if (!color) return { ok: false, reason: "no-colour" };

      const stock = variantStock(product, size, colorSlug);
      if (stock <= 0) return { ok: false, reason: "out-of-stock" };

      const key = cartKey(product.id, size, colorSlug);
      const inCart = items.find((i) => i.key === key)?.quantity ?? 0;
      if (inCart >= stock) return { ok: false, reason: "max-reached", stock };

      const allowed = Math.min(quantity, stock - inCart);

      dispatch({
        type: "add",
        item: {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          sku: product.sku,
          image: product.images[color.imageIndex] ?? product.images[0],
          size,
          colorSlug,
          colorName: color.name,
          colorHex: color.hex,
          price: effectivePrice(product),
          compareAtPrice: product.salePrice ? product.price : undefined,
          quantity: allowed,
          maxStock: stock,
        },
      });
      setCartOpen(true);
      return { ok: true };
    },
    [items],
  );

  const removeItem = useCallback(
    (key: string) => dispatch({ type: "remove", key }),
    [],
  );

  const setQuantity = useCallback(
    (key: string, quantity: number) =>
      dispatch({ type: "setQty", key, quantity }),
    [],
  );

  const clearCart = useCallback(() => {
    dispatch({ type: "clear" });
    setCoupon(null);
  }, []);

  /* ---------- Wishlist ---------- */

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    setWishlist((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearWishlist = useCallback(() => setWishlist([]), []);

  const isWished = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

  /* ---------- Recently viewed ---------- */

  const recordView = useCallback((productId: string) => {
    setRecentlyViewed((prev) =>
      prev[0] === productId
        ? prev
        : [productId, ...prev.filter((id) => id !== productId)].slice(
            0,
            MAX_RECENT,
          ),
    );
  }, []);

  /* ---------- Orders ---------- */

  const refreshOrders = useCallback(() => {
    setOrders(readJSON<Order[]>(STORAGE_KEYS.orders, []));
  }, []);

  const value = useMemo<StoreValue>(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const cartSubtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      hydrated,
      items,
      itemCount,
      cartSubtotal,
      addToCart,
      removeItem,
      setQuantity,
      clearCart,
      cartOpen,
      setCartOpen,
      coupon,
      setCoupon,
      wishlist,
      wishlistCount: wishlist.length,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
      isWished,
      recentlyViewed,
      recordView,
      orders,
      refreshOrders,
    };
  }, [
    hydrated,
    items,
    addToCart,
    removeItem,
    setQuantity,
    clearCart,
    cartOpen,
    coupon,
    wishlist,
    toggleWishlist,
    removeFromWishlist,
    clearWishlist,
    isWished,
    recentlyViewed,
    recordView,
    orders,
    refreshOrders,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
