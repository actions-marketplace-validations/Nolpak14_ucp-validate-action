import * as github from '@actions/github';
import * as core from '@actions/core';
import { COMMENT_MARKER } from './format';

export async function postOrUpdateComment(
  token: string,
  body: string
): Promise<void> {
  const context = github.context;

  // Only comment on pull requests
  if (!context.payload.pull_request) {
    core.info('Not a pull request context - skipping PR comment');
    return;
  }

  const octokit = github.getOctokit(token);
  const { owner, repo } = context.repo;
  const issueNumber = context.payload.pull_request.number;

  try {
    // Find existing comment with our marker
    const { data: comments } = await octokit.rest.issues.listComments({
      owner,
      repo,
      issue_number: issueNumber,
      per_page: 100,
    });

    const existing = comments.find(
      (c) => c.body?.includes(COMMENT_MARKER)
    );

    if (existing) {
      await octokit.rest.issues.updateComment({
        owner,
        repo,
        comment_id: existing.id,
        body,
      });
      core.info(`Updated existing PR comment #${existing.id}`);
    } else {
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: issueNumber,
        body,
      });
      core.info('Created new PR comment');
    }
  } catch (error) {
    // Don't fail the action if commenting fails (e.g., forked PR with limited permissions)
    core.warning(
      `Failed to post PR comment: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
