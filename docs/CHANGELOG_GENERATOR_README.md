# Git Changelog Generator

Generate professional changelogs between two git commits from **any git repository** on your system using the Claude Agent SDK.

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
# Generate changelog for current directory
bun scripts/generate-changelog.ts . HEAD~10 HEAD

# Analyze any git repository on your system
bun scripts/generate-changelog.ts /path/to/repo abc123 def456

# Generate changelog between tags from another project
bun scripts/generate-changelog.ts ~/projects/my-app v1.0.0 v2.0.0

# Use relative paths
bun scripts/generate-changelog.ts ../other-project HEAD~5 HEAD

# Save to file
bun scripts/generate-changelog.ts . HEAD~5 HEAD --output CHANGELOG.md

# Specify output format
bun scripts/generate-changelog.ts /path/to/repo HEAD~5 HEAD --format markdown

# Analyze multiple repositories by changing the path
bun scripts/generate-changelog.ts ~/work/project1 v1.0.0 HEAD
bun scripts/generate-changelog.ts ~/work/project2 v2.0.0 HEAD
```

### Programmatic Usage

```typescript
import { generateChangelog } from './scripts/generate-changelog';

const changelog = await generateChangelog({
  fromCommit: 'HEAD~10',
  toCommit: 'HEAD',
  cwd: '/path/to/any/git/repo',  // Specify any repository
  format: 'markdown'
});

console.log(changelog);

// Analyze multiple repositories programmatically
const repos = ['~/projects/app1', '~/projects/app2', '~/projects/app3'];
for (const repo of repos) {
  const changelog = await generateChangelog({
    fromCommit: 'v1.0.0',
    toCommit: 'HEAD',
    cwd: repo
  });
  console.log(`\n=== ${repo} ===\n${changelog}`);
}
```

## Features

- **Any Repository**: Analyze git commits from **any repository** on your system - not just the current directory
- **Automatic Analysis**: Claude analyzes git logs and diffs to understand changes
- **Smart Categorization**: Changes are grouped into categories:
  - New Features
  - Bug Fixes
  - Breaking Changes
  - Improvements
  - Documentation
  - Other Changes
- **Multiple Formats**: Output as Markdown, plain text, or JSON
- **Professional Output**: Release-ready changelog format
- **Cost Tracking**: Shows token usage and cost for each generation
- **Repository Validation**: Automatically validates that the specified path is a git repository

## How It Works

1. The script uses the Claude Agent SDK to interact with Claude
2. Claude executes git commands to analyze commits:
   - `git log` to see commit messages
   - `git diff --stat` to see file changes
   - `git diff` to see detailed changes
3. Claude analyzes the changes and generates a structured changelog
4. Results are displayed and optionally saved to a file

## Example Output

```markdown
# Changelog

## New Features
- Added user authentication system (commit abc123)
- Implemented dark mode toggle (commit def456)

## Bug Fixes
- Fixed memory leak in data processing (commit ghi789)
- Resolved race condition in async handlers (commit jkl012)

## Improvements
- Optimized database queries for 30% performance gain (commit mno345)
- Enhanced error messages for better debugging (commit pqr678)

## Documentation
- Updated API documentation with new endpoints (commit stu901)
```

## Options

| Argument/Option | Description | Default |
|-----------------|-------------|---------|
| `<repo-path>` | Path to git repository (required) | - |
| `<from-commit>` | Starting commit reference (required) | - |
| `<to-commit>` | Ending commit reference (required) | - |
| `--format <type>` | Output format: `markdown`, `plain`, or `json` | `markdown` |
| `--output <file>` | Save to file instead of stdout | None (stdout) |
| `--help, -h` | Show help message | - |

## Advanced Configuration

You can customize the changelog generation by modifying the prompt in the script or by adjusting SDK options:

```typescript
const result = query({
  prompt: customPrompt,
  options: {
    permissionMode: 'bypassPermissions', // Auto-approve git commands
    allowedTools: ['Bash', 'Read', 'Grep'], // Only allow specific tools
    systemPrompt: {
      type: 'preset',
      preset: 'claude_code',
      append: 'Your custom instructions here'
    }
  }
});
```

## Troubleshooting

**Error: Path does not exist**
- Verify the repository path is correct
- Use absolute paths (`/full/path/to/repo`) or relative paths (`../repo`, `./repo`)
- Expand `~` manually or use full home directory path

**Error: Not a git repository**
- The specified path must contain a `.git` directory
- Run `git init` in the directory first if it's not a git repository yet

**Error: Invalid commit reference**
- Verify commit hashes or references exist in that specific repository
- Navigate to the repo and run: `git log --oneline`
- Common references: `HEAD`, `HEAD~5`, `main`, `v1.0.0`, commit hashes

**Error: ANTHROPIC_API_KEY not set**
- Set your API key: `export ANTHROPIC_API_KEY="your-key"`

## Real-World Examples

```bash
# Generate changelog for your work project
bun scripts/generate-changelog.ts ~/work/api-server v2.0.0 HEAD --output ~/Desktop/API_CHANGELOG.md

# Compare commits across different projects
bun scripts/generate-changelog.ts ~/personal/blog HEAD~20 HEAD
bun scripts/generate-changelog.ts ~/work/frontend main dev

# Analyze open source repositories you've cloned
bun scripts/generate-changelog.ts ~/github/react v18.0.0 v18.1.0
bun scripts/generate-changelog.ts ~/github/nodejs v16.0.0 v17.0.0
```

## Contributing

This script demonstrates the power of the Claude Agent SDK. Feel free to extend it with:
- Custom changelog templates
- Integration with release management tools
- Automated PR changelog generation
- Semantic versioning suggestions

## License

MIT