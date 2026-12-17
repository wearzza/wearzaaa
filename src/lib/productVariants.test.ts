import { describe, expect, test } from 'bun:test';
import { buildVariantOptions, cartKey, deliveryLabel, hasCustomVariantPricing, itemPrice, itemStock, sizeLabel, stockAlerts, uniformVariantPrices, validateVariants, variantSummary, type ProductVariant } from './productVariants';
import type { Product } from './supabase';

const options: ProductVariant[] = [
  { id: 'small-black', size: 'S', color: 'Black', price: 500, stock: 3 },
  { id: 'large-black', size: 'L', color: 'Black', price: 650, stock: 2, width: 52, length: 70 },
  { id: 'large-red', size: 'L', color: 'Red', price: 700, stock: 0 },
];
const product = { id: 'shirt', name: 'Test shirt', is_active: true, real_price: 500, stock: 5, variants: options } as Product;
describe('Seller listing options', () => {
  test('clothes and shoes use different size units', () => {
    expect(validateVariants(options, 'clothing', 'letter')).toBe('');
    expect(validateVariants([{ ...options[0], size: '42' }], 'shoes', 'EU')).toBe('');
    expect(validateVariants(options, 'shoes', 'letter')).not.toBe('');
    expect(validateVariants(options, 'clothing', 'EU')).not.toBe('');
    expect(sizeLabel('42', 'EU')).toBe('EU 42');
    expect(sizeLabel('32', 'waist_in')).toBe('32 in waist');
  });
  test('width and length are optional per size but positive when entered', () => {
    expect(validateVariants([options[0]], 'clothing', 'letter')).toBe('');
    expect(validateVariants([options[1]], 'clothing', 'letter')).toBe('');
    expect(validateVariants([{ ...options[1], width: -1 }], 'clothing', 'letter')).not.toBe('');
    expect(validateVariants([{ ...options[1], length: 0 }], 'clothing', 'letter')).not.toBe('');
  });
  test('each size and color can have a different selling price', () => {
    expect(itemPrice({ product, variantId: 'small-black' })).toBe(500);
    expect(itemPrice({ product, variantId: 'large-black' })).toBe(650);
    expect(itemPrice({ product, variantId: 'large-red' })).toBe(700);
    expect(variantSummary(options, 999, 999)).toEqual({ price: 500, stock: 5 });
    expect(hasCustomVariantPricing(options)).toBe(true);
  });
  test('different size and color prices are optional and one default price can apply to every option', () => {
    const uniform = uniformVariantPrices(options, 800);
    expect(validateVariants(uniform, 'clothing', 'letter')).toBe('');
    expect(hasCustomVariantPricing(uniform)).toBe(false);
    expect(itemPrice({ product: { ...product, variants: uniform }, variantId: 'small-black' })).toBe(800);
    expect(itemPrice({ product: { ...product, variants: uniform }, variantId: 'large-red' })).toBe(800);
    expect(variantSummary(uniform, 999, 999)).toEqual({ price: 800, stock: 5 });
  });
  test('cart identity distinguishes both size and color of the same listing', () => {
    expect(cartKey({ product, variantId: 'large-black' })).not.toBe(cartKey({ product, variantId: 'large-red' }));
    expect(cartKey({ product, variantId: 'small-black' })).not.toBe(cartKey({ product, variantId: 'large-black' }));
  });
  test('stock belongs to the selected size and color, including sold-out options', () => {
    expect(itemStock({ product, variantId: 'small-black' })).toBe(3);
    expect(itemStock({ product, variantId: 'large-black' })).toBe(2);
    expect(itemStock({ product, variantId: 'large-red' })).toBe(0);
  });
  test('updating combinations preserves existing prices, stock and stable IDs', () => {
    const updated = buildVariantOptions(options, ['S', 'L'], ['Black', 'Red'], 800, 4, true);
    expect(updated.find(v => v.id === 'large-red')).toEqual(options[2]);
    expect(updated.find(v => v.id === 'large-black')).toEqual(options[1]);
    expect(updated.find(v => v.size === 'S' && v.color === 'Red')).toMatchObject({ price: 800, stock: 4 });
    expect(variantSummary(updated, 0, 0)).toEqual({ price: 500, stock: 9 });
  });
  test('adding just one combination does not create unwanted size and color pairs', () => {
    const added = buildVariantOptions(options, ['XL'], ['Blue'], 900, 6, true);
    expect(added).toHaveLength(1);
    expect(added[0]).toMatchObject({ size: 'XL', color: 'Blue', price: 900, stock: 6 });
    expect(validateVariants([...options, ...added], 'clothing', 'letter')).toBe('');
  });
  test('free delivery supports one, some or all items without declaring paid items free', () => {
    expect(deliveryLabel([{ free_delivery: true }])).toBe('Free delivery');
    expect(deliveryLabel([{ free_delivery: true }, { free_delivery: true }])).toBe('Free delivery');
    expect(deliveryLabel([{ free_delivery: true }, { free_delivery: false }])).not.toBe('Free delivery');
    expect(deliveryLabel([{ free_delivery: false }])).not.toBe('Free delivery');
  });
  test('duplicate options, invalid price and fractional stock cannot be published', () => {
    expect(validateVariants([options[0], { ...options[0], id: 'another' }], 'clothing', 'letter')).not.toBe('');
    expect(validateVariants([{ ...options[0], price: 0 }], 'clothing', 'letter')).not.toBe('');
    expect(validateVariants([{ ...options[0], stock: 1.5 }], 'clothing', 'letter')).not.toBe('');
  });
  test('low-stock alerts identify the exact size and color before it sells out', () => {
    const alerts = stockAlerts([product]);
    expect(alerts).toHaveLength(3);
    expect(alerts.find(a => a.variantId === 'small-black')).toMatchObject({ productName: product.name, optionLabel: 'S · Black', stock: 3, status: 'low_stock' });
    expect(alerts.find(a => a.variantId === 'large-black')).toMatchObject({ optionLabel: 'L · Black', stock: 2, status: 'low_stock' });
    expect(alerts.find(a => a.variantId === 'large-red')).toMatchObject({ optionLabel: 'L · Red', stock: 0, status: 'sold_out' });
    expect(stockAlerts([{ ...product, variants: [{ ...options[0], stock: 6 }] }])).toEqual([]);
  });
  test('hidden listings do not create stock alerts and base stock remains supported', () => {
    expect(stockAlerts([{ ...product, is_active: false }])).toEqual([]);
    expect(stockAlerts([{ ...product, variants: [], stock: 4 }])).toEqual([
      { productId: 'shirt', productName: product.name, variantId: null, optionLabel: 'Whole listing', stock: 4, status: 'low_stock' },
    ]);
  });
});