---
description: Use Bun instead of Node.js, npm, pnpm, or vite.
globs: "*.ts, *.tsx, *.html, *.css, *.js, *.jsx, package.json"
alwaysApply: false
---

Default to using Bun instead of Node.js.

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun build <file.html|file.ts|file.css>` instead of `webpack` or `esbuild`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Bun automatically loads .env, so don't use dotenv.

## APIs

- `Bun.serve()` supports WebSockets, HTTPS, and routes. Don't use `express`.
- `bun:sqlite` for SQLite. Don't use `better-sqlite3`.
- `Bun.redis` for Redis. Don't use `ioredis`.
- `Bun.sql` for Postgres. Don't use `pg` or `postgres.js`.
- `WebSocket` is built-in. Don't use `ws`.
- Prefer `Bun.file` over `node:fs`'s readFile/writeFile
- Bun.$`ls` instead of execa.

## Testing

Use `bun test` to run tests.

```ts#index.test.ts
import { test, expect } from "bun:test";

test("hello world", () => {
  expect(1).toBe(1);
});
```

## Frontend

Use HTML imports with `Bun.serve()`. Don't use `vite`. HTML imports fully support React, CSS, Tailwind.

Server:

```ts#index.ts
import index from "./index.html"

Bun.serve({
  routes: {
    "/": index,
    "/api/users/:id": {
      GET: (req) => {
        return new Response(JSON.stringify({ id: req.params.id }));
      },
    },
  },
  // optional websocket support
  websocket: {
    open: (ws) => {
      ws.send("Hello, world!");
    },
    message: (ws, message) => {
      ws.send(message);
    },
    close: (ws) => {
      // handle close
    }
  },
  development: {
    hmr: true,
    console: true,
  }
})
```

HTML files can import .tsx, .jsx or .js files directly and Bun's bundler will transpile & bundle automatically. `<link>` tags can point to stylesheets and Bun's CSS bundler will bundle.

```html#index.html
<html>
  <body>
    <h1>Hello, world!</h1>
    <script type="module" src="./frontend.tsx"></script>
  </body>
</html>
```

With the following `frontend.tsx`:

```tsx#frontend.tsx
import React from "react";

// import .css files directly and it works
import './index.css';

import { createRoot } from "react-dom/client";

const root = createRoot(document.body);

export default function Frontend() {
  return <h1>Hello, world!</h1>;
}

root.render(<Frontend />);
```

Then, run index.ts

```sh
bun --hot ./index.ts
```

For more information, read the Bun API docs in `node_modules/bun-types/docs/**.md`.

# important-instruction-reminders
Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
ALWAYS prefer editing an existing file to creating a new one.
NEVER proactively create documentation files (*.md) or README files. Only create documentation files if explicitly requested by the User.

## Project Structure

This project contains AI-powered git automation scripts using Claude Agent SDK.

### Directory Organization

```
claude-agent-sdk/
├── scripts/              # Executable scripts only
│   ├── generate-changelog.ts
│   ├── generate-commit-message.ts
│   └── setup-global-access.sh
├── docs/                 # All documentation
│   ├── CHANGELOG_GENERATOR_README.md
│   ├── COMMIT_MESSAGE_README.md
│   ├── GLOBAL_SETUP.md
│   └── QUICK_REFERENCE.md
├── README.md            # Main project README
└── CLAUDE.md           # This file
```

### When Adding New Scripts

When creating a new script in the `scripts/` folder, you MUST update the following files:

1. **Create the script**: `scripts/new-script-name.ts`
   - Add shebang: `#!/usr/bin/env bun`
   - Make it executable: `chmod +x scripts/new-script-name.ts`
   - Include CLI interface with `--help` flag
   - Export main function for programmatic usage
   - Use Claude Agent SDK with proper options
   - Follow existing script patterns (see generate-commit-message.ts)

2. **Create documentation**: `docs/NEW_SCRIPT_README.md`
   - Explain what the script does
   - Provide usage examples (CLI and programmatic)
   - Document all options and flags
   - Include troubleshooting section
   - Add real-world examples

3. **Update README.md**:
   - Add script to "Available Scripts" section
   - Include brief description and example
   - Link to detailed documentation in `docs/`

4. **Update setup-global-access.sh**:
   - Add new alias for the script
   - Add to the help text
   - Add to completion message

5. **Update docs/QUICK_REFERENCE.md**:
   - Add command to quick reference
   - Include common usage patterns
   - Add to examples section

6. **Update docs/GLOBAL_SETUP.md** (if applicable):
   - Add to global commands list
   - Include setup instructions for new alias

### Script Requirements

All scripts in `scripts/` folder must:

- Use Bun runtime (`#!/usr/bin/env bun`)
- Accept repository path as first argument
- Support `--help` and `-h` flags
- Use Claude Agent SDK's `query()` function
- Set `permissionMode: 'bypassPermissions'` for git operations
- Include cost tracking (token usage and USD cost)
- Export main function for programmatic usage
- Handle errors gracefully with clear messages
- Validate repository path and git directory existence
- Use TypeScript with proper types

### Documentation Requirements

All documentation in `docs/` folder must:

- Use clear, concise language
- Include "Quick Start" section at the top
- Provide both CLI and programmatic examples
- Document all options and flags in a table
- Include troubleshooting section
- Add real-world usage examples
- Reference related documentation files

### Testing New Scripts

Before committing new scripts:

1. Test CLI interface: `bun scripts/new-script.ts --help`
2. Test with actual repository: `bun scripts/new-script.ts . [args]`
3. Test with remote repository: `bun scripts/new-script.ts /path/to/other/repo [args]`
4. Verify TypeScript types: No errors in `mcp__ide__getDiagnostics`
5. Test global alias after running setup script
6. Verify documentation accuracy

### Example Script Template

```typescript
#!/usr/bin/env bun
/**
 * Brief description of what this script does
 */

import { query } from '@anthropic-ai/claude-agent-sdk';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

interface ScriptOptions {
  repoPath: string;
  // other options
}

async function mainFunction(options: ScriptOptions): Promise<string> {
  const { repoPath } = options;

  const prompt = `Your AI prompt here`;

  let result = '';

  const queryResult = query({
    prompt,
    options: {
      cwd: repoPath,
      permissionMode: 'bypassPermissions',
      allowedTools: ['Bash', 'Read', 'Grep'],
      systemPrompt: {
        type: 'preset',
        preset: 'claude_code',
        append: 'Your custom system prompt'
      }
    }
  });

  for await (const message of queryResult) {
    // Handle messages
  }

  return result;
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: bun new-script.ts <repo-path> [options]

Arguments:
  <repo-path>      Path to git repository

Options:
  --help, -h       Show this help message

Examples:
  bun scripts/new-script.ts .
  bun scripts/new-script.ts /path/to/repo
`);
    process.exit(args.includes('--help') || args.includes('-h') ? 0 : 1);
  }

  const repoPath = args[0]!;

  // Validate repository
  if (!existsSync(repoPath)) {
    console.error(`❌ Error: Path '${repoPath}' does not exist`);
    process.exit(1);
  }

  const gitDir = join(repoPath, '.git');
  if (!existsSync(gitDir)) {
    console.error(`❌ Error: '${repoPath}' is not a git repository`);
    process.exit(1);
  }

  try {
    const result = await mainFunction({ repoPath });
    console.log(result);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

if (import.meta.main) {
  main();
}

export { mainFunction, type ScriptOptions };
```
