# Global Access Setup Guide

Make your Claude Agent SDK scripts accessible from **anywhere** in your system!

## 🚀 Quick Setup (Recommended)

Run the automated setup script:

```bash
cd /Users/bharatsoni/claude-agent-sdk
./scripts/setup-global-access.sh
```

Then restart your terminal or run:
```bash
source ~/.zshrc  # or ~/.bashrc for bash
```

**That's it!** You can now use the commands from any directory.

## 📋 Available Commands After Setup

### Commit Message Generator
```bash
# From any directory, any repository
ai-commit .
ai-commit /path/to/any/repo
ai-commit ~/work/project --style conventional --commit

# Full command name also works
git-ai-commit . --style detailed
```

### Changelog Generator
```bash
# From any directory, any repository
changelog . HEAD~10 HEAD
changelog /path/to/repo v1.0.0 v2.0.0 --output CHANGELOG.md
changelog ~/work/app abc123 def456

# Full command name also works
git-changelog ~/projects/api HEAD~5 HEAD
```

### Bug Introduction Finder
```bash
# From any directory, any repository
find-bug . "Login fails with 401"
find-bug /path/to/repo "Memory leak in processor" --good v1.0.0
find-bug ~/work/api "Tests failing" --test "bun test" --auto

# Full command name also works
git-find-bug ~/projects/backend "API returns null" --good HEAD~20
```

### AI Code Review
```bash
# From any directory, any repository
code-review . staged
code-review /path/to/repo abc123
code-review ~/work/api HEAD~5..HEAD --focus security
code-review . pr --pr 42 --severity critical

# Full command name also works
git-code-review ~/projects/frontend staged --focus performance
```

### Release Notes Generator
```bash
# From any directory, any repository
release-notes . v1.0.0 v2.0.0
release-notes /path/to/repo v1.0.0 v2.0.0 --style marketing
release-notes ~/work/api v1.0.0 HEAD --output RELEASE_NOTES.md
release-notes . v1.0.0 v2.0.0 --audience developers --style detailed

# Full command name also works
git-release-notes ~/projects/app v1.0.0 HEAD --style concise
```

## 🎯 Real-World Usage Examples

### Generate commit message for current project
```bash
cd ~/work/my-app
git add .
ai-commit . --commit
```

### Review code before committing
```bash
cd ~/work/api
git add .
code-review . staged --focus security
# After review passes, commit
ai-commit . --commit
```

### Generate changelog for different project
```bash
# You're in ~/work/project-a
# But you want changelog for project-b
changelog ~/work/project-b v1.0.0 HEAD --output ~/Desktop/CHANGELOG.md
```

### Analyze multiple repositories
```bash
# Generate commits for multiple projects
ai-commit ~/work/api --commit
ai-commit ~/work/frontend --commit
ai-commit ~/personal/blog --commit

# Generate changelogs for multiple projects
changelog ~/work/api v1.0.0 HEAD
changelog ~/work/frontend v2.0.0 HEAD

# Review recent changes across projects
code-review ~/work/api HEAD~5..HEAD --severity critical
code-review ~/work/frontend staged --focus performance
```

### Debug production issues
```bash
# Find when bug was introduced
find-bug ~/work/api "Memory leak on /api/users" --good production --bad main

# Automated bisect with test
cd ~/work/frontend
find-bug . "UI not rendering" --test "bun test ui.test.ts" --auto --good v2.0.0
```

## 🛠️ Manual Setup Options

If you prefer manual setup or the automated script doesn't work for your shell:

### Option 1: Shell Aliases (Recommended)

Add to your `~/.zshrc`, `~/.bashrc`, or `~/.bash_profile`:

