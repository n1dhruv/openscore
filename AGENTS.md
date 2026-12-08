<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## MergeLeague

- Read [docs/mvp.md](docs/mvp.md) before planning or implementing a feature. Start with the existing Next.js App Router and TypeScript app in `src/app/`.
- Keep route handlers focused on request validation, authentication, and responses. Put GitHub verification and scoring in separate modules as those features land.
- Keep credentials server-side and out of Git. Add dependencies and environment variables with the feature that needs them and document their setup.

## Feature workflow

1. Check the working tree and branch before editing. Preserve any existing user changes.
2. Start each feature on its own `feat/<short-name>` branch from `main`. If the feature depends on unmerged work, identify that dependency before choosing the base.
3. Commit related changes together as reviewable units. Use multiple commits when a feature has distinct steps such as a verified scoring rule and its application wiring.
4. Run the relevant checks listed in [README.md](README.md). For scoring and verification changes, cover the affected edge cases, including duplicate submissions, incomplete evidence, or ranking ties as applicable.
5. Report the branch, commits, and verification in the handoff. Push or open a PR when requested.
