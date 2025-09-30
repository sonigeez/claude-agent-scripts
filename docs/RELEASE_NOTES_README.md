# User-Facing Release Notes Generator

Generate professional, user-friendly release notes between git versions. **Different from changelog** - focuses on user impact, benefits, and marketing value rather than technical commit history.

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
# Basic release notes
bun scripts/release-notes.ts . v1.0.0 v2.0.0

# Concise format
bun scripts/release-notes.ts ~/work/api v1.0.0 v2.0.0 --style concise

# Marketing-focused
bun scripts/release-notes.ts . v2.0.0 HEAD --style marketing --audience users

# Technical notes for developers
bun scripts/release-notes.ts . v1.5.0 v2.0.0 --audience developers

# Save to file
bun scripts/release-notes.ts . v1.0.0 v2.0.0 --output RELEASE_NOTES.md

# For GitHub release
bun scripts/release-notes.ts . v1.0.0 HEAD --style marketing --output notes.md
gh release create v2.0.0 -F notes.md
```

### Programmatic Usage

```typescript
import { generateReleaseNotes } from './scripts/release-notes';

const result = await generateReleaseNotes({
  repoPath: '/path/to/repo',
  fromVersion: 'v1.0.0',
  toVersion: 'v2.0.0',
  style: 'marketing',
  audience: 'users',
  outputFile: 'RELEASE_NOTES.md'
});

console.log(result.notes);
```

## Features

- **User-Focused**: Emphasizes benefits and impact, not just changes
- **Multiple Styles**: Detailed, concise, or marketing-oriented
- **Audience Targeting**: Users, developers, or both
- **Smart Categorization**: Breaking changes, features, improvements, bug fixes
- **Upgrade Instructions**: Automatic guidance for breaking changes
- **GitHub Ready**: Perfect for GitHub releases
- **Cost Tracking**: Shows token usage and USD cost

## Changelog vs Release Notes

| Aspect | Changelog (existing) | Release Notes (this tool) |
|--------|---------------------|---------------------------|
| **Audience** | Developers | End users + developers |
| **Style** | Technical, detailed | User-friendly, benefit-focused |
| **Content** | All commits | Curated, important changes |
| **Language** | Technical jargon OK | Plain language |
| **Purpose** | Complete history | Marketing + communication |
| **Format** | Chronological commits | Categorized by impact |

**Example Difference:**

Changelog: `fix: resolve null pointer in auth handler`

Release Notes: `🐛 Fixed login issues that occurred when using OAuth authentication`

## Styles

### Detailed (Default)
Comprehensive notes with context and technical details. Good for major releases.

```markdown
## ✨ New Features

### Dark Mode Support
We've added full dark mode support across the application. Users can now toggle between light and dark themes in settings, and the app will remember their preference. This feature includes custom color schemes optimized for reduced eye strain during nighttime use.
```

### Concise
Brief, scannable format. Good for minor releases or busy users.

```markdown
## ✨ New Features

- **Dark Mode**: Toggle light/dark themes in settings
- **Export to PDF**: Export reports directly to PDF format
- **Two-Factor Auth**: Enhanced security with 2FA support
```

### Marketing
Engaging, benefit-focused. Good for product launches or user announcements.

```markdown
## ✨ New Features

### 🌙 Beautiful Dark Mode
Your eyes will thank you! We've crafted a stunning dark mode that makes working at night a pleasure. Simply toggle it on in settings and enjoy a whole new look that's easy on the eyes.
```

## Audience Options

### Users (Default)
- Non-technical language
- Focus on features and benefits
- Omits internal/technical changes
- Explains "why" not just "what"

```markdown
## 🐛 Bug Fixes

- **Faster Loading**: Pages now load 50% faster on slow connections
- **Reliable Sync**: Fixed issues where changes wouldn't save properly
```

### Developers
- Includes technical details
- API changes documented
- Breaking changes with code examples
- Internal improvements listed

```markdown
## 🐛 Bug Fixes

