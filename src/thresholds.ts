import type { Grade } from './types';

const GRADE_ORDER: Record<Grade, number> = { A: 5, B: 4, C: 3, D: 2, F: 1 };

function isValidGrade(value: string): value is Grade {
  return value in GRADE_ORDER;
}

export interface ThresholdResult {
  passed: boolean;
  reasons: string[];
}

export function evaluateThresholds(
  score: number,
  grade: string,
  failOnGrade?: string,
  failOnScore?: string
): ThresholdResult {
  const reasons: string[] = [];

  if (failOnGrade) {
    const threshold = failOnGrade.toUpperCase();
    const actual = grade.toUpperCase();
    if (isValidGrade(threshold) && isValidGrade(actual)) {
      if (GRADE_ORDER[actual] <= GRADE_ORDER[threshold]) {
        reasons.push(
          `Grade ${actual} does not meet threshold ${threshold} (fails on ${threshold} or worse)`
        );
      }
    }
  }

  if (failOnScore) {
    const threshold = parseInt(failOnScore, 10);
    if (!isNaN(threshold) && score < threshold) {
      reasons.push(
        `Score ${score} is below threshold ${threshold}`
      );
    }
  }

  return { passed: reasons.length === 0, reasons };
}
