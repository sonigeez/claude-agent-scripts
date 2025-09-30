# AI-Powered Code Review

Professional code reviews using AI for commits, staged changes, PRs, and commit ranges. Works with **any git repository** on your system.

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
# Review staged changes
bun scripts/code-review.ts . staged

# Review specific commit
bun scripts/code-review.ts ~/work/api abc123

# Review last 3 commits
bun scripts/code-review.ts . HEAD~3..HEAD

# Review pull request (requires gh CLI)
bun scripts/code-review.ts . pr --pr 42

# Focus on specific areas
bun scripts/code-review.ts . staged --focus security,performance

# Only show critical issues
bun scripts/code-review.ts . HEAD~5..HEAD --severity critical
```

### Programmatic Usage

```typescript
import { reviewCode } from './scripts/code-review';

const result = await reviewCode({
  repoPath: '/path/to/repo',
  target: 'staged', // or commit hash, range, 'pr'
  focusAreas: ['security', 'performance'],
  severity: 'all'
});

console.log(result.summary);
```

## Features

- **Multiple Review Types**: Staged changes, commits, ranges, pull requests
- **Smart Analysis**: Reviews security, bugs, performance, code quality, architecture
- **Focus Areas**: Target specific concerns (security, performance, bugs, quality)
- **Severity Filtering**: Show only critical, major, or all issues
- **Pull Request Support**: Review PRs directly using gh CLI
- **Detailed Feedback**: File locations, line numbers, explanations, suggestions
- **Constructive**: Highlights both issues and strengths
- **Cost Tracking**: Shows token usage and USD cost

## Review Categories

### 1. Security Issues
- Authentication/authorization vulnerabilities
- Injection risks (SQL, XSS, command injection)
- Sensitive data exposure
- Cryptography issues
- Input validation gaps

### 2. Bugs & Logic Errors
- Off-by-one errors
- Null pointer/undefined issues
- Race conditions
- Edge case handling
- Exception handling

### 3. Performance
- Inefficient algorithms (O(n²) when O(n) possible)
- Unnecessary computations
- Memory leaks
- Database N+1 queries
- Blocking operations

### 4. Code Quality
- Readability and clarity
- Maintainability
- Best practices adherence
- Code duplication
- Naming conventions
- Documentation completeness

### 5. Architecture
- Design patterns usage
- Separation of concerns
- Modularity
- Dependency management
- API design

## Options

| Argument/Option | Description | Default |
|-----------------|-------------|---------|
| `<repo-path>` | Path to git repository (required) | - |
| `<target>` | What to review (required) | - |
| | - `staged`: Review staged changes | |
| | - `abc123`: Review specific commit | |
| | - `HEAD~3..HEAD`: Review commit range | |
| | - `pr`: Review pull request | |
| `--pr <number>` | PR number to review (with 'pr' target) | None |
| `--focus <areas>` | Comma-separated focus areas | All areas |
| | (security, performance, bugs, quality) | |
| `--severity <level>` | Filter by severity (all, critical, major) | `all` |
| `--help, -h` | Show help message | - |

## Examples

### Review Staged Changes
```bash
cd ~/work/my-app
git add .
bun scripts/code-review.ts . staged
```

Output:
```
🔍 Starting code review of staged changes...
📝 Analyzing staged changes

================================================================================
CODE REVIEW SUMMARY
================================================================================

## Summary
Overall code quality is good with a few concerns that should be addressed.

## Issues Found

### Critical
- **File**: src/auth/login.ts:45
  **Issue**: SQL query is vulnerable to injection - user input concatenated directly
  **Suggestion**: Use parameterized queries: db.query("SELECT * FROM users WHERE email = ?", [email])

### Major
- **File**: src/utils/cache.ts:23
  **Issue**: Memory leak - event listeners added but never removed
  **Suggestion**: Add cleanup in destructor: removeEventListener('change', handler)

### Minor
- **File**: src/components/Button.tsx:12
  **Issue**: Missing key prop in mapped array items
  **Suggestion**: Add unique key: items.map(item => <div key={item.id}>)

### Suggestions
- **File**: src/api/users.ts:67
  **Issue**: Consider adding error handling for network failures
  **Suggestion**: Wrap fetch in try-catch or add .catch() handler

## Strengths
- Well-structured component hierarchy
- Good test coverage for critical paths
- Consistent code style throughout

================================================================================
📊 Cost Information
================================================================================
Input tokens:  2,345
Output tokens: 487
Total cost:    $0.0144 USD
================================================================================
```

### Review Specific Commit
```bash
bun scripts/code-review.ts ~/work/api abc123
```

### Review Last 5 Commits
```bash
cd ~/work/frontend
bun scripts/code-review.ts . HEAD~5..HEAD
```

### Review Pull Request
```bash
# Requires gh CLI installed and authenticated
bun scripts/code-review.ts . pr --pr 123
```

### Focus on Security
```bash
bun scripts/code-review.ts . staged --focus security
```

Output will primarily focus on security-related issues.

### Critical Issues Only
```bash
bun scripts/code-review.ts . HEAD~10..HEAD --severity critical
```

Shows only critical severity issues, hiding minor issues and suggestions.

## Real-World Workflows

### Pre-Commit Review
```bash
# Review before committing
git add .
bun scripts/code-review.ts . staged

# If review passes, commit
git commit -m "Add feature X"
```

### Pre-Push Review
```bash
# Review all commits before pushing
bun scripts/code-review.ts . origin/main..HEAD

# If good, push
git push
```

### Pull Request Review
```bash
# Review PR before merging
bun scripts/code-review.ts ~/work/project pr --pr 42

