export interface ThresholdResult {
    passed: boolean;
    reasons: string[];
}
export declare function evaluateThresholds(score: number, grade: string, failOnGrade?: string, failOnScore?: string): ThresholdResult;
