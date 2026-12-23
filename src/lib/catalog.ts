import { useEffect, useState } from 'react';
import { supabase, Product, Seller } from './supabase';
export { shopHandle, shopUrl } from './shopLinks';

export interface Category { id?: string; slug: string; label: string; icon?: string; color?: string; sort_order?: number; is_active?: boolean; created_by_seller?: string | null }

export const DEFAULT_CATEGORIES: Category[] = [
  { slug: 'men', label: 'Men', icon: '👔' }, { slug: 'women', label: 'Women', icon: '👗' },
  { slug: 'kids', label: 'Kids', icon: '👶' }, { slug: 'streetwear', label: 'Streetwear', icon: '🧢' },
  { slug: 'old_money', label: 'Old Money', icon: '💼' }, { slug: 'budget', label: 'Budget Deals', icon: '💰' },
];

let cache: Category[] | null = null;
const listeners = new Set<(c: Category[]) => void>();

export async function refreshCategories(includeHidden = false) {
  let q = supabase.from('categories').select('*').order('sort_order', { ascending: true });
  if (!includeHidden) q = q.eq('is_active', true);
  const { data, error } = await q;
  const list = !error && data && data.length ? (data as Category[]) : DEFAULT_CATEGORIES;
  if (!includeHidden) { cache = list; listeners.forEach(l => l(list)); }
  return list;
}

export function useCategories() {
  const [cats, setCats] = useState<Category[]>(cache || DEFAULT_CATEGORIES);
  useEffect(() => { listeners.add(setCats); if (!cache) refreshCategories(); return () => { listeners.delete(setCats); }; }, []);
  return cats;
}

export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30);

export { scoreProduct, suggestTerms, searchProducts } from './productSearch';
