import type { Order } from "@/types";

import { fetchMyOrders, fetchOrder } from "./orders";

/*
 * Orders fetched from the shop, held outside React so components can read them
 * through useSyncExternalStore.
 *
 * The same reason as the session store: a fetch started in an effect would
 * have to land in component state, and this codebase keeps that out of
 * effects. Each entry keeps its identity until it actually changes, which is
 * what useSyncExternalStore needs to avoid re-rendering forever.
 */

export type OrderEntry =
  | { state: "loading"; order: null }
  | { state: "ready"; order: Order }
  | { state: "missing"; order: null };

const LOADING: OrderEntry = { state: "loading", order: null };
const MISSING: OrderEntry = { state: "missing", order: null };

const entries = new Map<string, OrderEntry>();
const inFlight = new Set<string>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

/* ---------- One order ---------- */

function loadOne(orderNumber: string): void {
  const key = orderNumber.toUpperCase();

  if (inFlight.has(key)) return;

  inFlight.add(key);

  void fetchOrder(key)
    .then((order) => {
      entries.set(key, order ? { state: "ready", order } : MISSING);
    })
    .catch(() => {
      entries.set(key, MISSING);
    })
    .finally(() => {
      inFlight.delete(key);
      emit();
    });
}

export function subscribeOrder(orderNumber: string): (listener: () => void) => () => void {
  return (listener) => {
    const key = orderNumber.toUpperCase();

    if (!entries.has(key)) {
      entries.set(key, LOADING);
      loadOne(key);
    }

    return subscribe(listener);
  };
}

export function getOrderSnapshot(orderNumber: string): () => OrderEntry {
  return () => entries.get(orderNumber.toUpperCase()) ?? LOADING;
}

export const getOrderServerSnapshot = (): OrderEntry => LOADING;

/** Puts a just-placed order in, so the confirmation page has it at once. */
export function cacheOrder(order: Order): void {
  entries.set(order.orderNumber.toUpperCase(), { state: "ready", order });
  emit();
}

/* ---------- The signed-in account's orders ---------- */

let mine: Order[] = [];
let mineLoaded = false;
let mineInFlight = false;

function loadMine(): void {
  if (mineInFlight) return;

  mineInFlight = true;

  void fetchMyOrders()
    .then((orders) => {
      mine = orders;
      mineLoaded = true;
    })
    .catch(() => {
      mine = [];
      mineLoaded = true;
    })
    .finally(() => {
      mineInFlight = false;
      emit();
    });
}

export function subscribeMyOrders(listener: () => void): () => void {
  if (!mineLoaded && !mineInFlight) loadMine();

  return subscribe(listener);
}

export const getMyOrdersSnapshot = (): Order[] => mine;
export const getMyOrdersServerSnapshot = (): Order[] => [];
export const myOrdersLoaded = (): boolean => mineLoaded;

/** Re-reads the account's orders, after placing or cancelling one. */
export function refreshMyOrders(): void {
  mineLoaded = false;
  loadMine();
}

/** Clears everything on sign-out, so the next account starts empty. */
export function clearOrders(): void {
  entries.clear();
  mine = [];
  mineLoaded = false;
  emit();
}
