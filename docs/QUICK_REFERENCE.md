# Quick Reference Card

## 🚀 One-Time Setup

```bash
cd /Users/bharatsoni/claude-agent-sdk
./scripts/setup-global-access.sh
source ~/.zshrc  # or restart terminal
```

## 📝 Commit Message Generator

### Basic Usage
```bash
ai-commit .                              # Current directory
ai-commit /path/to/repo                  # Any repository
ai-commit ~/work/project --commit        # Auto-commit
```

### With Options
```bash
ai-commit . --style conventional         # Conventional commits (default)
ai-commit . --style semantic             # Semantic messages
ai-commit . --style detailed             # Detailed with body
ai-commit . --style simple               # Simple one-liners
ai-commit . --length 50                  # Custom subject length
ai-commit . --commit                     # Auto-commit after generating
```

### Workflow
```bash
cd ~/work/my-app
git add .
ai-commit . --commit
```

## 📋 Changelog Generator

### Basic Usage
```bash
changelog . HEAD~10 HEAD                              # Current directory
changelog /path/to/repo v1.0.0 v2.0.0               # Any repository
changelog ~/work/project abc123 def456              # Specific commits
```

### With Options
```bash
changelog . HEAD~10 HEAD --format markdown          # Markdown (default)
changelog . HEAD~10 HEAD --format plain             # Plain text
changelog . HEAD~10 HEAD --format json              # JSON
changelog . v1.0.0 HEAD --output CHANGELOG.md       # Save to file
```

### Common Patterns
```bash
# Between tags
changelog ~/work/api v1.0.0 v2.0.0

# Last N commits
changelog . HEAD~20 HEAD

# Between branches
changelog ~/work/frontend main develop

# Specific range
changelog . abc123 def456
```

## 🔍 Bug Introduction Finder

### Basic Usage
```bash
find-bug . "Login fails with 401"                   # Current directory
find-bug /path/to/repo "Memory leak in processor"  # Any repository
find-bug ~/work/api "API returns null"             # Specific repo
```

### With Options
```bash
find-bug . "Bug description" --good v1.0.0          # Specify good commit
find-bug . "Bug description" --bad HEAD             # Specify bad commit
find-bug . "Bug description" --good HEAD~20 --bad HEAD  # Specific range
find-bug . "Tests failing" --test "bun test" --auto    # Automated bisect
```

### Common Patterns
```bash
# Recent bug
find-bug . "Feature X broken"

# With known good version
find-bug ~/work/app "UI not rendering" --good v2.0.0

# Automated with test
find-bug . "Login fails" --test "bun test auth.test.ts" --auto

# Specific commit range
find-bug ~/work/api "Memory leak" --good abc123 --bad def456
```

## 🔎 AI Code Review

### Basic Usage
```bash
code-review . staged                                    # Review staged changes
code-review /path/to/repo abc123                        # Review specific commit
code-review ~/work/api HEAD~5..HEAD                     # Review commit range
```

### With Options
```bash
code-review . staged --focus security                   # Focus on security
code-review . staged --focus security,performance       # Multiple focus areas
code-review . HEAD~10..HEAD --severity critical         # Only critical issues
code-review . pr --pr 42                                # Review pull request
```

### Common Patterns
```bash
# Pre-commit review
git add .
code-review . staged

# Security review
code-review . staged --focus security

# Review recent changes
code-review . HEAD~5..HEAD

# PR review with focus
code-review . pr --pr 42 --focus security,bugs

# Critical issues only
code-review ~/work/api HEAD~10..HEAD --severity critical
```

## 📄 Release Notes Generator

### Basic Usage
```bash
release-notes . v1.0.0 v2.0.0                           # Basic release notes
release-notes /path/to/repo v1.0.0 v2.0.0              # Any repository
release-notes ~/work/api v1.0.0 HEAD                   # Up to current
```

### With Options
```bash
release-notes . v1.0.0 v2.0.0 --style concise          # Brief format
release-notes . v1.0.0 v2.0.0 --style marketing        # User-focused
release-notes . v1.0.0 v2.0.0 --style detailed         # Comprehensive
release-notes . v1.0.0 v2.0.0 --audience users         # For end users
release-notes . v1.0.0 v2.0.0 --audience developers    # For developers
release-notes . v1.0.0 v2.0.0 --output RELEASE_NOTES.md # Save to file
```

