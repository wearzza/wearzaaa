import { expect, test } from 'bun:test';
import { searchProducts, suggestTerms, filterSearchProducts, type SearchFilters } from './productSearch';
import type { Product } from './supabase';
const shirt = { id: 'shirt', name: 'Classic T-shirt', category: 'men', real_price: 800, stock: 3, avg_rating: 4.5, is_active: true, free_delivery: true, variants: [{ id: 'b', size: 'M', color: 'Black', stock: 3, price: 1200 }, { id: 'r', size: 'S', color: 'Red', stock: 0, price: 800 }] } as Product;
const dress = { ...shirt, id: 'dress', name: 'Women Dress', category: 'women', variants: [] } as Product;
const filters: SearchFilters = { category: '', min: 0, max: Infinity, rating: 0, sale: false, size: '', color: '', inStock: false, freeDelivery: false };
test('search matches clothing synonyms, reordered words and a transposed typo without matching women as men', () => {
  for (const q of ['black tshirt men', 'men t-shirt black', 'tshrit']) expect(searchProducts([shirt, dress], q).map(p => p.id)).toEqual(['shirt']);
  expect(searchProducts([dress], 'men')).toEqual([]);
});
test('suggestions come only from matching active listings', () => {
  expect(suggestTerms([shirt, dress, { ...shirt, name: 'Hidden tee', is_active: false }], 'tee')).toEqual(['Classic T-shirt']);
  expect(suggestTerms([shirt], 'hoodie')).toEqual([]);
});
test('size, color, stock and price must match the same option', () => {
  expect(filterSearchProducts([shirt], { ...filters, size: 'S', color: 'Black' })).toEqual([]);
  expect(filterSearchProducts([shirt], { ...filters, color: 'Red', inStock: true })).toEqual([]);
  expect(filterSearchProducts([shirt], { ...filters, color: 'Black', max: 1000 })).toEqual([]);
  expect(filterSearchProducts([shirt], { ...filters, color: 'Black', max: 1500, inStock: true })).toEqual([shirt]);
});
test('delivery, rating, sale and category filters exclude nonmatching listings', () => {
  expect(filterSearchProducts([shirt], { ...filters, freeDelivery: true, rating: 4, category: 'men' })).toEqual([shirt]);
  expect(filterSearchProducts([shirt], { ...filters, rating: 5 })).toEqual([]);
  expect(filterSearchProducts([shirt], { ...filters, sale: true })).toEqual([]);
  expect(filterSearchProducts([shirt], { ...filters, category: 'women' })).toEqual([]);
});
