# footprint

A repo template for starting new apps that are built mostly by coding agents. It sets one way to do each job, and gives agents the tools to prove their work.

> **Status: milestone 1 is built.** The first page, the checks and the database connection exist. Sign-in, UI SDK, email, PostHog, Turnstile and the skills are still planned and can change. Versions were checked on 30 December 2026.

## Start working

You need Node 24, pnpm and a Postgres database, either local or a Neon development branch.

```sh
cp .env.example .env.local   # then set DATABASE_URL
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

| Command            | What it does                                                        |
| ------------------ | ------------------------------------------------------------------- |
| `pnpm verify`      | Runs every check. GitHub Actions runs the same command on every PR. |
| `pnpm format`      | Fixes formatting                                                    |
| `pnpm db:generate` | Creates a migration after `db/schema.ts` changes                    |
| `pnpm db:migrate`  | Applies migrations                                                  |
| `pnpm db:seed`     | Replaces the sample data. It refuses to run on production.          |

## Set up hosting

Previews and agents never get a copy of production's data. Each PR's database is copied from an empty `sample` branch, then filled by `pnpm db:seed`.

1. **Vercel:** import this repo as a project. Vercel runs the `vercel-build` script, which applies migrations before it builds. On previews it also replaces the sample data, so every push starts from the same data.
2. **Neon:** create a project. Before anything is deployed, create a branch called `sample` from the empty `production` branch, and set `sample` as the project's default branch. Neon always copies previews from the default branch.
3. **Connect them:** use [Neon's Vercel integration](https://neon.com/docs/guides/vercel-managed-integration). Select Production and Preview, and turn on a database branch for Preview. Leave Development off. In the integration's settings, check that the **Production branch** is `production`, not `sample`.
4. **Production guard:** in Vercel, set `PRODUCTION_DATABASE_HOST` for Preview to the production database's host name. Previews stop with a clear message if this is missing, or if they are given the production database.
5. **Clean-up:** in GitHub, add the Actions variable `NEON_PROJECT_ID` and the secret `NEON_API_KEY`. Closing a PR then deletes its `preview/<git branch>` database.
6. **Merge blocking:** in GitHub, add a ruleset for `main` that requires a pull request and the `verify` status check. Private repos need a paid GitHub plan for this.

Production labels its own database each time it deploys. If a preview is ever given a copy of production, it finds that label and the build stops.

To host it elsewhere, set `APP_ENV` to `production` or `preview`, and run `pnpm db:migrate` before `pnpm build`.

## Stack

| Job                                 | Choice                                                                                             |
| ----------------------------------- | -------------------------------------------------------------------------------------------------- |
| Framework                           | Next.js 16.5.3 with Cache Components on, and TypeScript 7                                          |
| Hosting                             | Vercel, with the code kept portable. Rondo is the exception and stays on free hosting.             |
| Database                            | Neon with Drizzle 0.45                                                                             |
| Sign-in                             | Neon's managed Better Auth with email OTP                                                          |
| Changing data                       | Server Actions through one shared `next-safe-action` wrapper, with Zod                             |
| UI                                  | UI SDK and Tailwind 4. UI SDK is in beta, so pin the version and keep it in one components folder. |
| Email                               | Resend with React Email                                                                            |
| Analytics, errors and feature flags | PostHog                                                                                            |
| Bot protection                      | Cloudflare Turnstile, plus rate limits stored in Postgres                                          |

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
