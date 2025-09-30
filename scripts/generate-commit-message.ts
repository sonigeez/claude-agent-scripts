#!/usr/bin/env bun
/**
 * Generate Commit Message for Staged Changes
 *
 * This script uses the Claude Agent SDK to analyze staged git changes
 * and generate a professional commit message following conventional commits format.
 */

import { query } from '@anthropic-ai/claude-agent-sdk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

interface CommitMessageOptions {
  repoPath: string;
  style?: 'conventional' | 'semantic' | 'detailed' | 'simple';
  maxLength?: number;
  autoCommit?: boolean;
}

async function generateCommitMessage(options: CommitMessageOptions): Promise<string> {
  const { repoPath, style = 'conventional', maxLength = 72 } = options;

  const styleInstructions = {
    conventional: `Use Conventional Commits format:
- type(scope): subject
- Types: feat, fix, docs, style, refactor, test, chore, perf, ci, build
- Subject: imperative mood, no period, lowercase
- Examples: "feat(auth): add JWT token validation", "fix(api): resolve null pointer in user handler"`,

    semantic: `Use Semantic Commit format:
- Focus on the semantic meaning of changes
- Clear, descriptive messages
- Examples: "Add user authentication with JWT", "Fix memory leak in data processor"`,

    detailed: `Provide detailed commit message with body:
- Summary line (50 chars max)
- Blank line
- Detailed explanation of what and why
- Reference any breaking changes`,

    simple: `Simple, clear commit message:
- One line describing what changed
- Keep it under ${maxLength} characters
- Examples: "Update dependencies", "Fix login bug"`
  };

  const prompt = `Analyze the staged git changes and generate a professional commit message.

Follow these steps:
1. Run: git diff --staged --stat
2. Run: git diff --staged
3. Read relevant files to understand the full context of changes
4. Analyze the changes to understand:
   - What was changed (files, functions, features)
   - Why it was changed (purpose, intent)
   - Impact of the changes (breaking changes, new features, bug fixes)

Generate a commit message using ${style} style:
${styleInstructions[style]}

Requirements:
- Subject line must be under ${maxLength} characters
- Use imperative mood ("add" not "added")
- Be specific and descriptive
- Group related changes logically
- Mention breaking changes if any

Output ONLY the commit message, nothing else.`;

  let commitMessage = '';

  console.log('🔍 Analyzing staged changes...\n');

  const result = query({
    prompt,
    options: {
      cwd: repoPath,
      permissionMode: 'bypassPermissions',
      allowedTools: ['Bash', 'Read', 'Grep'],
      systemPrompt: {
        type: 'preset',
        preset: 'claude_code',
        append: 'You are an expert developer who writes clear, professional commit messages. Follow conventional commit standards and best practices.'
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
        commitMessage = message.result.trim();
        console.log('\n✅ Commit message generated successfully!');
        console.log(`\n📊 Usage: ${message.usage.input_tokens} input tokens, ${message.usage.output_tokens} output tokens`);
        console.log(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
      } else {
        throw new Error(`Failed to generate commit message: ${message.subtype}`);
      }
    }
  }

  return commitMessage;
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: bun generate-commit-message.ts <repo-path> [options]

Arguments:
  <repo-path>      Path to git repository with staged changes

Options:
  --style <type>   Commit message style: conventional (default), semantic, detailed, simple
  --length <num>   Maximum subject line length (default: 72)
  --commit         Automatically commit with generated message
  --help, -h       Show this help message

Examples:
  bun scripts/generate-commit-message.ts .
  bun scripts/generate-commit-message.ts /path/to/repo --style conventional
  bun scripts/generate-commit-message.ts ~/work/project --style detailed
  bun scripts/generate-commit-message.ts . --commit
  bun scripts/generate-commit-message.ts ../app --style semantic --length 50
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const repoPath = args[0]!;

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

  const styleIndex = args.indexOf('--style');
  const style = styleIndex !== -1
    ? args[styleIndex + 1] as 'conventional' | 'semantic' | 'detailed' | 'simple'
    : 'conventional';

  const lengthIndex = args.indexOf('--length');
  const maxLength = lengthIndex !== -1 ? parseInt(args[lengthIndex + 1] || '72', 10) : 72;

  const autoCommit = args.includes('--commit');

  try {
    const commitMessage = await generateCommitMessage({
      repoPath,
      style,
      maxLength
    });

    console.log('\n' + '='.repeat(80));
    console.log('GENERATED COMMIT MESSAGE');
    console.log('='.repeat(80) + '\n');
    console.log(commitMessage);
    console.log('\n' + '='.repeat(80) + '\n');

    if (autoCommit) {
      console.log('🚀 Committing with generated message...\n');

      // Use Bun's shell command to commit
      const { spawn } = require('child_process');
      const git = spawn('git', ['commit', '-m', commitMessage], {
        cwd: repoPath,
        stdio: 'inherit'
      });

      git.on('close', (code: number) => {
        if (code === 0) {
          console.log('\n✅ Commit successful!');
        } else {
          console.error('\n❌ Commit failed with exit code:', code);
          process.exit(code);
        }
      });
    } else {
      console.log('💡 To commit with this message, run:');
      console.log(`   cd ${repoPath}`);
      console.log(`   git commit -m "${commitMessage.replace(/"/g, '\\"')}"`);
      console.log('\nOr re-run with --commit flag to commit automatically\n');
    }
  } catch (error) {
    console.error('❌ Error generating commit message:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.main) {
  main();
}

export { generateCommitMessage, type CommitMessageOptions };