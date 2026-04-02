import type { ValidationResult } from './types';
import type { ThresholdResult } from './thresholds';
declare const COMMENT_MARKER = "<!-- ucp-validation-bot -->";
export declare function formatPRComment(result: ValidationResult, thresholdResult: ThresholdResult): string;
export declare function formatStepSummary(result: ValidationResult, thresholdResult: ThresholdResult): string;
export { COMMENT_MARKER };
