import type { CartItem } from '../contexts/CartContext';
import type { Product } from './supabase';
import { cartKey, itemStock } from './productVariants';

export const GUEST_CART_KEY = 'wearza_guest_cart_key';
export type SavedCartItem = { productId: string; quantity: number; variantId?: string; selectedSize?: string };

export function cartReferences(items: CartItem[]): SavedCartItem[] {
  return items.map(i => ({ productId: i.product.id, quantity: i.quantity, variantId: i.variantId, selectedSize: i.selectedSize }));
}

export function restoreCart(saved: unknown, products: Product[]): CartItem[] {
  if (!Array.isArray(saved)) return [];
  const result = new Map<string, CartItem>();
  for (const row of saved) {
    if (!row || typeof row !== 'object' || !Number.isInteger(row.quantity) || row.quantity < 1) continue;
    const product = products.find(p => p.id === row.productId && p.is_active);
    if (!product || (product.variants?.length && !product.variants.some(v => v.id === row.variantId))) continue;
    const item: CartItem = { product, quantity: row.quantity, variantId: row.variantId, selectedSize: row.selectedSize };
    if (itemStock(item) < 1) continue;
    item.quantity = Math.min(itemStock(item), row.quantity);
    result.set(cartKey(item), item);
  }
  return [...result.values()];
}

export function getCartKey(storage: Pick<Storage, 'getItem' | 'setItem'>): { token: string; existing: boolean } {
  const saved = storage.getItem(GUEST_CART_KEY);
  if (saved && /^[a-f0-9]{64}$/.test(saved)) return { token: saved, existing: true };
  const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
  storage.setItem(GUEST_CART_KEY, token);
  return { token, existing: false };
}