- **Performance**: Optimized database queries (reduced N+1 queries in user fetch)
- **API**: Fixed race condition in `/api/auth/refresh` endpoint
- **Internal**: Refactored event emitter to use pub/sub pattern
```

### All
- Balances both audiences
- Technical context provided in accessible language
- Sections for both user-facing and developer changes

## Options

| Argument/Option | Description | Default |
|-----------------|-------------|---------|
| `<repo-path>` | Path to git repository (required) | - |
| `<from-version>` | Starting version/commit (required) | - |
| `<to-version>` | Ending version/commit (required) | - |
| `--style <type>` | Note style | `detailed` |
| | - `detailed`: Comprehensive with context | |
| | - `concise`: Brief, scannable | |
| | - `marketing`: Benefit-focused, engaging | |
| `--audience <who>` | Target audience | `users` |
| | - `users`: User-facing, non-technical | |
| | - `developers`: Technical details | |
| | - `all`: Both audiences | |
| `--no-breaking` | Exclude breaking changes section | Include by default |
| `--output <file>` | Save to file | Stdout only |
| `--help, -h` | Show help message | - |

## Output Categories

Release notes are organized into these sections (only populated sections are included):

### 🚨 Breaking Changes
Changes requiring user/developer action. Includes upgrade instructions.

### ✨ New Features
New capabilities and functionality added.

### 🎨 Improvements
Enhancements to existing features and user experience.

### 🐛 Bug Fixes
Issues resolved and problems fixed.

### 📚 Documentation
Documentation updates and improvements.

### 🔧 Internal
Internal changes (only shown to `developers` audience).

### ⚠️ Deprecations
Features marked for future removal with migration guidance.

## Real-World Examples

### Example 1: Major Version Release

```bash
cd ~/work/myapp
bun scripts/release-notes.ts . v1.0.0 v2.0.0 \
  --style detailed \
  --audience all \
  --output RELEASE_NOTES_v2.md
```

Output:
```markdown
# Release v2.0.0

This major release brings significant improvements to performance, security, and user experience. We've rebuilt the authentication system, added dark mode, and made the app 3x faster.

## 🚨 Breaking Changes

### Authentication API Changes
The `/api/auth/login` endpoint now requires email verification. Update your client code to handle the new two-step flow.

**Before:**
\`\`\`javascript
await fetch('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});
\`\`\`

**After:**
\`\`\`javascript
const { verificationId } = await fetch('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password })
});
await fetch('/api/auth/verify', {
  method: 'POST',
  body: JSON.stringify({ verificationId, code })
});
\`\`\`

## ✨ New Features

### Dark Mode Support
Toggle between light and dark themes right from the settings menu. The app remembers your preference and applies it across all pages.

### Advanced Search
Find anything instantly with our new search engine. Search by content, tags, dates, or even AI-powered semantic search.

## 🎨 Improvements

- **3x Faster Load Times**: Optimized asset loading and caching
- **Smoother Animations**: Butter-smooth transitions and interactions
- **Better Mobile Experience**: Redesigned mobile interface

## 🐛 Bug Fixes

- Fixed crash when uploading large files
- Resolved sync issues on slow connections
- Fixed date formatting in different timezones

---
*Released: 2024-01-15*
```

### Example 2: Minor Release (Concise)

```bash
bun scripts/release-notes.ts ~/work/api v2.1.0 v2.2.0 \
  --style concise \
  --audience users
```

Output:
```markdown
# Release v2.2.0

Quick update with bug fixes and small improvements.

## ✨ New Features

- **CSV Export**: Export data to CSV format
- **Keyboard Shortcuts**: Navigate faster with new shortcuts

## 🐛 Bug Fixes

- Fixed login redirect on Safari
- Resolved email notification delays
- Fixed pagination on mobile

---
*Released: 2024-01-20*
```

### Example 3: Marketing Announcement

```bash
bun scripts/release-notes.ts . v2.0.0 HEAD \
  --style marketing \
  --audience users \
  --output announcement.md
```

