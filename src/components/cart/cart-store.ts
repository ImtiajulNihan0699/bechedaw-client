import type { Listing } from "@/types";

export type CartItem = {
  listingId: string;
  title: string;
  price: number;
  image?: string | null;
  quantity: number;
  /** How many the seller had in stock when the item was saved. */
  available: number;
  /** Who is selling it, so a seller is kept from buying their own listing.
   *  Optional: carts saved before this field simply skip that check and the
   *  backend still rejects a self-purchase. */
  sellerId?: string | null;
};

export type CartSnapshot = {
  items: CartItem[];
  /** False until the browser's saved cart has been read. */
  ready: boolean;
};

const STORAGE_KEY = "bechedaw.cart";

/** Shared, stable snapshot used while rendering on the server. */
const SERVER_SNAPSHOT: CartSnapshot = { items: [], ready: false };

const listeners = new Set<() => void>();

let snapshot: CartSnapshot = SERVER_SNAPSHOT;

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) return [];

    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function persist(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // A blocked or full storage quota must not break the page.
  }
}

/** Replaces the snapshot with a new object so subscribers re-render. */
function commit(items: CartItem[], { save = true } = {}) {
  snapshot = { items, ready: true };

  if (save && typeof window !== "undefined") persist(items);

  for (const listener of listeners) listener();
}

export function subscribeToCart(listener: () => void) {
  // The first subscriber loads whatever the browser saved earlier.
  if (!snapshot.ready && typeof window !== "undefined") {
    commit(readStoredCart(), { save: false });
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getCartSnapshot(): CartSnapshot {
  return snapshot;
}

export function getCartServerSnapshot(): CartSnapshot {
  return SERVER_SNAPSHOT;
}

export function addToCart(listing: Listing, quantity = 1) {
  const existing = snapshot.items.find(
    (item) => item.listingId === listing._id
  );

  if (existing) {
    commit(
      snapshot.items.map((item) =>
        item.listingId === listing._id
          ? {
              ...item,
              quantity: Math.min(item.quantity + quantity, listing.quantity),
            }
          : item
      )
    );

    return;
  }

  commit([
    ...snapshot.items,
    {
      listingId: listing._id,
      title: listing.title,
      price: listing.price,
      image: listing.images?.[0] ?? null,
      quantity,
      available: listing.quantity,
      sellerId: listing.sellerId ?? listing.seller?._id ?? null,
    },
  ]);
}

export function removeFromCart(listingId: string) {
  commit(snapshot.items.filter((item) => item.listingId !== listingId));
}

export function setCartQuantity(listingId: string, quantity: number) {
  commit(
    quantity <= 0
      ? snapshot.items.filter((item) => item.listingId !== listingId)
      : snapshot.items.map((item) =>
          item.listingId === listingId ? { ...item, quantity } : item
        )
  );
}

export function clearCart() {
  commit([]);
}

export function countItems(items: CartItem[]) {
  return items.reduce((total, item) => total + item.quantity, 0);
}

/** Display-only subtotal; the backend prices each order itself. */
export function subtotalOf(items: CartItem[]) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}
