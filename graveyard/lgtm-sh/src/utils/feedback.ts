import type {ApprovalNode, Scenario} from '../types/game';

/**
 * Builds a GitHub "new issue" URL for reporting a problem with a question.
 *
 * Uses the issue FORM template at .github/ISSUE_TEMPLATE/lgtm-sh-question.yml —
 * GitHub pre-fills form text fields from query parameters matching the field
 * ids (documented behavior), so the reporter never has to identify the
 * question manually. No backend involved; the player submits from their
 * own GitHub session.
 */

const REPO_NEW_ISSUE_URL =
  'https://github.com/cagdasc/cagdasc.github.io/issues/new';

export const LGTM_SH_QUESTION_TEMPLATE = 'lgtm-sh-question.yml';

export interface QuestionIssueContext {
  scenario: Scenario;
  node: ApprovalNode;
  /** Daily mode label (e.g. "Brave"), or null for Freeplay runs. */
  modeLabel: string | null;
  /** Daily seed date (dd-MMM-yyyy), or null while the seed is loading. */
  seed: string | null;
  queueIndex: number;
  queueLength: number;
}

export function buildQuestionIssueUrl(ctx: QuestionIssueContext): string {
  const {scenario, node, modeLabel, seed, queueIndex, queueLength} = ctx;

  const title = `[LGTM.SH] Question issue: ${scenario.title} (${scenario.id})`;

  const details = [
    '**Context (auto-filled from the game)**',
    '',
    `- Scenario: \`${scenario.id}\` — ${scenario.title}`,
    `- Category: ${scenario.category}`,
    `- Gate: \`${node.id}\` (${node.tool}) — expected decision: **${node.expected}**`,
    `- Mode: ${modeLabel ?? 'Freeplay'}`,
    `- Date: ${seed ?? 'unknown'}`,
    `- Queue position: ${queueIndex + 1}/${queueLength}`,
    '',
    '**What happened / what did you expect?**',
    '',
    '<!-- describe the issue here -->',
  ].join('\n');

  const params = new URLSearchParams({
    template: LGTM_SH_QUESTION_TEMPLATE,
    title,
    'question-id': scenario.id,
    'question-title': scenario.title,
    details,
  });

  return `${REPO_NEW_ISSUE_URL}?${params.toString()}`;
}