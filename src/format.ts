import type { ValidationResult } from './types';
import type { ThresholdResult } from './thresholds';

const COMMENT_MARKER = '<!-- ucp-validation-bot -->';

export function formatPRComment(
  result: ValidationResult,
  thresholdResult: ThresholdResult
): string {
  const statusIcon = thresholdResult.passed ? ':white_check_mark:' : ':x:';
  const statusText = thresholdResult.passed ? 'PASSED' : 'FAILED';

  const lines: string[] = [
    COMMENT_MARKER,
    `## ${statusIcon} UCP Validation ${statusText} for \`${result.domain}\``,
    '',
    '| Metric | Value |',
    '|--------|-------|',
    `| AI Readiness Score | **${result.ai_readiness.score}/100** |`,
    `| Grade | **${result.ai_readiness.grade}** |`,
    `| Level | ${result.ai_readiness.label} |`,
    `| UCP Profile | ${result.ucp.found ? 'Found' : 'Not Found'} |`,
    `| SDK Compliant | ${result.sdk_validation.compliant ? 'Yes' : 'No'} |`,
    '',
    '### Score Breakdown',
    '',
    '| Category | Score | Status |',
    '|----------|-------|--------|',
    `| UCP Profile | ${result.score_breakdown.ucp.score}/${result.score_breakdown.ucp.maxScore} | ${result.score_breakdown.ucp.status} |`,
    `| Schema.org | ${result.score_breakdown.schema.score}/${result.score_breakdown.schema.maxScore} | ${result.score_breakdown.schema.status} |`,
    `| Performance | ${result.score_breakdown.performance.score}/${result.score_breakdown.performance.maxScore} | ${result.score_breakdown.performance.status} |`,
  ];

  // Issues
  const errors = result.ucp.issues.filter(i => i.severity === 'error');
  const warnings = result.ucp.issues.filter(i => i.severity === 'warn');

  if (errors.length > 0 || warnings.length > 0) {
    lines.push('', `### Issues (${errors.length} errors, ${warnings.length} warnings)`, '');
    lines.push('| Severity | Code | Message |');
    lines.push('|----------|------|---------|');

    for (const issue of [...errors, ...warnings]) {
      const icon = issue.severity === 'error' ? ':red_circle:' : ':warning:';
      lines.push(`| ${icon} ${issue.severity} | \`${issue.code}\` | ${issue.message} |`);
    }
  }

  // Threshold failure reasons
  if (!thresholdResult.passed) {
    lines.push('', '### Threshold Failures', '');
    for (const reason of thresholdResult.reasons) {
      lines.push(`- :x: ${reason}`);
    }
  }

  lines.push(
    '',
    '---',
    `<sub>Validated by <a href="https://ucptools.dev?ref=github-action">UCP.tools</a> | <a href="https://ucptools.dev/results?domain=${encodeURIComponent(result.domain)}">Full Report</a></sub>`
  );

  return lines.join('\n');
}

export function formatStepSummary(
  result: ValidationResult,
  thresholdResult: ThresholdResult
): string {
  const statusIcon = thresholdResult.passed ? ':white_check_mark:' : ':x:';
  const statusText = thresholdResult.passed ? 'PASSED' : 'FAILED';

  const lines: string[] = [
    `# ${statusIcon} UCP Validation ${statusText}`,
    '',
    `**Domain:** ${result.domain}`,
    `**Score:** ${result.ai_readiness.score}/100 (Grade ${result.ai_readiness.grade})`,
    `**Level:** ${result.ai_readiness.label}`,
    `**UCP Profile:** ${result.ucp.found ? 'Found' : 'Not Found'}`,
    '',
    '## Score Breakdown',
    '',
    '| Category | Score | Status |',
    '|----------|-------|--------|',
    `| UCP Profile | ${result.score_breakdown.ucp.score}/${result.score_breakdown.ucp.maxScore} | ${result.score_breakdown.ucp.status} |`,
    `| Schema.org | ${result.score_breakdown.schema.score}/${result.score_breakdown.schema.maxScore} | ${result.score_breakdown.schema.status} |`,
    `| Performance | ${result.score_breakdown.performance.score}/${result.score_breakdown.performance.maxScore} | ${result.score_breakdown.performance.status} |`,
  ];

  const errors = result.ucp.issues.filter(i => i.severity === 'error');
  const warnings = result.ucp.issues.filter(i => i.severity === 'warn');

  if (errors.length > 0 || warnings.length > 0) {
    lines.push('', `## Issues (${errors.length} errors, ${warnings.length} warnings)`, '');
    for (const issue of [...errors, ...warnings]) {
      const icon = issue.severity === 'error' ? ':red_circle:' : ':warning:';
      lines.push(`- ${icon} **${issue.code}**: ${issue.message}`);
    }
  }

  if (!thresholdResult.passed) {
    lines.push('', '## Threshold Failures', '');
    for (const reason of thresholdResult.reasons) {
      lines.push(`- :x: ${reason}`);
    }
  }

  lines.push(
    '',
    '---',
    `*Validated by [UCP.tools](https://ucptools.dev?ref=github-action)*`
  );

  return lines.join('\n');
}

export { COMMENT_MARKER };
