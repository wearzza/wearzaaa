import { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import { Product, supabase } from '../lib/supabase';
import { cartKey, itemPrice, itemStock, selectionFor } from '../lib/productVariants';
import { cartReferences, getCartKey, restoreCart } from '../lib/guestCart';
import { loadPublicProducts } from '../lib/storefront';

export interface CartItem { product: Product; quantity: number; selectedSize?: string; variantId?: string; }

interface CartCtx {
  items: CartItem[];
  addToCart: (p: Product, qty?: number, selectedSize?: string, variantId?: string) => boolean;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  savingMessage: string;
  retryStorage: () => void;
  restoring: boolean;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [savingMessage, setSavingMessage] = useState('Restoring your saved cart…');
  const [retry, setRetry] = useState(0);
  const token = useRef('');
  const hydrated = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let cancelled = false;
    async function restore() {
      try {
        const key = getCartKey(localStorage);
        token.current = key.token;
        if (key.existing) {
          const { data, error } = await supabase.rpc('wearza_guest_cart', { _token: key.token });
          if (error) throw error;
          const products = Array.isArray(data) && data.length ? await loadPublicProducts() : [];
          if (cancelled) return;
          setItems(restoreCart(data, products));
        }
        if (!cancelled) { hydrated.current = true; setReady(true); setSavingMessage(''); }
      } catch {
        if (!cancelled) setSavingMessage('Your saved cart could not load. Retry before adding items so it stays safe.');
      }
    }
    if (!hydrated.current) void restore();
    return () => { cancelled = true; };
  }, [retry]);

  useEffect(() => {
    if (!ready) return;
    const references = cartReferences(items);
    setSavingMessage('Saving your cart…');
    queue.current = queue.current.catch(() => {}).then(async () => {
      const { error } = await supabase.rpc('wearza_guest_cart', { _token: token.current, _items: references });
      if (error) throw error;
    });
    const current = queue.current;
    void current.then(() => {
      if (queue.current === current) setSavingMessage('Cart saved for your next visit on this browser.');
    }).catch(() => {
      if (queue.current === current) setSavingMessage('Your cart could not save. Keep this page open and retry.');
    });
  }, [items, ready, retry]);

  const addToCart = useCallback((p: Product, qty = 1, selectedSize?: string, variantId?: string) => {
    if (!ready) return false;
    const variant = selectionFor(p, variantId);
    if (!p.is_active || (p.variants?.length && !variant)) return false;
    const item = { product: p, quantity: qty, selectedSize: variant?.size || selectedSize, variantId };
    if (itemStock(item) < 1 || qty < 1) return false;
    setItems(prev => {
      const ex = prev.find(i => cartKey(i) === cartKey(item));
      return ex
        ? prev.map(i => cartKey(i) === cartKey(item) ? { ...item, quantity: Math.min(itemStock(item), i.quantity + qty) } : i)
        : [...prev, { ...item, quantity: Math.min(itemStock(item), qty) }];
    });
    return true;
  }, [ready]);

  const removeFromCart = useCallback((id: string) => setItems(p => p.filter(i => cartKey(i) !== id)), []);

  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) setItems(p => p.filter(i => cartKey(i) !== id));
    else setItems(p => p.map(i => cartKey(i) === id ? { ...i, quantity: Math.min(itemStock(i), qty) } : i));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  return (
    <Ctx.Provider value={{
      items, addToCart, removeFromCart, updateQty, clearCart,
      savingMessage, retryStorage: () => setRetry(n => n + 1), restoring: !ready,
      totalItems: items.reduce((s, i) => s + i.quantity, 0),
      totalPrice: items.reduce((s, i) => s + itemPrice(i) * i.quantity, 0),
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart outside CartProvider');
  return c;
}