```bash
# Claude Agent SDK Scripts
export CLAUDE_AGENT_SDK_PATH="/Users/bharatsoni/claude-agent-sdk"

alias git-ai-commit='bun "$CLAUDE_AGENT_SDK_PATH/scripts/generate-commit-message.ts"'
alias git-changelog='bun "$CLAUDE_AGENT_SDK_PATH/scripts/generate-changelog.ts"'
alias git-find-bug='bun "$CLAUDE_AGENT_SDK_PATH/scripts/find-bug-introduction.ts"'
alias git-code-review='bun "$CLAUDE_AGENT_SDK_PATH/scripts/code-review.ts"'
alias git-release-notes='bun "$CLAUDE_AGENT_SDK_PATH/scripts/release-notes.ts"'

# Short aliases
alias ai-commit='git-ai-commit'
alias changelog='git-changelog'
alias find-bug='git-find-bug'
alias code-review='git-code-review'
alias release-notes='git-release-notes'
```

Then reload your shell:
```bash
source ~/.zshrc  # or your shell config file
```

### Option 2: Add to PATH

Create wrapper scripts in a directory that's in your PATH (e.g., `/usr/local/bin`):

```bash
# Create wrapper for commit message generator
sudo tee /usr/local/bin/git-ai-commit << 'EOF'
#!/bin/bash
bun /Users/bharatsoni/claude-agent-sdk/scripts/generate-commit-message.ts "$@"
EOF

# Create wrapper for changelog generator
sudo tee /usr/local/bin/git-changelog << 'EOF'
#!/bin/bash
bun /Users/bharatsoni/claude-agent-sdk/scripts/generate-changelog.ts "$@"
EOF

# Create wrapper for bug finder
sudo tee /usr/local/bin/git-find-bug << 'EOF'
#!/bin/bash
bun /Users/bharatsoni/claude-agent-sdk/scripts/find-bug-introduction.ts "$@"
EOF

# Create wrapper for code review
sudo tee /usr/local/bin/git-code-review << 'EOF'
#!/bin/bash
bun /Users/bharatsoni/claude-agent-sdk/scripts/code-review.ts "$@"
EOF

# Create wrapper for release notes
sudo tee /usr/local/bin/git-release-notes << 'EOF'
#!/bin/bash
bun /Users/bharatsoni/claude-agent-sdk/scripts/release-notes.ts "$@"
EOF

# Make them executable
sudo chmod +x /usr/local/bin/git-ai-commit
sudo chmod +x /usr/local/bin/git-changelog
sudo chmod +x /usr/local/bin/git-find-bug
sudo chmod +x /usr/local/bin/git-code-review
sudo chmod +x /usr/local/bin/git-release-notes
```

### Option 3: Symlinks

Create symlinks in your PATH:

```bash
cd /usr/local/bin
sudo ln -s /Users/bharatsoni/claude-agent-sdk/scripts/generate-commit-message.ts git-ai-commit
sudo ln -s /Users/bharatsoni/claude-agent-sdk/scripts/generate-changelog.ts git-changelog
sudo ln -s /Users/bharatsoni/claude-agent-sdk/scripts/find-bug-introduction.ts git-find-bug
sudo ln -s /Users/bharatsoni/claude-agent-sdk/scripts/code-review.ts git-code-review
sudo ln -s /Users/bharatsoni/claude-agent-sdk/scripts/release-notes.ts git-release-notes
```

### Option 4: Git Aliases

Add to your `~/.gitconfig`:

```ini
[alias]
    # AI-powered commit message
    ai = !bun /Users/bharatsoni/claude-agent-sdk/scripts/generate-commit-message.ts $(git rev-parse --show-toplevel)
    ai-commit = !bun /Users/bharatsoni/claude-agent-sdk/scripts/generate-commit-message.ts $(git rev-parse --show-toplevel) --commit

    # Changelog generation
    changelog = "!f() { bun /Users/bharatsoni/claude-agent-sdk/scripts/generate-changelog.ts $(git rev-parse --show-toplevel) \"$@\"; }; f"
```

Usage:
```bash
cd /path/to/any/repo
git ai              # Generate commit message
git ai-commit       # Generate and commit
git changelog HEAD~10 HEAD
```