# Review with security focus
bun scripts/code-review.ts . pr --pr 42 --focus security,bugs
```

### Feature Branch Review
```bash
# Review entire feature branch
git checkout feature/new-auth
bun scripts/code-review.ts . main..feature/new-auth
```

### Security Audit
```bash
# Security-focused review of recent changes
bun scripts/code-review.ts . HEAD~20..HEAD --focus security --severity critical
```

## Best Practices

### 1. Review Before Committing
```bash
# Always review staged changes
git add .
code-review . staged

# Fix issues, then commit
git commit
```

### 2. Focus Reviews for Efficiency
```bash
# Security changes - focus on security
code-review . staged --focus security

# Performance improvements - focus on performance
code-review . staged --focus performance

# Bug fixes - focus on bugs and testing
code-review . staged --focus bugs
```

### 3. Use Severity Filtering
```bash
# Quick scan for critical issues only
code-review . HEAD~10..HEAD --severity critical

# Full review including suggestions
code-review . staged --severity all
```

### 4. Review Meaningful Ranges
```bash
# Good ✅
code-review . HEAD~5..HEAD      # Last 5 commits
code-review . v1.0.0..v2.0.0   # Between versions

# Too broad ❌
code-review . HEAD~1000..HEAD  # Takes very long, overwhelming
```

### 5. Combine with CI/CD
```yaml
# .github/workflows/code-review.yml
name: AI Code Review
on: [pull_request]

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: oven-sh/setup-bun@v1
      - name: Review PR
        run: |
          bun scripts/code-review.ts . pr --pr ${{ github.event.pull_request.number }}
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

## Pull Request Reviews

To review pull requests, you need the GitHub CLI (`gh`) installed and authenticated:

```bash
# Install gh CLI
brew install gh

# Authenticate
gh auth login

# Review a PR
bun scripts/code-review.ts . pr --pr 42
```

The script will fetch the PR diff and analyze all changes.

## Troubleshooting

**Path does not exist**
- Check that the repository path is correct
- Use absolute paths or relative paths from current directory

**Not a git repository**
- Make sure the path contains a `.git` directory
- Run `git init` if needed

**PR not found**
- Install gh CLI: `brew install gh`
- Authenticate: `gh auth login`
- Check PR number is correct: `gh pr list`

**No staged changes**
- Make sure you have staged changes: `git add .`
- Check status: `git status`

**ANTHROPIC_API_KEY not set**
- Set your API key: `export ANTHROPIC_API_KEY="your-key"`
- Add to shell config to make permanent

**Review taking too long**
- Narrow the commit range
- Use `--severity critical` to focus on major issues
- Split large reviews into smaller chunks

## Understanding Review Output

### Severity Levels

- **Critical**: Issues that could cause security vulnerabilities, data loss, or system crashes
  - Example: SQL injection vulnerability, null pointer crash, memory leak

- **Major**: Issues that could cause incorrect behavior or significant performance problems
  - Example: Logic errors, race conditions, inefficient algorithms

- **Minor**: Issues that affect code quality but don't cause immediate problems
  - Example: Missing error handling, inconsistent naming, minor performance issues

- **Suggestions**: Best practice recommendations and improvements
  - Example: Add comments, extract functions, improve readability

### What to Fix First

1. **Critical issues**: Fix immediately, these are security/stability risks
2. **Major issues**: Fix before merging, these cause bugs or performance problems
3. **Minor issues**: Fix when convenient, improve code quality
4. **Suggestions**: Consider for future refactoring, nice-to-haves

## Advanced Usage

### Custom Review Script
```bash
#!/bin/bash
# review-feature.sh - Review entire feature branch

BRANCH=$(git branch --show-current)
BASE="main"

echo "Reviewing $BRANCH against $BASE..."
bun scripts/code-review.ts . "$BASE..$BRANCH" --focus security,bugs --severity major
```

### Batch Reviews
```typescript
import { reviewCode } from './scripts/code-review';

const commits = ['abc123', 'def456', 'ghi789'];

for (const commit of commits) {
  console.log(`\n=== Reviewing ${commit} ===\n`);
  const result = await reviewCode({
    repoPath: '.',
    target: commit,
    focusAreas: ['security']
  });

  // Save to file
  await Bun.write(`reviews/${commit}.md`, result.summary);
}
```

### Integration with Git Hooks
```bash
# .git/hooks/pre-commit
#!/bin/bash
echo "Running AI code review on staged changes..."
bun scripts/code-review.ts . staged --severity critical

if [ $? -ne 0 ]; then
    echo "❌ Critical issues found. Please fix before committing."
    exit 1
fi
```

## Cost Reference

- **Staged changes**: ~$0.01-0.03 per review
- **Single commit**: ~$0.01-0.04 per review
- **Commit range (5-10 commits)**: ~$0.05-0.15 per review
- **Pull request**: ~$0.05-0.20 per review (depends on size)
- Typical token usage: 1500-5000 input, 200-800 output

Costs scale with:
- Number of files changed
- Size of changes (lines of code)
- Depth of analysis requested
- Focus areas specified

## Tips

1. **Review early and often** - Catch issues before they compound
2. **Use focus areas** - More targeted, faster reviews
3. **Start with critical severity** - Quick scan for major issues
4. **Review before pushing** - Catch issues before they reach team
5. **Combine with tests** - Code review + test coverage = quality
6. **Save reviews** - Keep track of common issues for learning
7. **Automate in CI** - Every PR gets reviewed automatically

## Related Tools

- [Commit Message Generator](COMMIT_MESSAGE_README.md) - Generate commit messages
- [Changelog Generator](CHANGELOG_GENERATOR_README.md) - Generate changelogs
- [Bug Introduction Finder](FIND_BUG_INTRODUCTION_README.md) - Find when bugs appeared
- [Quick Reference](QUICK_REFERENCE.md) - Command cheat sheet

## License

MIT