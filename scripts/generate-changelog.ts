#!/usr/bin/env bun
/**
 * Generate Changelog Between Two Git Commits
 *
 * This script uses the Claude Agent SDK to analyze git commits
 * and generate a human-readable changelog from any git repository.
 */

import { query } from '@anthropic-ai/claude-agent-sdk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

interface ChangelogOptions {
  fromCommit: string;
  toCommit: string;
  cwd?: string;
  format?: 'markdown' | 'plain' | 'json';
}

async function generateChangelog(options: ChangelogOptions): Promise<string> {
  const { fromCommit, toCommit, cwd = process.cwd(), format = 'markdown' } = options;

  const prompt = `Analyze the git changes between commits ${fromCommit} and ${toCommit} and generate a professional changelog.

Please follow these steps:
1. Run: git log ${fromCommit}..${toCommit} --oneline
2. Run: git diff ${fromCommit}..${toCommit} --stat
3. Run: git diff ${fromCommit}..${toCommit}
4. Analyze the changes and categorize them into:
   - New Features
   - Bug Fixes
   - Breaking Changes
   - Improvements
   - Documentation
   - Other Changes
5. Remeber to read git diffs along the complete file to get the context of the changes.

Generate a ${format} formatted changelog with:
- Clear, concise descriptions
- Reference to commit hashes where relevant
- Grouped by category
- Professional tone suitable for release notes`;

  let changelog = '';

  console.log('🔍 Analyzing commits...\n');

  const result = query({
    prompt,
    options: {
      cwd,
      permissionMode: 'bypassPermissions',
      allowedTools: ['Bash', 'Read', 'Grep'],
      systemPrompt: {
        type: 'preset',
        preset: 'claude_code',
        append: 'You are a technical writer specialized in creating clear, professional changelogs from git commits.'
      }
    }
  });

  for await (const message of result) {
    if (message.type === 'assistant') {
      // Display assistant's reasoning
      const textBlocks = message.message.content.filter(
        (block: any): block is { type: 'text'; text: string } => block.type === 'text'
      );
      for (const block of textBlocks) {
        console.log(block.text);
      }
    } else if (message.type === 'result') {
      if (message.subtype === 'success') {
        changelog = message.result;
        console.log('\n✅ Changelog generated successfully!');
        console.log(`\n📊 Usage: ${message.usage.input_tokens} input tokens, ${message.usage.output_tokens} output tokens`);
        console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
      } else {
        throw new Error(`Failed to generate changelog: ${message.subtype}`);
      }
    }
  }

  return changelog;
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 3 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: bun generate-changelog.ts <repo-path> <from-commit> <to-commit> [options]

Arguments:
  <repo-path>      Path to git repository (can be any repo on your system)
  <from-commit>    Starting commit hash or reference (e.g., HEAD~5, abc123, v1.0.0)
  <to-commit>      Ending commit hash or reference (e.g., HEAD, def456, v2.0.0)

Options:
  --format <type>  Output format: markdown (default), plain, or json
  --output <file>  Save changelog to file instead of stdout
  --help, -h       Show this help message

Examples:
  bun generate-changelog.ts . HEAD~10 HEAD
  bun generate-changelog.ts /path/to/repo abc123 def456 --format markdown
  bun generate-changelog.ts ~/projects/my-app v1.0.0 v2.0.0 --output CHANGELOG.md
  bun generate-changelog.ts ../other-repo HEAD~5 HEAD
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const repoPath = args[0]!;
  const fromCommit = args[1]!;
  const toCommit = args[2]!;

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

  console.log(`📂 Repository: ${repoPath}`);
  console.log(`📝 Analyzing commits: ${fromCommit}..${toCommit}\n`);

  const formatIndex = args.indexOf('--format');
  const format = formatIndex !== -1 ? args[formatIndex + 1] as 'markdown' | 'plain' | 'json' : 'markdown';

  const outputIndex = args.indexOf('--output');
  const outputFile = outputIndex !== -1 ? args[outputIndex + 1] : undefined;

  try {
    const changelog = await generateChangelog({
      fromCommit,
      toCommit,
      cwd: repoPath,
      ...(format && { format })
    });

    console.log('\n' + '='.repeat(80));
    console.log('GENERATED CHANGELOG');
    console.log('='.repeat(80) + '\n');
    console.log(changelog);

    if (outputFile) {
      await Bun.write(outputFile, changelog);
      console.log(`\n💾 Changelog saved to: ${outputFile}`);
    }
  } catch (error) {
    console.error('❌ Error generating changelog:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.main) {
  main();
}

export { generateChangelog, type ChangelogOptions };