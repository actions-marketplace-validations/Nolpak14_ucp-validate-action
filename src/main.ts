import * as core from '@actions/core';
import { validateDomain, ApiError } from './api';
import { evaluateThresholds } from './thresholds';
import { formatPRComment, formatStepSummary } from './format';
import { postOrUpdateComment } from './comment';

async function run(): Promise<void> {
  try {
    // Read inputs
    const domain = core.getInput('domain', { required: true });
    const failOnGrade = core.getInput('fail-on-grade');
    const failOnScore = core.getInput('fail-on-score');
    const shouldComment = core.getInput('comment') === 'true';
    const apiKey = core.getInput('api-key');
    const apiUrl = core.getInput('api-url');
    const token = core.getInput('token');

    // Validate domain input
    if (!domain.trim()) {
      core.setFailed('Input "domain" is required');
      return;
    }

    // Call API
    core.info(`Validating UCP profile for ${domain}...`);
    const result = await validateDomain(domain, apiUrl, apiKey || undefined);

    // Evaluate thresholds
    const thresholdResult = evaluateThresholds(
      result.ai_readiness.score,
      result.ai_readiness.grade,
      failOnGrade || undefined,
      failOnScore || undefined
    );

    // Set outputs
    core.setOutput('score', result.ai_readiness.score.toString());
    core.setOutput('grade', result.ai_readiness.grade);
    core.setOutput('ucp-found', result.ucp.found.toString());
    core.setOutput('passed', thresholdResult.passed.toString());
    core.setOutput('result-json', JSON.stringify(result));

    // Write step summary
    const summary = formatStepSummary(result, thresholdResult);
    await core.summary.addRaw(summary).write();

    // Post PR comment
    if (shouldComment && token) {
      const comment = formatPRComment(result, thresholdResult);
      await postOrUpdateComment(token, comment);
    }

    // Emit annotations for validation errors
    for (const issue of result.ucp.issues) {
      if (issue.severity === 'error') {
        core.error(`[${issue.code}] ${issue.message}${issue.hint ? ` - Hint: ${issue.hint}` : ''}`);
      }
    }

    // Log summary
    core.info(`Score: ${result.ai_readiness.score}/100 (Grade ${result.ai_readiness.grade})`);
    core.info(`UCP Profile: ${result.ucp.found ? 'Found' : 'Not Found'}`);
    core.info(`SDK Compliant: ${result.sdk_validation.compliant ? 'Yes' : 'No'}`);

    // Fail if thresholds not met
    if (!thresholdResult.passed) {
      core.setFailed(
        `UCP validation failed: ${thresholdResult.reasons.join('; ')} (score: ${result.ai_readiness.score}/100)`
      );
    }
  } catch (error) {
    if (error instanceof ApiError) {
      core.setFailed(`API error: ${error.message}`);
    } else {
      core.setFailed(`Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

run();
