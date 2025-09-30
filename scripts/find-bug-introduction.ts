#!/usr/bin/env bun
/**
 * Find Bug Introduction
 *
 * Uses git bisect with AI to find when a bug was introduced.
 * Analyzes commit history to identify the problematic commit and explains what caused the issue.
 */

import { query } from '@anthropic-ai/claude-agent-sdk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

interface FindBugOptions {
  repoPath: string;
  bugDescription: string;
  goodCommit?: string;
  badCommit?: string;
  testCommand?: string;
  autoTest?: boolean;
}

interface BisectResult {
  problematicCommit: string;
  commitMessage: string;
  analysis: string;
  filesChanged: string[];
  recommendation: string;
}

async function findBugIntroduction(options: FindBugOptions): Promise<BisectResult> {
  const {
    repoPath,
    bugDescription,
    goodCommit = 'HEAD~20',
    badCommit = 'HEAD',
    testCommand,
    autoTest = false
  } = options;

  console.log('🔍 Starting bug bisect analysis...\n');
  console.log(`📝 Bug description: ${bugDescription}`);
  console.log(`📍 Good commit: ${goodCommit}`);
  console.log(`📍 Bad commit: ${badCommit}\n`);

  let problematicCommit = '';
  let analysis = '';

  // If test command provided, use automated git bisect
  if (testCommand && autoTest) {
    console.log('🤖 Running automated git bisect...\n');

    const prompt = `Use git bisect to find the commit that introduced this bug:

Bug Description: ${bugDescription}

Steps:
1. Run: git bisect start
2. Run: git bisect bad ${badCommit}
3. Run: git bisect good ${goodCommit}
4. Run: git bisect run ${testCommand}
5. The bisect will automatically find the first bad commit
6. Get the commit details: git show --stat
7. Analyze what changed in that commit and explain what likely caused the bug

Provide:
- The problematic commit hash
- Commit message
- Files that were changed
- Detailed analysis of what caused the bug
- Recommendation for fixing it`;

    const result = query({
      prompt,
      options: {
        cwd: repoPath,
        permissionMode: 'bypassPermissions',
        allowedTools: ['Bash', 'Read', 'Grep'],
        systemPrompt: {
          type: 'preset',
          preset: 'claude_code',
          append: 'You are an expert debugger who analyzes git history to find bug introductions. Be thorough and explain the root cause clearly.'
        }
      }
    });

    for await (const message of result) {
      if (message.type === 'assistant') {
        const textBlocks = message.message.content.filter(
          (block: any): block is { type: 'text'; text: string } => block.type === 'text'
        );
        for (const block of textBlocks) {
          console.log(block.text);
        }
      } else if (message.type === 'result') {
        if (message.subtype === 'success') {
          analysis = message.result;
          console.log('\n✅ Bug introduction found!');
          console.log(`\n📊 Usage: ${message.usage.input_tokens} input tokens, ${message.usage.output_tokens} output tokens`);
          console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
        } else {
          throw new Error(`Failed to find bug introduction: ${message.subtype}`);
        }
      }
    }
  } else {
    // Manual bisect with AI analysis
    console.log('🔎 Analyzing commit range...\n');

    const prompt = `Find which commit introduced this bug by analyzing the git history:

Bug Description: ${bugDescription}

Steps:
1. List commits between ${goodCommit} and ${badCommit}: git log ${goodCommit}..${badCommit} --oneline
2. For the most likely candidates (based on commit messages and timing):
   - Get detailed changes: git show <commit> --stat
   - Read the changed files to understand the modifications
   - Analyze if these changes could have introduced the bug
3. Identify the most likely problematic commit
4. Explain what changed and why it caused the bug

Provide a detailed analysis including:
- The problematic commit hash and message
- What files were changed
- What specific change likely caused the bug
- Why this change introduced the bug
- Recommended fix approach`;

    const result = query({
      prompt,
      options: {
        cwd: repoPath,
        permissionMode: 'bypassPermissions',
        allowedTools: ['Bash', 'Read', 'Grep'],
        systemPrompt: {
          type: 'preset',
          preset: 'claude_code',
          append: 'You are an expert debugger who analyzes git history to find bug introductions. Focus on understanding the code changes and their impact.'
        }
      }
    });

    for await (const message of result) {
      if (message.type === 'assistant') {
        const textBlocks = message.message.content.filter(
          (block: any): block is { type: 'text'; text: string } => block.type === 'text'
        );
        for (const block of textBlocks) {
          console.log(block.text);
        }
      } else if (message.type === 'result') {
        if (message.subtype === 'success') {
          analysis = message.result;
          console.log('\n✅ Analysis complete!');
          console.log(`\n📊 Usage: ${message.usage.input_tokens} input tokens, ${message.usage.output_tokens} output tokens`);
          console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
        } else {
          throw new Error(`Failed to analyze commits: ${message.subtype}`);
        }
      }
    }
  }

  // Parse the analysis to extract structured information
  // This is a simplified version - in production you'd parse the actual response
  return {
    problematicCommit: problematicCommit || 'See analysis above',
    commitMessage: 'See analysis above',
    analysis,
    filesChanged: [],
    recommendation: 'See analysis above'
  };
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: bun find-bug-introduction.ts <repo-path> <bug-description> [options]

Arguments:
  <repo-path>         Path to git repository
  <bug-description>   Description of the bug (in quotes)

Options:
  --good <commit>     Known good commit (default: HEAD~20)
  --bad <commit>      Known bad commit (default: HEAD)
  --test <command>    Test command to run (for automated bisect)
  --auto              Use automated git bisect with test command
  --help, -h          Show this help message

Examples:
  # Manual analysis
  bun scripts/find-bug-introduction.ts . "Login fails with 401 error"

  # With specific commit range
  bun scripts/find-bug-introduction.ts ~/work/api "Memory leak in data processor" --good v1.0.0 --bad HEAD

  # Automated bisect with test command
  bun scripts/find-bug-introduction.ts . "Tests failing" --test "bun test" --auto

  # With custom good/bad commits
  bun scripts/find-bug-introduction.ts /path/to/repo "Button not clickable" --good abc123 --bad def456

  # Analyze recent changes
  bun scripts/find-bug-introduction.ts . "API returns null" --good HEAD~10

Usage Tips:
  - Provide a clear, specific bug description
  - If you know when it worked, specify --good commit
  - Use --test with --auto for faster automated bisect
  - The more specific the bug description, the better the analysis
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const repoPath = args[0]!;
  const bugDescription = args[1]!;

  // Validate that the path exists and is a git repository
  if (!existsSync(repoPath)) {
    console.error(`❌ Error: Path '${repoPath}' does not exist`);
    process.exit(1);
  }

  const gitDir = join(repoPath, '.git');
  if (!existsSync(gitDir)) {
    console.error(`❌ Error: '${repoPath}' is not a git repository (no .git directory found)`);
    process.exit(1);
  }

  console.log(`📂 Repository: ${repoPath}\n`);

  const goodIndex = args.indexOf('--good');
  const goodCommit = goodIndex !== -1 ? args[goodIndex + 1] : undefined;

  const badIndex = args.indexOf('--bad');
  const badCommit = badIndex !== -1 ? args[badIndex + 1] : undefined;

  const testIndex = args.indexOf('--test');
  const testCommand = testIndex !== -1 ? args[testIndex + 1] : undefined;

  const autoTest = args.includes('--auto');

  if (autoTest && !testCommand) {
    console.error('❌ Error: --auto requires --test <command>');
    process.exit(1);
  }

  try {
    const result = await findBugIntroduction({
      repoPath,
      bugDescription,
      goodCommit,
      badCommit,
      testCommand,
      autoTest
    });

    console.log('\n' + '='.repeat(80));
    console.log('BUG INTRODUCTION ANALYSIS');
    console.log('='.repeat(80) + '\n');
    console.log(result.analysis);
    console.log('\n' + '='.repeat(80) + '\n');

    console.log('💡 Next steps:');
    console.log('   1. Review the problematic commit');
    console.log('   2. Understand the root cause');
    console.log('   3. Create a fix');
    console.log('   4. Add tests to prevent regression\n');
  } catch (error) {
    console.error('❌ Error finding bug introduction:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.main) {
  main();
}

export { findBugIntroduction, type FindBugOptions, type BisectResult };