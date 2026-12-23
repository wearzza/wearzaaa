import type { Product } from './supabase';
import type { Category } from './catalog';

const SYN: Record<string, string[]> = {
  tshirt: ['t-shirt', 'tee', 'tshirt'], tee: ['tshirt', 't-shirt'], pant: ['pants', 'trouser', 'jeans'], pants: ['pant', 'trouser'],
  jeans: ['denim', 'pant'], hoodie: ['hoody', 'sweatshirt'], dress: ['gown', 'frock'], shoe: ['shoes', 'sneaker', 'footwear'],
  sneaker: ['shoe', 'sneakers'], jacket: ['coat', 'blazer'], kurta: ['kurti'], kurti: ['kurta'], cap: ['hat'],
  boys: ['men', 'kids'], girls: ['women', 'kids'], ladies: ['women'], gents: ['men'], male: ['men'], female: ['women'], cheap: ['budget'],
};
const norm = (s: string) => s.toLowerCase().replace(/t[ -]?shirts?/g, 'tshirt').normalize('NFKD').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
function close(a: string, b: string) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
  if (a.length === b.length) {
    const diff = [...a].map((c, i) => c !== b[i] ? i : -1).filter(i => i >= 0);
    if (diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]]) return true;
  }
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

export function scoreProduct(p: Product, query: string, cats: Category[] = []) {
  const q = norm(query);
  if (!q) return 1;
  const name = norm(p.name), desc = norm(p.description || ''), shop = norm(p.sellers?.business_name || '');
  const catSlugs = (p.categories?.length ? p.categories : [p.category]) as string[];
  const catText = norm(catSlugs.map(c => `${c} ${cats.find(x => x.slug === c)?.label || ''}`).join(' '));
  const optionText = norm((p.variants || []).map(v => `${v.size} ${v.color}`).join(' '));
  const words = { name: name.split(' '), all: `${name} ${desc} ${shop} ${catText} ${optionText}`.split(' ') };
  let score = name.includes(q) ? 50 : 0;
  for (const t of q.split(' ').filter(t => !['for', 'and', 'the', 'a', 'of'].includes(t))) {
    const variants = [...new Set([t, t.length > 3 ? t.replace(/s$/, '') : t, ...(SYN[t] || [])].map(norm))];
    let best = 0;
    for (const v of variants) {
      if (words.name.some(w => w.startsWith(v))) best = Math.max(best, 10);
      else if (catText.split(' ').includes(v)) best = Math.max(best, 8);
      else if (shop.split(' ').some(w => w.startsWith(v))) best = Math.max(best, 6);
      else if (desc.split(' ').some(w => w.startsWith(v))) best = Math.max(best, 4);
       else if (optionText.split(' ').includes(v)) best = Math.max(best, 5);
      else if (words.all.some(w => close(w, v))) best = Math.max(best, 3);
    }
    if (!best) return 0;
    score += best;
  }
  return score + Math.min(p.avg_rating || 0, 5);
}

/** Only suggest real matching listings, never unrelated popular phrases. */
export function suggestTerms(products: Product[], query: string, limit = 6) {
  const q = norm(query);
  if (!q) return [];
  return [...new Set(searchProducts(products, query).map(p => p.name))]
    .filter(name => norm(name) !== q).slice(0, limit);
}

export function searchProducts(products: Product[], query: string, cats: Category[] = []) {
  return products.filter(p => p.is_active).map(p => ({ p, s: scoreProduct(p, query, cats) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.p);
}

export interface SearchFilters { category: string; min: number; max: number; rating: number; sale: boolean; size: string; color: string; inStock: boolean; freeDelivery: boolean }
export function matchingOptionPrices(p: Product, f: SearchFilters) {
  if (p.variants?.length) return p.variants.filter(v => (!f.size || v.size === f.size) && (!f.color || v.color === f.color) && (!f.inStock || v.stock > 0)).map(v => v.price);
  return !f.size && !f.color && (!f.inStock || p.stock > 0) ? [p.real_price] : [];
}
export function filterSearchProducts(products: Product[], f: SearchFilters) {
  return products.filter(p => p.is_active && (!f.category || (p.categories?.length ? p.categories : [p.category]).includes(f.category as Product['category']))
    && p.avg_rating >= f.rating && (!f.freeDelivery || p.free_delivery)
    && matchingOptionPrices(p, f).some(price => price >= f.min && price <= f.max && (!f.sale || (p.cut_price || 0) > price)));
}
