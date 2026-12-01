import { PROVINCES } from './nepalLocations';

export function validDeliveryProvinces(value: unknown): value is string[] {
  return Array.isArray(value) && value.length >= 1 && value.length <= PROVINCES.length &&
    new Set(value).size === value.length && value.every(p => typeof p === 'string' && PROVINCES.includes(p));
}

export function deliversTo(coverage: unknown, province: string): boolean {
  return validDeliveryProvinces(coverage) && coverage.includes(province);
}

export function coverageLabel(coverage: unknown): string {
  return validDeliveryProvinces(coverage) ? `Delivers throughout: ${coverage.join(', ')}` : 'Delivery coverage not confirmed — ordering unavailable';
}