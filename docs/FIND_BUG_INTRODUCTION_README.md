
# Bug Introduction Finder

Find when and how bugs were introduced using AI-powered git bisect analysis. Works with **any git repository** on your system.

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
# Basic usage - analyze recent commits
bun scripts/find-bug-introduction.ts . "Login fails with 401 error"

# Specify good/bad commit range
bun scripts/find-bug-introduction.ts ~/work/api "Memory leak in data processor" --good v1.0.0 --bad HEAD

# Automated bisect with test command
bun scripts/find-bug-introduction.ts . "Tests failing" --test "bun test" --auto

# Analyze any repository
bun scripts/find-bug-introduction.ts /path/to/repo "API returns null" --good abc123 --bad def456

# With specific commit range
bun scripts/find-bug-introduction.ts . "Button not clickable" --good HEAD~10 --bad HEAD
```

### Programmatic Usage

```typescript
import { findBugIntroduction } from './scripts/find-bug-introduction';

const result = await findBugIntroduction({
  repoPath: '/path/to/repo',
  bugDescription: 'User authentication fails',
  goodCommit: 'v1.0.0',
  badCommit: 'HEAD'
});

console.log(result.analysis);
```

## Features

- **AI-Powered Analysis**: Claude analyzes commits to understand what caused the bug
- **Manual or Automated**: Use manual analysis or automated git bisect with test commands
- **Any Repository**: Works with any git repository on your system
- **Detailed Explanations**: Gets clear explanations of what changed and why it broke
- **Smart Detection**: Analyzes code changes, not just commit messages
- **Root Cause Analysis**: Understands the underlying issue, not just symptoms
- **Fix Recommendations**: Suggests approaches to fix the bug
- **Context-Aware**: Reads actual code to understand impact of changes

## How It Works

### Manual Mode (Default)
1. Analyzes commits in the specified range
2. Reads commit messages and code changes
3. Uses AI to identify which commit likely introduced the bug
4. Explains what changed and why it caused the issue

### Automated Mode (`--auto` with `--test`)
1. Starts git bisect
2. Runs your test command at each bisect step
3. Automatically finds the first failing commit
4. Analyzes that commit in detail
5. Explains what caused the bug

## Examples

### Find Recent Bug
```bash
bun scripts/find-bug-introduction.ts . "Login button doesn't work"
```

Output:
```
🔍 Starting bug bisect analysis...
📝 Bug description: Login button doesn't work
📍 Good commit: HEAD~20
📍 Bad commit: HEAD

🔎 Analyzing commit range...

Reading commits...
Analyzing commit abc123: "Refactor authentication"
Reading changed files...
Analyzing commit def456: "Update UI components"

✅ Analysis complete!

================================================================================
BUG INTRODUCTION ANALYSIS
================================================================================

Problematic Commit: def456
Message: "Update UI components"

The bug was introduced in commit def456. Here's what happened:

Files Changed:
- src/components/LoginButton.tsx
- src/styles/button.css

Root Cause:
The LoginButton component was refactored to use a new event handler pattern,
but the onClick handler was accidentally removed in the process.

Specific Issue:
Line 23 in LoginButton.tsx previously had:
  <button onClick={handleLogin}>

After the change:
  <button className="login-btn">

The onClick handler was removed, making the button non-functional.

Recommendation:
Add back the onClick handler:
  <button onClick={handleLogin} className="login-btn">

================================================================================
```

### Automated Bisect with Tests
```bash
cd ~/work/api
bun scripts/find-bug-introduction.ts . "API tests failing" --test "bun test api.test.ts" --auto
```

### Specify Exact Range
```bash
# You know it worked in v1.0.0 but broken in v1.1.0
bun scripts/find-bug-introduction.ts ~/work/app "Feature X broken" --good v1.0.0 --bad v1.1.0
```

### Multiple Repositories
```bash
# Debug issue in different project
bun scripts/find-bug-introduction.ts ~/work/backend "Database connection fails" --good HEAD~30

# Check another repo
bun scripts/find-bug-introduction.ts ~/work/frontend "UI rendering issue" --good main --bad feature-branch
```

## Options

| Argument/Option | Description | Default |
|-----------------|-------------|---------|
| `<repo-path>` | Path to git repository (required) | - |
| `<bug-description>` | Clear description of the bug (required) | - |
| `--good <commit>` | Known good commit (when bug didn't exist) | `HEAD~20` |
| `--bad <commit>` | Known bad commit (when bug exists) | `HEAD` |
| `--test <command>` | Test command for automated bisect | None |
| `--auto` | Use automated git bisect (requires --test) | `false` |
| `--help, -h` | Show help message | - |

## Best Practices

### 1. Provide Clear Bug Descriptions
```bash
# Good ✅
"Login fails with 401 error when using OAuth"
"Memory leak in data processor causes crash after 1000 requests"
"Delete button doesn't work on mobile devices"

