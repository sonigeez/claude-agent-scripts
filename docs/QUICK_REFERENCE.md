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

## 🎯 Real-World Examples

### Daily Workflow
```bash
# Work on feature
cd ~/work/api
git add .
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
changelog . v1.0.0 HEAD --output RELEASE_NOTES.md
gh release create v2.0.0 -F RELEASE_NOTES.md
```

## 🔧 Troubleshooting

```bash
# Check if commands are installed
which ai-commit
which changelog

# View help
ai-commit --help
changelog --help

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
- Average tokens: 1000-3000 input, 50-200 output

## 🔗 Full Documentation

- [Global Setup Guide](GLOBAL_SETUP.md)
- [Commit Message Generator](COMMIT_MESSAGE_README.md)
- [Changelog Generator](CHANGELOG_GENERATOR_README.md)
- [Main README](../README.md)

---

**Need help?** Run `ai-commit --help` or `changelog --help`