## 🔍 Verify Installation

Test that the commands work:

```bash
# Test from any directory
cd ~
ai-commit --help
changelog --help

# Try with a real repository
cd /path/to/some/git/repo
ai-commit . --help
changelog . HEAD~5 HEAD
```

## 📦 Environment Variables

The setup creates this environment variable:

- `CLAUDE_AGENT_SDK_PATH` - Path to the claude-agent-sdk directory

You can reference this in your own scripts:

```bash
echo $CLAUDE_AGENT_SDK_PATH
# Output: /Users/bharatsoni/claude-agent-sdk

# Use in scripts
bun "$CLAUDE_AGENT_SDK_PATH/scripts/generate-commit-message.ts" . --commit
```

## 🎨 Advanced: Custom Wrapper Scripts

Create your own wrapper scripts with custom defaults:

```bash
# ~/.local/bin/my-commit
#!/bin/bash
# Always use conventional style and auto-commit
bun "$CLAUDE_AGENT_SDK_PATH/scripts/generate-commit-message.ts" "$@" --style conventional --commit
```

```bash
# ~/.local/bin/release-notes
#!/bin/bash
# Generate release notes with specific format
REPO="${1:-.}"
FROM="${2:-HEAD~10}"
TO="${3:-HEAD}"
bun "$CLAUDE_AGENT_SDK_PATH/scripts/generate-changelog.ts" "$REPO" "$FROM" "$TO" --format markdown --output RELEASE_NOTES.md
```

## 🔄 Updating

If you move the claude-agent-sdk directory:

1. Re-run the setup script:
   ```bash
   ./scripts/setup-global-access.sh
   ```

2. Or manually update the `CLAUDE_AGENT_SDK_PATH` variable in your shell config

## 🐛 Troubleshooting

**Command not found: ai-commit**
- Make sure you restarted your terminal or ran `source ~/.zshrc`
- Check that aliases were added: `grep -A 5 "Claude Agent SDK" ~/.zshrc`
- Try running the setup script again

**Permission denied**
- Make sure scripts are executable:
  ```bash
  chmod +x /Users/bharatsoni/claude-agent-sdk/scripts/*.ts
  chmod +x /Users/bharatsoni/claude-agent-sdk/scripts/*.sh
  ```

**Bun not found**
- Install Bun: `curl -fsSL https://bun.sh/install | bash`
- Or update your PATH to include Bun

**ANTHROPIC_API_KEY not set**
- Add to your shell config:
  ```bash
  export ANTHROPIC_API_KEY="your-key-here"
  ```

## 💡 Pro Tips

1. **Quick Commits Everywhere**
   ```bash
   # Stage changes in any project
   cd ~/work/any-project && git add . && ai-commit . --commit
   ```

2. **Changelog for Multiple Projects**
   ```bash
   for repo in ~/work/*; do
     changelog "$repo" v1.0.0 HEAD --output "$repo/CHANGELOG.md"
   done
   ```

3. **Create Release Notes**
   ```bash
   changelog . v1.0.0 v2.0.0 --format markdown --output RELEASE_NOTES.md
   ```

4. **Different Commit Styles per Project**
   ```bash
   # Work projects - conventional commits
   cd ~/work/api && ai-commit . --style conventional --commit

   # Personal projects - simple messages
   cd ~/personal/blog && ai-commit . --style simple --commit
   ```

5. **Combine with Other Git Commands**
   ```bash
   # Stage, generate message, and push
   git add . && ai-commit . --commit && git push

   # Generate changelog and create release
   changelog . v1.0.0 HEAD --output CHANGELOG.md && gh release create v2.0.0 -F CHANGELOG.md
   ```

## 🎉 You're All Set!

You can now generate AI-powered commit messages and changelogs for **any git repository** on your system, from **any directory**!

Try it out:
```bash
cd ~/work/any-project
ai-commit . --style conventional --commit
```