# AI Commit Message Generator

Generate professional, context-aware commit messages for your staged git changes using the Claude Agent SDK. Works with **any git repository** on your system.

## Prerequisites

```bash
bun install @anthropic-ai/claude-agent-sdk
```

Set your Anthropic API key:
```bash
export ANTHROPIC_API_KEY="your-api-key-here"
```

## Usage

### Command Line

```bash
# Generate commit message for current directory
bun scripts/generate-commit-message.ts .

# Analyze staged changes in any repository
bun scripts/generate-commit-message.ts /path/to/repo

# Use different commit message styles
bun scripts/generate-commit-message.ts . --style conventional
bun scripts/generate-commit-message.ts ~/work/app --style semantic
bun scripts/generate-commit-message.ts ../project --style detailed

# Customize subject line length
bun scripts/generate-commit-message.ts . --length 50

# Automatically commit with generated message
bun scripts/generate-commit-message.ts . --commit

# Combine options
bun scripts/generate-commit-message.ts ~/projects/api --style conventional --commit
```

### Programmatic Usage

```typescript
import { generateCommitMessage } from './scripts/generate-commit-message';

const message = await generateCommitMessage({
  repoPath: '/path/to/repo',
  style: 'conventional',
  maxLength: 72
});

console.log(message);

// Use with multiple repositories
const repos = ['~/work/app1', '~/work/app2'];
for (const repo of repos) {
  const msg = await generateCommitMessage({
    repoPath: repo,
    style: 'conventional'
  });
  console.log(`${repo}: ${msg}`);
}
```

## Features

- **Any Repository**: Analyze staged changes from **any git repository** on your system
- **Context-Aware**: Reads full files to understand the context of changes, not just diffs
- **Multiple Styles**: Support for conventional, semantic, detailed, and simple commit messages
- **Smart Analysis**: Claude analyzes what changed, why it changed, and the impact
- **Auto-Commit**: Optionally commit automatically with the generated message
- **Breaking Changes Detection**: Identifies and highlights breaking changes
- **Best Practices**: Follows conventional commit standards and imperative mood
- **Customizable**: Configure subject line length and message style
- **Cost Tracking**: Shows token usage and cost for each generation

## Commit Message Styles

### 1. Conventional Commits (Default)
Follows the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
feat(auth): add JWT token validation
fix(api): resolve null pointer in user handler
docs(readme): update installation instructions
refactor(core): simplify error handling logic
```

**Format:** `type(scope): subject`

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, missing semicolons, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements
- `ci`: CI/CD changes
- `build`: Build system changes

### 2. Semantic
Clear, descriptive messages focusing on semantic meaning:

```
Add user authentication with JWT tokens
Fix memory leak in data processor
Update dependencies to latest versions
```

### 3. Detailed
Comprehensive commit messages with body:

```
Add JWT authentication system

Implements a complete JWT-based authentication system including:
- Token generation and validation
- Refresh token mechanism
- User session management

BREAKING CHANGE: Authentication endpoints now require JWT tokens
```

### 4. Simple
Concise, single-line messages:

```
Update dependencies
Fix login bug
Add user profile page
```

## How It Works

1. **Validation**: Checks that the path exists and is a git repository
2. **Staged Changes**: Runs `git diff --staged` to get staged changes
3. **Context Analysis**: Reads relevant files to understand the full context
4. **AI Analysis**: Claude analyzes:
   - What files and functions were changed
   - The purpose and intent of changes
   - Impact (new features, bug fixes, breaking changes)
5. **Message Generation**: Generates a professional commit message in your chosen style
6. **Display**: Shows the generated message with usage statistics
7. **Optional Commit**: Can automatically commit with the generated message

## Example Output

```bash
$ bun scripts/generate-commit-message.ts .

📂 Repository: /Users/you/project

🔍 Analyzing staged changes...

Reading staged changes...
Analyzing authentication module changes...
Reviewing error handling improvements...

✅ Commit message generated successfully!

📊 Usage: 1234 input tokens, 89 output tokens
💰 Cost: $0.0234

================================================================================
GENERATED COMMIT MESSAGE
================================================================================

feat(auth): add JWT token validation and refresh mechanism

================================================================================

💡 To commit with this message, run:
   cd /Users/you/project
   git commit -m "feat(auth): add JWT token validation and refresh mechanism"

