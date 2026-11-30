import { PrimeNumberService } from './prime-number.service';

describe('PrimeNumberService', () => {
  let service: PrimeNumberService;

  beforeEach(() => {
    service = new PrimeNumberService();
  });

  describe('calculate', () => {
    it('should return primes in range', () => {
      const result = service.calculate({ startRange: 1, endRange: 20, showCount: true, showDensity: true });
      expect(result.isValid).toBe(true);
      expect(result.primes).toEqual([2, 3, 5, 7, 11, 13, 17, 19]);
      expect(result.totalCount).toBe(8);
    });

    it('should handle empty range (end < 2)', () => {
      const result = service.calculate({ startRange: 1, endRange: 1, showCount: true, showDensity: true });
      expect(result.primes).toEqual([]);
      expect(result.totalCount).toBe(0);
    });

    it('should calculate density', () => {
      const result = service.calculate({ startRange: 1, endRange: 10, showCount: true, showDensity: true });
      expect(result.density).toBe(40); // 4 primes out of 10 numbers
    });

    it('should return execution time', () => {
      const result = service.calculate({ startRange: 1, endRange: 100, showCount: true, showDensity: true });
      expect(result.executionTime).toBeGreaterThanOrEqual(0);
    });

    it('should throw on invalid input', () => {
      expect(() => service.calculate({ startRange: 10, endRange: 5, showCount: true, showDensity: true })).toThrow();
    });
  });

  describe('validate', () => {
    it('should return valid for good input', () => {
      const result = service.validate({ startRange: 1, endRange: 100 });
      expect(result.valid).toBe(true);
    });

    it('should return invalid when start >= end', () => {
      const result = service.validate({ startRange: 10, endRange: 5 });
      expect(result.valid).toBe(false);
    });

    it('should return invalid when end > max', () => {
      const result = service.validate({ startRange: 1, endRange: 2000000 });
      expect(result.valid).toBe(false);
    });

    it('should warn for large ranges', () => {
      const result = service.validate({ startRange: 1, endRange: 150000 });
      expect(result.valid).toBe(true);
      expect(result.warning).toContain('longer');
    });

    it('should return invalid for start < 1', () => {
      const result = service.validate({ startRange: 0, endRange: 10 });
      expect(result.valid).toBe(false);
    });
  });

  describe('sieveOfEratosthenes', () => {
    it('should return primes up to 20', () => {
      const primes = service.sieveOfEratosthenes(1, 20);
      expect(primes).toEqual([2, 3, 5, 7, 11, 13, 17, 19]);
    });

    it('should return empty for end < 2', () => {
      const primes = service.sieveOfEratosthenes(1, 1);
      expect(primes).toEqual([]);
    });

    it('should respect start range', () => {
      const primes = service.sieveOfEratosthenes(10, 30);
      expect(primes).toEqual([11, 13, 17, 19, 23, 29]);
    });
  });

  describe('calculatePrimeGaps', () => {
    it('should return gaps between consecutive primes', () => {
      const gaps = service.calculatePrimeGaps([2, 3, 5, 7, 11]);
      expect(gaps.length).toBe(4);
      // Gaps are sorted descending by gap size
      const firstGap = gaps.find((g) => g.startPrime === 2 && g.endPrime === 3);
      expect(firstGap).toBeDefined();
      expect(firstGap!.gap).toBe(1);
    });

    it('should return empty for single prime', () => {
      const gaps = service.calculatePrimeGaps([2]);
      expect(gaps).toEqual([]);
    });

    it('should sort by gap descending and limit to 10', () => {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
      const gaps = service.calculatePrimeGaps(primes);
      expect(gaps.length).toBeLessThanOrEqual(10);
      expect(gaps[0].gap).toBeGreaterThanOrEqual(gaps[1]?.gap ?? 0);
    });
  });

  describe('checkSinglePrime', () => {
    it('should return true for prime numbers', () => {
      expect(service.checkSinglePrime(2)).toBe(true);
      expect(service.checkSinglePrime(7)).toBe(true);
      expect(service.checkSinglePrime(13)).toBe(true);
    });

    it('should return false for non-prime numbers', () => {
      expect(service.checkSinglePrime(1)).toBe(false);
      expect(service.checkSinglePrime(4)).toBe(false);
      expect(service.checkSinglePrime(9)).toBe(false);
      expect(service.checkSinglePrime(0)).toBe(false);
      expect(service.checkSinglePrime(-5)).toBe(false);
    });
  });

  describe('nextPrime', () => {
    it('should return next prime after given number', () => {
      expect(service.nextPrime(2)).toBe(3);
      expect(service.nextPrime(3)).toBe(5);
      expect(service.nextPrime(10)).toBe(11);
      expect(service.nextPrime(20)).toBe(23);
    });
  });
});
