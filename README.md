# footprint

A repo template for starting new apps that are built mostly by coding agents. It sets one way to do each job, and gives agents the tools to prove their work.

> **Status: planned, not built yet.** Versions were checked on 30 December 2026. UI SDK, Oxlint, Oxfmt and the official `tsc` are decided. Everything else is the current plan and can still change.

## Stack

| Job | Choice |
| --- | --- |
| Framework | Next.js 16.5.3 with Cache Components on, and TypeScript 7 |
| Hosting | Vercel, with the code kept portable. Rondo is the exception and stays on free hosting. |
| Database | Neon with Drizzle 0.45 |
| Sign-in | Neon's managed Better Auth with email OTP |
| Changing data | Server Actions through one shared `next-safe-action` wrapper, with Zod |
| UI | UI SDK and Tailwind 4. UI SDK is in beta, so pin the version and keep it in one components folder. |
| Email | Resend with React Email |
| Analytics, errors and feature flags | PostHog |
| Bot protection | Cloudflare Turnstile, plus rate limits stored in Postgres |

PostHog, Turnstile and Resend should switch off cleanly when their keys are missing, so people running their own copy don't need extra accounts.

## Checks

- **Linting and formatting:** Oxlint with `oxlint-tsgolint`, and Oxfmt
- **Types:** `tsc`, which `next build` also runs
- **Tests:** Vitest, plus Playwright for the flows that must never break
- **One command:** `pnpm verify` runs everything except Playwright, for people, agents and GitHub Actions. Playwright runs separately in CI.

### Order of checks

1. `next-dev-loop` after each edit
2. `pnpm verify` and the app's own verification skill before a PR
3. A fresh agent reviews the change on the preview

## Skills

### From day one

- `next-dev-loop`: checks each edit in the running app
- `agent-browser`: general browser work, Vercel previews and bug hunts
- `ui-sdk`: points agents to UI SDK's own docs, since they won't know a beta library well
- `create-verification-skill` (pstack): run it once an app has a real workflow, to generate that app's own verification skill

```sh
npm i -g agent-browser && agent-browser install
npx skills add vercel/next.js --skill next-dev-loop
npx skills add vercel-labs/agent-browser
npx skills add vercel-labs/ui --skill ui-sdk
```

The pstack skill lives in Cursor's plugins repo and needs adapting for Claude Code.

### When needed

- `maintain-verification-skill` (pstack): keeps the generated skill up to date as the app changes
- `next-performance`: finds out why something is slow
- `next-bundle-optimizer`: cuts the JavaScript sent to the browser
- `next-cache-components-optimizer`: makes pages show useful content sooner

`next-cache-components-adoption` isn't needed, because the template starts with Cache Components on.

## Agent setup

- A short `AGENTS.md` and a one-page spec for each feature
- Lint rules that block repeat mistakes
- Hooks and deny rules protecting secrets and the production database
- A separate worktree, port and Neon branch for each agent

## Test first

1. **Agent sign-in:** can a test user use a password on non-production Neon branches, so OTP doesn't block agents?
2. **OTP abuse:** can someone call the sign-in endpoint directly and skip Turnstile?
3. **UI SDK:** can it handle a real form, dialog and select without much extra work?

## Later

- **tsrs:** when linting or type checks feel slow
- **Payments, background jobs and AI features:** when an app needs them
- **Automatic merging:** once the checks have proved themselves

## Sources

- Next.js 16.5
- Official Next.js skills
- Neon managed Better Auth roadmap
- Oxlint
- tsrs 7.1
- UI SDK
- Lauren Tan: All Code Is Slop (Except Mine)