Or re-run with --commit flag to commit automatically
```

## Workflow Integration

### Git Alias
Add to your `~/.gitconfig`:

```ini
[alias]
    ai-commit = !bun ~/claude-agent-sdk/scripts/generate-commit-message.ts . --commit
    ai-msg = !bun ~/claude-agent-sdk/scripts/generate-commit-message.ts .
```

Then use:
```bash
git add .
git ai-commit
```

### Pre-commit Hook
Create `.git/hooks/prepare-commit-msg`:

```bash
#!/bin/bash
if [ -z "$2" ]; then
    bun ~/claude-agent-sdk/scripts/generate-commit-message.ts . > /tmp/ai-commit-msg
    cat /tmp/ai-commit-msg > "$1"
fi
```

### VS Code Task
Add to `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Generate Commit Message",
      "type": "shell",
      "command": "bun scripts/generate-commit-message.ts .",
      "group": "none"
    }
  ]
}
```

## Options

| Argument/Option | Description | Default |
|-----------------|-------------|---------|
| `<repo-path>` | Path to git repository (required) | - |
| `--style <type>` | Message style: `conventional`, `semantic`, `detailed`, `simple` | `conventional` |
| `--length <num>` | Maximum subject line length | `72` |
| `--commit` | Automatically commit with generated message | `false` |
| `--help, -h` | Show help message | - |

## Best Practices

1. **Stage Your Changes First**
   ```bash
   git add file1.ts file2.ts
   bun scripts/generate-commit-message.ts .
   ```

2. **Review Before Committing**
   - Always review the generated message
   - Ensure it accurately describes your changes
   - Edit if necessary before committing

3. **Use Appropriate Style**
   - `conventional`: For team projects with standardized commits
   - `semantic`: For clear, readable git history
   - `detailed`: For significant changes needing explanation
   - `simple`: For small, straightforward changes

4. **Logical Commits**
   - Stage and commit related changes together
   - Don't mix unrelated changes in one commit
   - Use multiple commits for distinct features/fixes

## Troubleshooting

**Error: No staged changes**
- Stage your changes first: `git add <files>`
- Check status: `git status`

**Error: Path does not exist**
- Verify the repository path is correct
- Use absolute or relative paths

**Error: Not a git repository**
- Ensure the directory contains a `.git` folder
- Run `git init` if needed

**Error: ANTHROPIC_API_KEY not set**
- Set your API key: `export ANTHROPIC_API_KEY="your-key"`

**Generated message doesn't match changes**
- Try a different style: `--style detailed`
- Ensure all relevant changes are staged
- Review that files are properly saved

## Real-World Examples

```bash
# After implementing a new feature
git add src/auth/
bun scripts/generate-commit-message.ts . --style conventional --commit

# After fixing a bug
git add src/api/handler.ts
bun scripts/generate-commit-message.ts . --style conventional

# After updating documentation
git add README.md docs/
bun scripts/generate-commit-message.ts . --style simple

# For a major refactor
git add src/
bun scripts/generate-commit-message.ts . --style detailed

# Working on multiple projects
bun scripts/generate-commit-message.ts ~/work/api --commit
bun scripts/generate-commit-message.ts ~/work/frontend --commit
```

## Advanced: Batch Commit Multiple Repositories

```typescript
import { generateCommitMessage } from './scripts/generate-commit-message';
import { spawn } from 'child_process';

const repos = [
  '~/work/api',
  '~/work/frontend',
  '~/work/shared-lib'
];

for (const repo of repos) {
  try {
    const message = await generateCommitMessage({
      repoPath: repo,
      style: 'conventional'
    });

    // Commit with generated message
    await new Promise((resolve, reject) => {
      const git = spawn('git', ['commit', '-m', message], {
        cwd: repo,
        stdio: 'inherit'
      });
      git.on('close', (code) => code === 0 ? resolve(null) : reject(code));
    });

    console.log(`✅ ${repo}: Committed`);
  } catch (error) {
    console.error(`❌ ${repo}: Failed`, error);
  }
}
```

## Tips

- **Be Specific**: Stage only related changes for better commit messages
- **Review Diffs**: Check `git diff --staged` before generating
- **Iterate**: Try different styles to find what works best
- **Cost-Effective**: Messages typically cost $0.01-0.03 per generation
- **Context Matters**: Claude reads full files for better understanding

## License

MIT