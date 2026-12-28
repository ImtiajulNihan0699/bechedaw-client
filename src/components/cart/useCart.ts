"use client";

import { useSyncExternalStore } from "react";

import {
  addToCart,
  clearCart,
  countItems,
  getCartServerSnapshot,
  getCartSnapshot,
  removeFromCart,
  setCartQuantity,
  subscribeToCart,
  subtotalOf,
} from "@/components/cart/cart-store";

/**
 * Reads the cart that lives in localStorage.
 *
 * useSyncExternalStore is what keeps server and client render in step: it
 * renders the empty server snapshot during hydration, then swaps in the saved
 * cart, so there is no mismatch and no setState inside an effect.
 */
export function useCart() {
  const { items, ready } = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getCartServerSnapshot
  );

  return {
    items,
    ready,
    count: countItems(items),
    subtotal: subtotalOf(items),
    addItem: addToCart,
    removeItem: removeFromCart,
    setQuantity: setCartQuantity,
    clear: clearCart,
  };
}