### Common Patterns
```bash
# Marketing release announcement
release-notes . v1.0.0 v2.0.0 --style marketing --audience users

# Technical release for developers
release-notes . v1.0.0 v2.0.0 --style detailed --audience developers

# GitHub release
release-notes . v1.0.0 HEAD --style marketing --output notes.md
gh release create v2.0.0 -F notes.md

# Concise update notes
release-notes ~/work/api v2.1.0 v2.2.0 --style concise --output RELEASE.md
```

## 🎯 Real-World Examples

### Daily Workflow
```bash
# Work on feature
cd ~/work/api
git add .

# Review changes before committing
code-review . staged --focus security

# Commit after review passes
ai-commit . --style conventional --commit

# Generate changelog for release
changelog . v1.0.0 HEAD --output CHANGELOG.md
```

### Multiple Projects
```bash
# Commit across projects
for repo in ~/work/*; do
    cd "$repo"
    git add .
    ai-commit . --commit
done

# Generate changelogs
changelog ~/work/api v1.0.0 HEAD
changelog ~/work/frontend v2.0.0 HEAD
changelog ~/personal/blog HEAD~50 HEAD
```

### Release Preparation
```bash
cd ~/work/api

# Generate user-facing release notes
release-notes . v1.0.0 HEAD --style marketing --output RELEASE_NOTES.md

# Generate technical changelog
changelog . v1.0.0 HEAD --output CHANGELOG.md

# Create GitHub release
gh release create v2.0.0 -F RELEASE_NOTES.md
```

### Debugging Workflow
```bash
# Bug appeared after recent changes
cd ~/work/api
find-bug . "Login returns 401" --good HEAD~10

# Review the problematic commit
code-review . abc123

# Production bug investigation
find-bug ~/work/app "Memory leak on /api/users" --good production --bad main

# With automated test
find-bug . "Tests failing" --test "bun test user.test.ts" --auto --good v1.0.0
```

## 🔧 Troubleshooting

```bash
# Check if commands are installed
which ai-commit
which changelog
which find-bug
which code-review
which release-notes

# View help
ai-commit --help
changelog --help
find-bug --help
code-review --help
release-notes --help

# Check environment
echo $CLAUDE_AGENT_SDK_PATH
echo $ANTHROPIC_API_KEY

# Re-run setup
cd /Users/bharatsoni/claude-agent-sdk
./scripts/setup-global-access.sh
```

## 💡 Pro Tips

### Git Aliases
Add to `~/.gitconfig`:
```ini
[alias]
    ai = !ai-commit $(git rev-parse --show-toplevel)
    aic = !ai-commit $(git rev-parse --show-toplevel) --commit
```

Usage:
```bash
cd /any/repo
git ai          # Generate message
git aic         # Generate and commit
```

### Custom Wrapper
Create `~/.local/bin/my-commit`:
```bash
#!/bin/bash
ai-commit "$@" --style conventional --commit
```

### Batch Operations
```bash
# Generate commits for all modified repos
for repo in ~/work/*; do
    cd "$repo"
    if [[ -n $(git status -s) ]]; then
        git add .
        ai-commit . --commit
    fi
done
```

## 📊 Cost Reference

- **Commit Messages**: ~$0.01-0.03 per generation
- **Changelogs**: ~$0.02-0.05 per generation
- **Bug Finder**: ~$0.03-0.15 per analysis (depends on commit range)
- **Code Review**: ~$0.01-0.20 per review (depends on size)
- **Release Notes**: ~$0.02-0.20 per generation (depends on commits)
- Average tokens: 1000-8000 input, 50-1000 output

## 🔗 Full Documentation

- [Global Setup Guide](GLOBAL_SETUP.md)
- [Commit Message Generator](COMMIT_MESSAGE_README.md)
- [Changelog Generator](CHANGELOG_GENERATOR_README.md)
- [Bug Introduction Finder](FIND_BUG_INTRODUCTION_README.md)
- [AI Code Review](CODE_REVIEW_README.md)
- [Release Notes Generator](RELEASE_NOTES_README.md)
- [Main README](../README.md)

---

**Need help?** Run `ai-commit --help`, `changelog --help`, `find-bug --help`, `code-review --help`, or `release-notes --help`