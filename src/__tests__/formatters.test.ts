import { describe, it, expect } from 'vitest';
import { fmt, pct } from '../utils/formatters';

describe('Formatters Utils', () => {
  describe('fmt()', () => {
    it('should format a number to Rupiah string correctly', () => {
      expect(fmt(150000)).toBe('Rp 150.000');
      expect(fmt(0)).toBe('Rp 0');
      expect(fmt(2500000)).toBe('Rp 2.500.000');
    });
  });

  describe('pct()', () => {
    it('should calculate discount percentage correctly', () => {
      // Original: 100000, Price: 80000 -> 20% discount
      expect(pct(100000, 80000)).toBe(20);
      // Original: 50000, Price: 25000 -> 50% discount
      expect(pct(50000, 25000)).toBe(50);
    });
  });
});
