<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project conventions

- Name work branches `zan/<name>` with exactly one `zan/` prefix. Verify the final local and remote branch names before pushing or opening a PR.
- Keep the interface in Slovenian and preserve existing URLs and legacy hash links.
- Generate static HTML for GitHub Pages. Keep secrets out of client code. Use server components by default and client components for interactions.
- See README.md for content updates. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run verify` for a full check.