# Bad ❌
"It's broken"
"Something wrong"
"Bug"
```

### 2. Specify Good Commit When Known
```bash
# If you know it worked in v1.0.0
--good v1.0.0

# If it worked 5 commits ago
--good HEAD~5

# If it worked on main branch
--good main
```

### 3. Use Automated Mode for Reproducible Bugs
```bash
# When you have a failing test
--test "bun test specific.test.ts" --auto

# When you have a reproduction script
--test "./reproduce-bug.sh" --auto
```

### 4. Narrow the Range
```bash
# Don't search too far back
--good HEAD~10  # Last 10 commits

# Instead of
--good HEAD~1000  # Takes very long
```

## Real-World Workflows

### Debugging Production Issue
```bash
# Production broke after last deployment
cd ~/work/api
bun scripts/find-bug-introduction.ts . "500 error on /api/users endpoint" --good production --bad main
```

### Tracking Down Test Failure
```bash
# Tests started failing recently
bun scripts/find-bug-introduction.ts . "User model tests failing" --test "bun test user.test.ts" --auto --good HEAD~15
```

### Finding Performance Regression
```bash
# App became slow
bun scripts/find-bug-introduction.ts ~/work/frontend "Page load time increased from 1s to 5s" --good v2.0.0 --bad HEAD
```

### Investigating Feature Breakage
```bash
# Feature worked, now doesn't
bun scripts/find-bug-introduction.ts . "Export to PDF feature not working" --good feature-branch~20 --bad feature-branch
```

## Troubleshooting

**No commits found in range**
- Check that your good/bad commits are valid: `git log --oneline`
- Make sure good commit is actually before bad commit

**Analysis not finding the issue**
- Provide more specific bug description
- Narrow the commit range
- Try automated mode if you have a test

**Git bisect already in progress**
- Reset bisect: `cd <repo> && git bisect reset`
- Run the script again

**Test command fails**
- Make sure test command works: `bun test`
- Use full path to test files if needed
- Ensure test command returns proper exit codes (0 = pass, non-zero = fail)

**ANTHROPIC_API_KEY not set**
- Set your API key: `export ANTHROPIC_API_KEY="your-key"`

## Advanced Usage

### Custom Test Script
Create a test script that returns 0 for good, 1 for bad:

```bash
#!/bin/bash
# test-for-bug.sh
if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
    exit 0  # Good
else
    exit 1  # Bad
fi
```

Then use it:
```bash
bun scripts/find-bug-introduction.ts . "API health check fails" --test "./test-for-bug.sh" --auto
```

### Batch Analysis
```typescript
import { findBugIntroduction } from './scripts/find-bug-introduction';

const bugs = [
  { desc: 'Login fails', good: 'v1.0.0', bad: 'v1.1.0' },
  { desc: 'Export broken', good: 'v1.0.0', bad: 'v1.1.0' },
  { desc: 'Search slow', good: 'v1.0.0', bad: 'v1.1.0' }
];

for (const bug of bugs) {
  console.log(`\n=== Analyzing: ${bug.desc} ===\n`);
  const result = await findBugIntroduction({
    repoPath: '.',
    bugDescription: bug.desc,
    goodCommit: bug.good,
    badCommit: bug.bad
  });
  console.log(result.analysis);
}
```

### Integration with CI
```yaml
# .github/workflows/bug-finder.yml
name: Find Bug Introduction
on:
  workflow_dispatch:
    inputs:
      bug_description:
        description: 'Bug description'
        required: true
      good_commit:
        description: 'Known good commit'
        required: true

jobs:
  find-bug:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      - uses: oven-sh/setup-bun@v1
      - name: Find bug
        run: |
          bun scripts/find-bug-introduction.ts . "${{ github.event.inputs.bug_description }}" \
            --good "${{ github.event.inputs.good_commit }}" \
            --bad HEAD
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

## Tips

1. **Start with a narrow range** - It's faster and more accurate
2. **Be specific in bug descriptions** - More detail = better analysis
3. **Use automated mode when possible** - More reliable than manual
4. **Keep test commands simple** - Fast tests speed up bisect
5. **Document findings** - Save the analysis output for future reference

## Cost Reference

- **Manual analysis**: ~$0.03-0.08 per run (analyzes multiple commits)
- **Automated bisect**: ~$0.05-0.15 per run (depends on range size)
- Typical token usage: 2000-8000 input, 200-500 output

## Related Tools

- [Commit Message Generator](COMMIT_MESSAGE_README.md) - Generate commit messages
- [Changelog Generator](CHANGELOG_GENERATOR_README.md) - Generate changelogs
- [Quick Reference](QUICK_REFERENCE.md) - Command cheat sheet

## License

MIT