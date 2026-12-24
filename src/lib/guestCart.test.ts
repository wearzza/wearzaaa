import { describe, expect, test } from 'bun:test';
import { cartReferences, getCartKey, restoreCart } from './guestCart';
import type { Product } from './supabase';

const product = { id: 'shirt', is_active: true, stock: 20, variants: [
  { id: 'red-m', size: 'M', color: 'Red', stock: 3, price: 400 },
  { id: 'blue-l', size: 'L', color: 'Blue', stock: 8, price: 500 },
] } as Product;

describe('returning guest cart', () => {
  test('keeps a single private identity over repeated visits', () => {
    const values = new Map<string, string>();
    const storage = { getItem: (k: string) => values.get(k) || null, setItem: (k: string, v: string) => { values.set(k, v); } };
    const first = getCartKey(storage);
    expect(first.existing).toBe(false);
    expect(getCartKey(storage)).toEqual({ token: first.token, existing: true });
    expect(getCartKey(storage).token).toBe(first.token);
  });
  test('restores different sizes/colors and quantities on return', () => {
    const items = restoreCart([{ productId: 'shirt', variantId: 'red-m', quantity: 2 }, { productId: 'shirt', variantId: 'blue-l', quantity: 5 }], [product]);
    expect(items.map(i => [i.variantId, i.quantity])).toEqual([['red-m', 2], ['blue-l', 5]]);
    expect(restoreCart(cartReferences(items), [product])).toEqual(items);
  });
  test('uses current stock and excludes removed or sold-out options', () => {
    expect(restoreCart([{ productId: 'shirt', variantId: 'red-m', quantity: 20 }, { productId: 'shirt', variantId: 'removed', quantity: 1 }], [product]).map(i => i.quantity)).toEqual([3]);
    expect(restoreCart([{ productId: 'shirt', variantId: 'red-m', quantity: 2 }], [{ ...product, is_active: false }])).toEqual([]);
  });
  test('empty saved cart stays empty rather than bringing removed items back', () => {
    expect(cartReferences([])).toEqual([]);
    expect(restoreCart([], [product])).toEqual([]);
  });
});