#!/usr/bin/env bun
/**
 * AI-Powered Code Review Script
 * Reviews code from commits, staged changes, PRs, or recent commits
 */

import { query } from '@anthropic-ai/claude-agent-sdk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

interface CodeReviewOptions {
  repoPath: string;
  target: string; // commit hash, 'staged', 'pr', or commit range like 'HEAD~3..HEAD'
  prNumber?: number; // for PR reviews
  focusAreas?: string[]; // e.g., ['security', 'performance', 'bugs']
  severity?: 'all' | 'critical' | 'major'; // filter by severity
}

interface ReviewResult {
  summary: string;
  issues: Array<{
    severity: 'critical' | 'major' | 'minor' | 'suggestion';
    file: string;
    line?: number;
    issue: string;
    suggestion: string;
  }>;
  strengths: string[];
  tokensUsed: { input: number; output: number };
  costUSD: number;
}

async function reviewCode(options: CodeReviewOptions): Promise<ReviewResult> {
  const { repoPath, target, prNumber, focusAreas = [], severity = 'all' } = options;

  let reviewTarget = target;
  let reviewType = 'commit';

  // Determine what to review
  if (target === 'staged') {
    reviewType = 'staged changes';
  } else if (target === 'pr' && prNumber) {
    reviewType = `pull request #${prNumber}`;
    // Get PR diff using gh CLI
    try {
      execSync(`gh pr view ${prNumber} --repo $(git -C "${repoPath}" remote get-url origin)`, {
        cwd: repoPath,
        stdio: 'ignore'
      });
      reviewTarget = `pr-${prNumber}`;
    } catch {
      throw new Error(`Pull request #${prNumber} not found. Make sure gh CLI is installed and authenticated.`);
    }
  } else if (target.includes('..')) {
    reviewType = 'commit range';
  } else {
    reviewType = 'commit';
  }

  const focusPrompt = focusAreas.length > 0
    ? `\n\nFocus particularly on these areas: ${focusAreas.join(', ')}`
    : '';

  const severityPrompt = severity !== 'all'
    ? `\n\nOnly report ${severity} severity issues or higher.`
    : '';

  const prompt = `You are performing a professional code review of ${reviewType} in a git repository.

${target === 'staged' ? 'Review the staged changes (git diff --staged).' : ''}
${target === 'pr' && prNumber ? `Review pull request #${prNumber} using gh CLI.` : ''}
${!target.includes('staged') && !target.includes('pr') ? `Review ${target.includes('..') ? 'the commit range' : 'commit'}: ${target}` : ''}

Your review should cover:
1. **Security Issues**: Potential vulnerabilities, injection risks, authentication/authorization issues
2. **Bugs & Logic Errors**: Off-by-one errors, null pointer issues, race conditions, edge cases
3. **Performance**: Inefficient algorithms, unnecessary computations, memory leaks
4. **Code Quality**: Readability, maintainability, adherence to best practices
5. **Architecture**: Design patterns, separation of concerns, modularity

${focusPrompt}${severityPrompt}

For each issue found, provide:
- **Severity**: critical, major, minor, or suggestion
- **File and line number** (if applicable)
- **Issue description**: What's wrong and why it matters
- **Suggestion**: How to fix it

Also mention:
- **Strengths**: What was done well
- **Overall assessment**: Brief summary of code quality

Format your response as:

## Summary
[Brief overall assessment]

## Issues Found

### Critical
- **File**: path/to/file.ts:123
  **Issue**: [Description]
  **Suggestion**: [How to fix]

### Major
[Same format]

### Minor
[Same format]

### Suggestions
[Same format]

## Strengths
- [What was done well]
- [Good practices observed]

Be specific, constructive, and focus on actionable feedback.`;

  console.log(`🔍 Starting code review of ${reviewType}...`);
  if (target === 'staged') {
    console.log('📝 Analyzing staged changes');
  } else if (target === 'pr' && prNumber) {
    console.log(`📋 Analyzing pull request #${prNumber}`);
  } else {
    console.log(`📍 Target: ${target}`);
  }
  if (focusAreas.length > 0) {
    console.log(`🎯 Focus areas: ${focusAreas.join(', ')}`);
  }
  console.log('');

  let review = '';
  let inputTokens = 0;
  let outputTokens = 0;

  const queryResult = query({
    prompt,
    options: {
      cwd: repoPath,
      permissionMode: 'bypassPermissions',
      allowedTools: ['Bash', 'Read', 'Grep', 'Glob'],
      systemPrompt: {
        type: 'preset',
        preset: 'claude_code',
        append: `You are a senior software engineer performing a thorough code review.
Be constructive, specific, and actionable in your feedback.
Focus on real issues that could cause bugs, security problems, or maintenance difficulties.
Don't be overly pedantic about style unless it significantly impacts readability.`
      }
    }
  });

  for await (const message of queryResult) {
    if (message.type === 'assistant') {
      // Display assistant's reasoning and collect review
      const textBlocks = message.message.content.filter(
        (block: any): block is { type: 'text'; text: string } => block.type === 'text'
      );
      for (const block of textBlocks) {
        console.log(block.text);
        review += block.text + '\n';
      }
    } else if (message.type === 'result') {
      if (message.subtype === 'success') {
        console.log('\n✅ Review complete!');
        console.log(`\n📊 Usage: ${message.usage.input_tokens} input tokens, ${message.usage.output_tokens} output tokens`);
        console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}\n`);
        inputTokens = message.usage.input_tokens;
        outputTokens = message.usage.output_tokens;
      } else {
        throw new Error(`Review failed: ${message.subtype}`);
      }
    }
  }

  // Calculate cost (Claude Sonnet 4.5 pricing)
  const inputCost = (inputTokens / 1_000_000) * 3.0;
  const outputCost = (outputTokens / 1_000_000) * 15.0;
  const totalCost = inputCost + outputCost;

  // Parse issues from review
  const issues: ReviewResult['issues'] = [];
  const strengths: string[] = [];

  // Simple parsing - could be enhanced
  const lines = review.split('\n');
  let currentSeverity: 'critical' | 'major' | 'minor' | 'suggestion' | null = null;
  let inStrengths = false;

  for (const line of lines) {
    if (line.includes('### Critical')) currentSeverity = 'critical';
    else if (line.includes('### Major')) currentSeverity = 'major';
    else if (line.includes('### Minor')) currentSeverity = 'minor';
    else if (line.includes('### Suggestions')) currentSeverity = 'suggestion';
    else if (line.includes('## Strengths')) {
      inStrengths = true;
      currentSeverity = null;
    } else if (line.startsWith('## ')) {
      inStrengths = false;
      currentSeverity = null;
    }

    if (inStrengths && line.trim().startsWith('-')) {
      strengths.push(line.trim().substring(1).trim());
    }
  }

  return {
    summary: review,
    issues,
    strengths,
    tokensUsed: {
      input: inputTokens,
      output: outputTokens
    },
    costUSD: totalCost
  };
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2 || args.includes('--help') || args.includes('-h')) {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║              AI-Powered Code Review Tool                   ║
╚════════════════════════════════════════════════════════════╝

Usage: bun code-review.ts <repo-path> <target> [options]

Arguments:
  <repo-path>      Path to git repository
  <target>         What to review:
                   - 'staged' : Review staged changes
                   - 'abc123' : Review specific commit
                   - 'HEAD~3..HEAD' : Review commit range
                   - 'pr' : Review pull request (requires --pr)

Options:
  --pr <number>              PR number to review (requires 'pr' target)
  --focus <areas>            Comma-separated focus areas
                             (security,performance,bugs,quality)
  --severity <level>         Filter by severity: all, critical, major
  --help, -h                 Show this help message

Examples:
  # Review staged changes
  bun scripts/code-review.ts . staged

  # Review specific commit
  bun scripts/code-review.ts ~/work/api abc123

  # Review last 3 commits
  bun scripts/code-review.ts . HEAD~3..HEAD

  # Review pull request
  bun scripts/code-review.ts . pr --pr 42

  # Focus on security and performance
  bun scripts/code-review.ts . staged --focus security,performance

  # Only show critical issues
  bun scripts/code-review.ts . HEAD~5..HEAD --severity critical

After global setup, you can use:
  code-review . staged
  code-review ~/work/project abc123 --focus security
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const repoPath = args[0]!;
  const target = args[1]!;

  // Parse options
  let prNumber: number | undefined;
  let focusAreas: string[] = [];
  let severity: 'all' | 'critical' | 'major' = 'all';

  for (let i = 2; i < args.length; i++) {
    if (args[i] === '--pr' && args[i + 1]) {
      prNumber = parseInt(args[i + 1]!, 10);
      i++;
    } else if (args[i] === '--focus' && args[i + 1]) {
      focusAreas = args[i + 1]!.split(',').map(a => a.trim());
      i++;
    } else if (args[i] === '--severity' && args[i + 1]) {
      severity = args[i + 1] as 'all' | 'critical' | 'major';
      i++;
    }
  }

  // Validate repository
  if (!existsSync(repoPath)) {
    console.error(`❌ Error: Path '${repoPath}' does not exist`);
    process.exit(1);
  }

  const gitDir = join(repoPath, '.git');
  if (!existsSync(gitDir)) {
    console.error(`❌ Error: '${repoPath}' is not a git repository`);
    process.exit(1);
  }

  // Validate PR option
  if (target === 'pr' && !prNumber) {
    console.error('❌ Error: --pr <number> is required when target is "pr"');
    process.exit(1);
  }

  try {
    const result = await reviewCode({
      repoPath,
      target,
      prNumber,
      focusAreas,
      severity
    });

    console.log('\n' + '='.repeat(80));
    console.log('CODE REVIEW SUMMARY');
    console.log('='.repeat(80) + '\n');
    console.log(result.summary);
    console.log('\n' + '='.repeat(80));
    console.log('📊 Cost Information');
    console.log('='.repeat(80));
    console.log(`Input tokens:  ${result.tokensUsed.input.toLocaleString()}`);
    console.log(`Output tokens: ${result.tokensUsed.output.toLocaleString()}`);
    console.log(`Total cost:    $${result.costUSD.toFixed(4)} USD`);
    console.log('='.repeat(80) + '\n');
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

if (import.meta.main) {
  main();
}

export { reviewCode, type CodeReviewOptions, type ReviewResult };