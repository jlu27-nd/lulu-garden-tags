'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { z } from 'zod';
import {
  cartItemSchema,
  freezeDesign,
  UNIT_PRICE_CENTS,
  type CartItem,
  type DesignConfig,
} from '@/lib/design';
const KEY = 'lulu-cart-v1';
type CartState = {
  items: CartItem[];
  ready: boolean;
  addItem: (design: DesignConfig, quantity: number) => boolean;
  error: string;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  count: number;
  subtotal: number;
  unitPriceCents: number;
  commerceEnabled: boolean;
  pricingApproved: boolean;
};
const CartContext = createContext<CartState | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]),
    [ready, setReady] = useState(false),
    [error, setError] = useState(''),
    [pricing, setPricing] = useState({
      unitPriceCents: UNIT_PRICE_CENTS,
      commerceEnabled: false,
      pricingApproved: false,
    });
  useEffect(() => {
    try {
      const data = localStorage.getItem(KEY);
      if (data) {
        const parsed = z.array(cartItemSchema).max(100).safeParse(JSON.parse(data));
        if (parsed.success) setItems(parsed.data);
      }
    } catch {
      /* A blocked browser store leaves an in-memory cart. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/settings', { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        const parsed = z
          .object({
            unitPriceCents: z.number().int().min(100).max(100000),
            commerceEnabled: z.boolean(),
            pricingApproved: z.boolean().default(false),
          })
          .safeParse(data);
        if (parsed.success) setPricing(parsed.data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(KEY, JSON.stringify(items));
      } catch {
        /* Storage is optional; checkout uses the in-memory configuration. */
      }
    }
  }, [items, ready]);
  const addItem = (design: DesignConfig, quantity: number) => {
    if (
      items.length >= 30 ||
      items.reduce((sum, item) => sum + item.quantity, 0) + quantity > 100
    ) {
      setError(
        'The basket supports up to 30 designs and 100 tags. For larger orders, please use the bulk order form.',
      );
      return false;
    }
    const item = cartItemSchema.parse({
      id: crypto.randomUUID(),
      design: freezeDesign(design),
      quantity,
    });
    setItems((current) => [...current, item]);
    setError('');
    return true;
  };
  const updateQuantity = (id: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) return;
    if (items.reduce((sum, item) => sum + (item.id === id ? quantity : item.quantity), 0) > 100) {
      setError('For more than 100 tags, please use the bulk order form.');
      return;
    }
    setError('');
    setItems((current) => current.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };
  return (
    <CartContext.Provider
      value={{
        items,
        ready,
        error,
        addItem,
        removeItem: (id) => setItems((current) => current.filter((item) => item.id !== id)),
        updateQuantity,
        clearCart: () => setItems([]),
        count: items.reduce((sum, item) => sum + item.quantity, 0),
        ...pricing,
        subtotal: items.reduce((sum, item) => sum + item.quantity * pricing.unitPriceCents, 0),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used within CartProvider');
  return value;
}
