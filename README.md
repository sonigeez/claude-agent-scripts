# Claude Agent SDK - AI-Powered Git Tools

AI-powered scripts for git workflow automation using the Claude Agent SDK.

## 🚀 Quick Start

### Installation

```bash
bun install
```

### Global Setup (Recommended)

Make scripts accessible from anywhere in your system:

```bash
./scripts/setup-global-access.sh
```

Then restart your terminal or run `source ~/.zshrc`

## 📦 Available Scripts

### 1. AI Commit Message Generator
Generate professional commit messages for staged changes from any git repository.

```bash
# After global setup
ai-commit /path/to/repo --style conventional --commit

# Or directly
bun scripts/generate-commit-message.ts /path/to/repo
```

**Supported Styles:**
- `conventional` - feat(scope): description
- `semantic` - Clear descriptive messages
- `detailed` - Full message with body
- `simple` - Concise one-liners

[Full Documentation →](docs/COMMIT_MESSAGE_README.md)

### 2. Changelog Generator
Generate professional changelogs between any two commits from any repository.

```bash
# After global setup
changelog /path/to/repo HEAD~10 HEAD --output CHANGELOG.md

# Or directly
bun scripts/generate-changelog.ts /path/to/repo v1.0.0 v2.0.0
```

[Full Documentation →](docs/CHANGELOG_GENERATOR_README.md)

### 3. Bug Introduction Finder
Find when and how bugs were introduced using AI-powered git bisect analysis.

```bash
# After global setup
find-bug /path/to/repo "Login fails with 401 error" --good v1.0.0

# Or directly
bun scripts/find-bug-introduction.ts /path/to/repo "Memory leak in processor" --good HEAD~20
```

**Features:**
- AI-powered commit analysis
- Manual or automated git bisect
- Root cause explanation
- Fix recommendations

[Full Documentation →](docs/FIND_BUG_INTRODUCTION_README.md)

### 4. AI Code Review
Professional code reviews for commits, staged changes, PRs, and commit ranges.

```bash
# After global setup
code-review . staged --focus security,performance
code-review /path/to/repo abc123

# Or directly
bun scripts/code-review.ts . staged
bun scripts/code-review.ts /path/to/repo pr --pr 42
```

**Features:**
- Reviews security, bugs, performance, code quality
- Severity filtering (critical, major, minor)
- Pull request support (via gh CLI)
- Focus areas for targeted reviews

[Full Documentation →](docs/CODE_REVIEW_README.md)

### 5. Release Notes Generator
Generate user-facing release notes between versions. Marketing-focused and user-friendly.

```bash
# After global setup
release-notes . v1.0.0 v2.0.0 --style marketing --audience users
release-notes /path/to/repo v1.0.0 HEAD --output RELEASE_NOTES.md

# Or directly
bun scripts/release-notes.ts . v1.0.0 v2.0.0 --style concise
```

**Features:**
- User-focused, benefit-oriented content
- Multiple styles (detailed, concise, marketing)
- Audience targeting (users, developers, all)
- Smart categorization (breaking, features, fixes)
- GitHub release ready

[Full Documentation →](docs/RELEASE_NOTES_README.md)

## 🎯 Key Features

- ✅ **Any Repository** - Works with any git repo on your system
- ✅ **Context-Aware** - Reads full files for better understanding
- ✅ **Multiple Styles** - Conventional commits, semantic, detailed, simple
- ✅ **Auto-Commit** - Optionally commit with generated messages
- ✅ **Global Access** - Use from anywhere after setup
- ✅ **Cost Tracking** - Shows token usage and costs

## 📖 Documentation

- [Global Setup Guide](docs/GLOBAL_SETUP.md) - Make scripts accessible everywhere
- [Commit Message Generator](docs/COMMIT_MESSAGE_README.md) - Full documentation
- [Changelog Generator](docs/CHANGELOG_GENERATOR_README.md) - Full documentation
- [Bug Introduction Finder](docs/FIND_BUG_INTRODUCTION_README.md) - Full documentation
- [AI Code Review](docs/CODE_REVIEW_README.md) - Full documentation
- [Release Notes Generator](docs/RELEASE_NOTES_README.md) - Full documentation
- [Quick Reference](docs/QUICK_REFERENCE.md) - Command cheat sheet

## 💡 Examples

```bash
# Generate commit message for current project
cd ~/work/my-app
git add .
ai-commit . --commit

# Generate changelog for any project
changelog ~/work/api v1.0.0 HEAD --output CHANGELOG.md

# Find when a bug was introduced
find-bug ~/work/api "Memory leak in processor" --good v1.0.0 --bad HEAD

# Review code before committing
git add .
code-review . staged --focus security

# Generate release notes for version
release-notes ~/work/api v1.0.0 v2.0.0 --style marketing --output RELEASE_NOTES.md

# Use with different repositories
ai-commit ~/personal/blog --style simple
changelog ~/work/frontend HEAD~20 HEAD
find-bug . "Login fails" --test "bun test auth.test.ts" --auto
code-review ~/work/backend HEAD~5..HEAD --severity critical
release-notes . v1.0.0 v2.0.0 --style concise
```

## 🛠️ Development

```bash
# Run the base script
bun run index.ts

# Test commit message generator
bun scripts/generate-commit-message.ts . --help

# Test changelog generator
bun scripts/generate-changelog.ts . HEAD~5 HEAD
```

## 📋 Requirements

- [Bun](https://bun.sh) - JavaScript runtime
- Anthropic API key - Set as `ANTHROPIC_API_KEY` environment variable
- Git repositories to analyze

## 🔑 API Key Setup

```bash
export ANTHROPIC_API_KEY="your-api-key-here"
```

Add to your `~/.zshrc` or `~/.bashrc` to make it permanent.

## 📄 License

MIT

---

Built with [Claude Agent SDK](https://docs.anthropic.com/en/docs/claude-code/agent-sdk) 🤖
