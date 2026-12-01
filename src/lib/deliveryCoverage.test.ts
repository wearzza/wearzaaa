import { describe, expect, test } from 'bun:test';
import { deliversTo, validDeliveryProvinces } from './deliveryCoverage';
import { PROVINCES } from './nepalLocations';

describe('Province delivery commitments', () => {
  test('a seller must choose at least one province', () => {
    expect(validDeliveryProvinces([])).toBe(false);
    expect(validDeliveryProvinces(['Bagmati'])).toBe(true);
  });
  test('customers can order only within the selected coverage', () => {
    expect(deliversTo(['Bagmati'], 'Bagmati')).toBe(true);
    expect(deliversTo(['Bagmati'], 'Koshi')).toBe(false);
    expect(deliversTo(undefined, 'Bagmati')).toBe(false);
  });
  test('coverage uses real, distinct Nepal provinces', () => {
    expect(validDeliveryProvinces(['Unknown'])).toBe(false);
    expect(validDeliveryProvinces(['Bagmati', 'Bagmati'])).toBe(false);
    expect(validDeliveryProvinces(PROVINCES)).toBe(true);
  });
});