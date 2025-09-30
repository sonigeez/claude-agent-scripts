#!/usr/bin/env bun
/**
 * Generate user-facing release notes between git commits
 * Different from changelog - more marketing-focused and user-friendly
 */

import { query } from '@anthropic-ai/claude-agent-sdk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

interface ReleaseNotesOptions {
  repoPath: string;
  fromVersion: string;
  toVersion: string;
  style?: 'detailed' | 'concise' | 'marketing';
  audience?: 'users' | 'developers' | 'all';
  includeBreaking?: boolean;
  outputFile?: string;
}

interface ReleaseNotesResult {
  notes: string;
  tokensUsed: { input: number; output: number };
  costUSD: number;
}

async function generateReleaseNotes(options: ReleaseNotesOptions): Promise<ReleaseNotesResult> {
  const {
    repoPath,
    fromVersion,
    toVersion,
    style = 'detailed',
    audience = 'users',
    includeBreaking = true,
    outputFile
  } = options;

  const stylePrompts = {
    detailed: 'Create detailed, comprehensive release notes with technical context.',
    concise: 'Create brief, scannable release notes focusing on key changes.',
    marketing: 'Create engaging, benefit-focused release notes emphasizing user value.'
  };

  const audiencePrompts = {
    users: 'Focus on user-facing changes, features, and improvements. Avoid technical jargon.',
    developers: 'Include technical details, API changes, and developer-relevant information.',
    all: 'Balance user-facing and technical information for both audiences.'
  };

  const prompt = `Generate professional release notes for a software release.

Analyze all commits between ${fromVersion} and ${toVersion} in this git repository.

Style: ${stylePrompts[style]}
Audience: ${audiencePrompts[audience]}

**Important Instructions:**
0. Remember to read all files in which the changes occurred in the repository to understand the changes in context
1. Use git commands to get commits and diffs between the two versions
2. Read relevant files to understand the changes in context
3. Categorize changes into these sections (only include sections with content):
   ${includeBreaking ? '- **🚨 Breaking Changes**: Changes that require action from users/developers' : ''}
   - **✨ New Features**: New capabilities and functionality
   - **🎨 Improvements**: Enhancements to existing features
   - **🐛 Bug Fixes**: Issues resolved
   - **📚 Documentation**: Doc updates
   - **🔧 Internal**: Internal changes (only for developers audience)
   - **⚠️ Deprecations**: Features marked for removal

4. For each change:
   - Write in clear, ${style === 'marketing' ? 'exciting' : 'professional'} language
   - Focus on the benefit/impact, not just what changed
   - ${audience === 'users' ? 'Explain in non-technical terms' : 'Include technical details'}
   - ${includeBreaking ? 'Highlight any breaking changes prominently' : ''}

5. ${includeBreaking ? 'If breaking changes exist, include upgrade instructions' : ''}

6. Format as clean markdown suitable for GitHub releases

7. Start with a brief summary paragraph

**Output Format:**

# Release ${toVersion}

[1-2 sentence summary of the release]

${includeBreaking ? `## 🚨 Breaking Changes

[List breaking changes with upgrade instructions]

` : ''}## ✨ New Features

[List new features with descriptions]

## 🎨 Improvements

[List improvements]

## 🐛 Bug Fixes

[List bug fixes]

[Other sections as needed...]

---
*Released: [Date]*

Begin analysis now.`;

  console.log(`📋 Generating release notes for ${toVersion}...`);
  console.log(`📊 Range: ${fromVersion} → ${toVersion}`);
  console.log(`🎨 Style: ${style}`);
  console.log(`👥 Audience: ${audience}`);
  console.log('');

  let releaseNotes = '';
  let inputTokens = 0;
  let outputTokens = 0;

  const result = query({
    prompt,
    options: {
      cwd: repoPath,
      permissionMode: 'bypassPermissions',
      allowedTools: ['Bash', 'Read', 'Grep', 'Glob'],
      systemPrompt: {
        type: 'preset',
        preset: 'claude_code',
        append: `You are a technical writer specialized in creating user-facing release notes.
Focus on clarity, impact, and helping users understand what's new.
${style === 'marketing' ? 'Use engaging language that excites users about new features.' : ''}
${audience === 'users' ? 'Avoid technical jargon - explain everything in plain language.' : ''}
Be concise but informative.`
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
        releaseNotes += block.text + '\n';
      }
    } else if (message.type === 'result') {
      if (message.subtype === 'success') {
        releaseNotes = message.result;
        console.log('\n✅ Release notes generated successfully!');
        console.log(`\n📊 Usage: ${message.usage.input_tokens} input tokens, ${message.usage.output_tokens} output tokens`);
        console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
        inputTokens = message.usage.input_tokens;
        outputTokens = message.usage.output_tokens;
      } else {
        throw new Error(`Failed to generate release notes: ${message.subtype}`);
      }
    }
  }

  // Save to file if specified
  if (outputFile) {
    await Bun.write(outputFile, releaseNotes);
    console.log(`\n💾 Release notes saved to: ${outputFile}`);
  }

  return {
    notes: releaseNotes,
    tokensUsed: { input: inputTokens, output: outputTokens },
    costUSD: (inputTokens / 1_000_000) * 3.0 + (outputTokens / 1_000_000) * 15.0
  };
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 3 || args.includes('--help') || args.includes('-h')) {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║           User-Facing Release Notes Generator              ║
╚════════════════════════════════════════════════════════════╝

Generate professional, user-friendly release notes between versions.
Different from changelog - focuses on user impact and benefits.

Usage: bun release-notes.ts <repo-path> <from-version> <to-version> [options]

Arguments:
  <repo-path>       Path to git repository
  <from-version>    Starting version/commit (e.g., v1.0.0, abc123)
  <to-version>      Ending version/commit (e.g., v2.0.0, HEAD)

Options:
  --style <type>         Note style (default: detailed)
                         - detailed: Comprehensive with context
                         - concise: Brief, scannable format
                         - marketing: Engaging, benefit-focused

  --audience <who>       Target audience (default: users)
                         - users: User-facing, non-technical
                         - developers: Technical details included
                         - all: Balance both audiences

  --no-breaking          Exclude breaking changes section
  --output <file>        Save to file (default: stdout only)
  --help, -h             Show this help message

Examples:
  # Basic release notes
  bun scripts/release-notes.ts . v1.0.0 v2.0.0

  # Concise notes for users
  bun scripts/release-notes.ts ~/work/api v1.0.0 v2.0.0 --style concise

  # Marketing-focused notes
  bun scripts/release-notes.ts . v2.0.0 HEAD --style marketing --audience users

  # Technical notes for developers
  bun scripts/release-notes.ts . v1.5.0 v2.0.0 --audience developers

  # Save to file
  bun scripts/release-notes.ts . v1.0.0 v2.0.0 --output RELEASE_NOTES.md

  # For GitHub release
  bun scripts/release-notes.ts . v1.0.0 HEAD --style marketing --output notes.md
  gh release create v2.0.0 -F notes.md

After global setup, you can use:
  release-notes . v1.0.0 v2.0.0 --style concise
  release-notes ~/work/project v1.0.0 HEAD --output RELEASE_NOTES.md
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const repoPath = args[0]!;
  const fromVersion = args[1]!;
  const toVersion = args[2]!;

  // Parse options
  let style: 'detailed' | 'concise' | 'marketing' = 'detailed';
  let audience: 'users' | 'developers' | 'all' = 'users';
  let includeBreaking = true;
  let outputFile: string | undefined;

  for (let i = 3; i < args.length; i++) {
    if (args[i] === '--style' && args[i + 1]) {
      style = args[i + 1] as 'detailed' | 'concise' | 'marketing';
      i++;
    } else if (args[i] === '--audience' && args[i + 1]) {
      audience = args[i + 1] as 'users' | 'developers' | 'all';
      i++;
    } else if (args[i] === '--no-breaking') {
      includeBreaking = false;
    } else if (args[i] === '--output' && args[i + 1]) {
      outputFile = args[i + 1];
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

  try {
    const result = await generateReleaseNotes({
      repoPath,
      fromVersion,
      toVersion,
      style,
      audience,
      includeBreaking,
      outputFile
    });

    if (!outputFile) {
      console.log('\n' + '='.repeat(80));
      console.log('RELEASE NOTES');
      console.log('='.repeat(80) + '\n');
      console.log(result.notes);
      console.log('\n' + '='.repeat(80) + '\n');
    }
  } catch (error) {
    console.error('❌ Error:', error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

if (import.meta.main) {
  main();
}

export { generateReleaseNotes, type ReleaseNotesOptions, type ReleaseNotesResult };