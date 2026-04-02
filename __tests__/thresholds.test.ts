import { evaluateThresholds } from '../src/thresholds';

describe('evaluateThresholds', () => {
  describe('grade thresholds', () => {
    it('passes when grade is better than threshold', () => {
      const result = evaluateThresholds(85, 'B', 'D');
      expect(result.passed).toBe(true);
      expect(result.reasons).toHaveLength(0);
    });

    it('fails when grade equals threshold', () => {
      const result = evaluateThresholds(45, 'D', 'D');
      expect(result.passed).toBe(false);
      expect(result.reasons).toHaveLength(1);
      expect(result.reasons[0]).toContain('Grade D');
    });

    it('fails when grade is worse than threshold', () => {
      const result = evaluateThresholds(30, 'F', 'D');
      expect(result.passed).toBe(false);
      expect(result.reasons[0]).toContain('Grade F');
    });

    it('passes when grade A with threshold D', () => {
      const result = evaluateThresholds(95, 'A', 'D');
      expect(result.passed).toBe(true);
    });

    it('fails when grade B with threshold B', () => {
      const result = evaluateThresholds(80, 'B', 'B');
      expect(result.passed).toBe(false);
    });

    it('handles case-insensitive grades', () => {
      const result = evaluateThresholds(30, 'f', 'd');
      expect(result.passed).toBe(false);
    });
  });

  describe('score thresholds', () => {
    it('passes when score is above threshold', () => {
      const result = evaluateThresholds(72, 'C', undefined, '60');
      expect(result.passed).toBe(true);
    });

    it('fails when score is below threshold', () => {
      const result = evaluateThresholds(59, 'D', undefined, '60');
      expect(result.passed).toBe(false);
      expect(result.reasons[0]).toContain('Score 59');
    });

    it('passes when score equals threshold', () => {
      const result = evaluateThresholds(60, 'C', undefined, '60');
      expect(result.passed).toBe(true);
    });
  });

  describe('combined thresholds', () => {
    it('passes when both thresholds met', () => {
      const result = evaluateThresholds(85, 'B', 'D', '60');
      expect(result.passed).toBe(true);
    });

    it('fails when grade fails but score passes', () => {
      const result = evaluateThresholds(65, 'C', 'C', '60');
      expect(result.passed).toBe(false);
      expect(result.reasons).toHaveLength(1);
    });

    it('fails when score fails but grade passes', () => {
      const result = evaluateThresholds(50, 'B', 'D', '60');
      expect(result.passed).toBe(false);
      expect(result.reasons).toHaveLength(1);
    });

    it('reports both failures when both fail', () => {
      const result = evaluateThresholds(30, 'F', 'D', '60');
      expect(result.passed).toBe(false);
      expect(result.reasons).toHaveLength(2);
    });
  });

  describe('no thresholds', () => {
    it('always passes when no thresholds configured', () => {
      const result = evaluateThresholds(0, 'F');
      expect(result.passed).toBe(true);
    });

    it('passes with empty strings', () => {
      const result = evaluateThresholds(0, 'F', '', '');
      expect(result.passed).toBe(true);
    });
  });
});