Output:
```markdown
# Release v3.0.0 🎉

We're thrilled to announce our biggest update yet! This release transforms how you work with our app, making it faster, more powerful, and more beautiful than ever.

## ✨ What's New

### 🤖 AI-Powered Assistant
Meet your new AI assistant! Get instant help, smart suggestions, and automated tasks - all powered by advanced AI. It's like having an expert by your side.

### 🎨 Brand New Design
We've completely redesigned the app from the ground up. Every pixel has been crafted for clarity, beauty, and ease of use. You're going to love it.

### ⚡ Lightning Fast Performance
Everything is faster. Pages load instantly, searches are immediate, and animations are buttery smooth. We've obsessed over every millisecond.

## 🎯 Why You'll Love This

- **Save Time**: AI assistant automates repetitive tasks
- **Work Anywhere**: New mobile app works offline
- **Stay Organized**: Smart folders keep everything tidy
- **Collaborate Better**: Real-time sync with your team

---
*Released: 2024-02-01*
```

## Best Practices

### 1. Choose the Right Style

```bash
# Major releases - detailed
release-notes . v1.0.0 v2.0.0 --style detailed

# Minor updates - concise
release-notes . v2.1.0 v2.2.0 --style concise

# Public announcements - marketing
release-notes . v2.0.0 HEAD --style marketing --audience users
```

### 2. Match Audience to Distribution

```bash
# Blog posts, social media - users
release-notes . v1.0.0 v2.0.0 --audience users --style marketing

# GitHub releases - developers
release-notes . v1.0.0 v2.0.0 --audience developers --style detailed

# Email to all customers - all
release-notes . v1.0.0 v2.0.0 --audience all --style detailed
```

### 3. Save for Reuse

```bash
# Generate multiple versions
release-notes . v1.0.0 v2.0.0 --style marketing --output marketing.md
release-notes . v1.0.0 v2.0.0 --style detailed --audience developers --output technical.md
release-notes . v1.0.0 v2.0.0 --style concise --output tweet.md
```

### 4. Combine with Other Tools

```bash
# Full release workflow
cd ~/work/myapp

# Generate release notes
release-notes . v1.0.0 v2.0.0 --style marketing --output notes.md

# Create GitHub release
gh release create v2.0.0 -F notes.md

# Generate changelog for developers
changelog . v1.0.0 v2.0.0 --output CHANGELOG.md
```

## Integration Examples

### GitHub Actions Workflow

```yaml
# .github/workflows/release.yml
name: Create Release
on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      - uses: oven-sh/setup-bun@v1

      - name: Generate Release Notes
        run: |
          # Get previous tag
          PREV_TAG=$(git describe --tags --abbrev=0 HEAD^)
          CURR_TAG=${GITHUB_REF#refs/tags/}

          # Generate notes
          bun scripts/release-notes.ts . $PREV_TAG $CURR_TAG \
            --style marketing \
            --audience users \
            --output release-notes.md
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}

      - name: Create GitHub Release
        run: gh release create ${{ github.ref_name }} -F release-notes.md
        env:
          GH_TOKEN: ${{ github.token }}
```

### Automated Weekly Releases

```bash
#!/bin/bash
# weekly-release.sh

LAST_WEEK=$(date -d '7 days ago' +%Y-%m-%d)
CURRENT_TAG="v$(date +%Y.%U)"  # Year.Week format

# Generate release notes
bun scripts/release-notes.ts . "@{$LAST_WEEK}" HEAD \
  --style concise \
  --audience all \
  --output "releases/weekly-${CURRENT_TAG}.md"

# Create tag and release
git tag -a "$CURRENT_TAG" -m "Weekly release $CURRENT_TAG"
git push origin "$CURRENT_TAG"
gh release create "$CURRENT_TAG" -F "releases/weekly-${CURRENT_TAG}.md"
```

### Multi-Channel Distribution

