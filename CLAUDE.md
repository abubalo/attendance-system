# Claude Code Instructions

Read SUMMARY.md for full project context before starting any task.

## Tooling
- Package manager: `bun` only. Never use npm or yarn.
- Language: TypeScript everywhere, `strict: true`, no `any`.
- Cloudflare Workers runtime for `apps/api` — no Node.js APIs (`fs`, `path`, etc.)
- Node.js runtime for `apps/scanner` — native SDK access required.

## Architecture Rules

### Imports
- Routes import from `@sas/db/queries` and `@sas/types` only — never raw Drizzle.
- No Drizzle (`eq`, `and`, `inArray`, etc.) in route files. Ever.
- Depend on interfaces, not implementations: import `StudentProvider`, not `MockStudentProvider`.

### Layers (in order)
```
routes → @sas/db/queries → drizzle → D1
routes → c.get("providers") → mock or university-api
web routes → lib/api-client → apps/api
web routes → lib/scanner-client → apps/scanner
```

### One rule per concern
- Provider selection: `apps/api/src/providers/index.ts` only.
- Scanner init: `apps/scanner/src/scanner.ts` only.
- R2 access from Node.js: `apps/scanner/src/r2.ts` only.
- Env config: `env.ts` in each app — never `process.env` or `c.env` inline.

### Fingerprint flow (do not reorder)
```
capture() → biometricApi.candidates() → verify() → attendanceApi.checkInFingerprint()
```
Raw templates never leave `apps/scanner`. API only receives studentId + confidenceScore.

## Response shapes
```ts
// Success
return c.json({ data: T })
// Error
return c.json({ error: string }, status)
```

## DB conventions
- All queries in `packages/db/src/queries/` — named functions, typed with `Db`.
- Parameterised queries only — no string interpolation in SQL.
- Migrations in `packages/db/src/migrations/` with sequential prefixes: `0001_`, `0002_`.
- Never drop columns — add nullable, migrate data.
- IDs: `crypto.randomUUID()` in application code, never auto-increment.

## Mock data
- `apps/api/src/providers/mock/data.ts` is the single source of truth.
- Mock providers must always return realistic, complete data — never empty arrays or nulls.

## Web conventions
- Fetch in `loader`, mutate in `action` — never fetch inside components.
- All API calls via `lib/api-client.ts` or `lib/scanner-client.ts` — no raw fetch in routes.
- shadcn/ui for all components.

## Ask before doing
- Adding a new monorepo package.
- Changing `packages/types/src/providers.ts` — breaking change.
- Changing DB schema — requires migration.
- Adding a new env variable.

## Never do
- Drizzle imports in route files.
- `any` type — use `unknown` and narrow it.
- Raw `fetch` in route files.
- `console.log` in production paths — `console.error` for errors only.
- Tests unless explicitly asked.
- localStorage or sessionStorage.