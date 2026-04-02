import { formatPRComment, formatStepSummary } from '../src/format';
import type { ValidationResult } from '../src/types';
import type { ThresholdResult } from '../src/thresholds';

const makeResult = (overrides: Partial<ValidationResult> = {}): ValidationResult => ({
  ok: true,
  domain: 'example.com',
  profile_url: 'https://example.com/.well-known/ucp',
  ucp_version: '2025-01-15',
  ai_readiness: { score: 85, grade: 'B', level: 'optimized', label: 'AI Optimized' },
  score_breakdown: {
    ucp: { score: 25, maxScore: 30, status: 'pass' },
    schema: { score: 35, maxScore: 40, status: 'pass' },
    performance: { score: 25, maxScore: 30, status: 'pass' },
    total: 85,
    maxTotal: 100,
  },
  sdk_validation: { validated: true, sdk_version: '0.1.0', compliant: true },
  ucp: { found: true, score: 90, issues: [] },
  issues: [],
  ...overrides,
});

const passedThreshold: ThresholdResult = { passed: true, reasons: [] };
const failedThreshold: ThresholdResult = {
  passed: false,
  reasons: ['Grade C does not meet threshold B (fails on B or worse)'],
};

describe('formatPRComment', () => {
  it('includes the marker comment', () => {
    const comment = formatPRComment(makeResult(), passedThreshold);
    expect(comment).toContain('<!-- ucp-validation-bot -->');
  });

  it('shows PASSED for passing thresholds', () => {
    const comment = formatPRComment(makeResult(), passedThreshold);
    expect(comment).toContain('PASSED');
    expect(comment).toContain(':white_check_mark:');
  });

  it('shows FAILED for failing thresholds', () => {
    const comment = formatPRComment(makeResult(), failedThreshold);
    expect(comment).toContain('FAILED');
    expect(comment).toContain(':x:');
  });

  it('includes score and grade', () => {
    const comment = formatPRComment(makeResult(), passedThreshold);
    expect(comment).toContain('85/100');
    expect(comment).toContain('**B**');
  });

  it('includes score breakdown', () => {
    const comment = formatPRComment(makeResult(), passedThreshold);
    expect(comment).toContain('25/30');
    expect(comment).toContain('35/40');
  });

  it('includes issues when present', () => {
    const result = makeResult({
      ucp: {
        found: true,
        score: 60,
        issues: [
          { severity: 'error', code: 'UCP_ENDPOINT_NOT_HTTPS', message: 'Endpoints must use HTTPS' },
          { severity: 'warn', code: 'UCP_ENDPOINT_TRAILING_SLASH', message: 'Remove trailing slash' },
        ],
      },
    });
    const comment = formatPRComment(result, passedThreshold);
    expect(comment).toContain('UCP_ENDPOINT_NOT_HTTPS');
    expect(comment).toContain('1 errors, 1 warnings');
  });

  it('includes ucptools.dev link', () => {
    const comment = formatPRComment(makeResult(), passedThreshold);
    expect(comment).toContain('ucptools.dev');
  });

  it('shows threshold failure reasons', () => {
    const comment = formatPRComment(makeResult(), failedThreshold);
    expect(comment).toContain('Threshold Failures');
    expect(comment).toContain('Grade C does not meet threshold B');
  });
});

describe('formatStepSummary', () => {
  it('includes domain and score', () => {
    const summary = formatStepSummary(makeResult(), passedThreshold);
    expect(summary).toContain('example.com');
    expect(summary).toContain('85/100');
    expect(summary).toContain('Grade B');
  });

  it('shows PASSED header for passing result', () => {
    const summary = formatStepSummary(makeResult(), passedThreshold);
    expect(summary).toContain('PASSED');
  });

  it('shows FAILED header for failing result', () => {
    const summary = formatStepSummary(makeResult(), failedThreshold);
    expect(summary).toContain('FAILED');
  });
});