```typescript
import { generateReleaseNotes } from './scripts/release-notes';

async function distributeRelease(from: string, to: string) {
  // Marketing version for blog
  const marketing = await generateReleaseNotes({
    repoPath: '.',
    fromVersion: from,
    toVersion: to,
    style: 'marketing',
    audience: 'users',
    outputFile: 'blog-post.md'
  });

  // Technical version for developers
  const technical = await generateReleaseNotes({
    repoPath: '.',
    fromVersion: from,
    toVersion: to,
    style: 'detailed',
    audience: 'developers',
    outputFile: 'technical-notes.md'
  });

  // Concise version for social media
  const concise = await generateReleaseNotes({
    repoPath: '.',
    fromVersion: from,
    toVersion: to,
    style: 'concise',
    audience: 'users',
    outputFile: 'social-media.md'
  });

  // Distribute to different channels
  await postToBlog('blog-post.md');
  await postToGitHub('technical-notes.md');
  await postToTwitter('social-media.md');
}
```

## Troubleshooting

**No changes found**
- Verify version tags exist: `git tag -l`
- Check commit range: `git log v1.0.0..v2.0.0`
- Ensure versions are in correct order (older first)

**Notes too technical for users**
- Use `--audience users` flag
- Consider `--style marketing` for more user-friendly language
- Edit output to simplify further if needed

**Missing important changes**
- AI may skip minor commits - review and edit output
- Ensure commits have clear messages
- Consider using `--style detailed` for comprehensive coverage

**Notes too long**
- Use `--style concise` for brevity
- Target specific audience to reduce content
- Use `--no-breaking` if no breaking changes

**ANTHROPIC_API_KEY not set**
- Set your API key: `export ANTHROPIC_API_KEY="your-key"`
- Add to shell config to make permanent

## Advanced Usage

### Custom Templates

Create a wrapper script with your preferred defaults:

```bash
#!/bin/bash
# release-user-notes.sh

bun scripts/release-notes.ts "$@" \
  --style marketing \
  --audience users \
  --output "RELEASE_${2}.md"
```

### Version Comparison

```bash
# Compare multiple releases
for version in v1.0.0 v2.0.0 v3.0.0; do
  prev_version=$(git describe --tags --abbrev=0 $version^ 2>/dev/null || echo "HEAD~100")
  release-notes . $prev_version $version --output "notes-$version.md"
done
```

### Localization Workflow

```typescript
// Generate in English, then translate
const english = await generateReleaseNotes({
  repoPath: '.',
  fromVersion: 'v1.0.0',
  toVersion: 'v2.0.0',
  style: 'marketing',
  outputFile: 'release-en.md'
});

// Use AI to translate
// (implement translation logic)
await translateReleaseNotes('release-en.md', 'release-es.md', 'Spanish');
await translateReleaseNotes('release-en.md', 'release-fr.md', 'French');
```

## Tips

1. **Generate Early**: Create draft release notes during development
2. **Edit and Refine**: AI provides a great starting point - refine for your brand voice
3. **Multiple Versions**: Generate different styles for different channels
4. **Include Visuals**: Add screenshots, GIFs to complement text
5. **Test Links**: Ensure all links and references work before publishing
6. **Version Consistently**: Use semantic versioning (v1.2.3) for clarity
7. **Schedule Releases**: Publish at optimal times for your audience

## Cost Reference

- **Small release (10-20 commits)**: ~$0.02-0.05
- **Medium release (20-50 commits)**: ~$0.05-0.10
- **Large release (50+ commits)**: ~$0.10-0.20
- Typical token usage: 2000-8000 input, 300-1000 output

Costs scale with:
- Number of commits in range
- Complexity of changes
- Style (marketing > detailed > concise)
- Number of files changed

## Related Tools

- [Changelog Generator](CHANGELOG_GENERATOR_README.md) - Technical changelog for developers
- [Commit Message Generator](COMMIT_MESSAGE_README.md) - Generate commit messages
- [AI Code Review](CODE_REVIEW_README.md) - Review code changes
- [Quick Reference](QUICK_REFERENCE.md) - Command cheat sheet

## License

MIT