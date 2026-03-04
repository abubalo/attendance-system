# Smart Attendance System — Project Summary

## What This Is

A smart attendance marking system built for the University of Kigali as a final year project. Students check in and out of lecture sessions using a fingerprint scanner. If the scanner is unavailable or fails, a lecturer can mark attendance manually via the dashboard.

The system is designed to be demonstrated and prototyped before the university academic board approves API access, so it runs entirely on mock data today but is architected to plug into real university APIs without structural changes.

## Goals

1. **MVP first** — get something working and demonstrable quickly
2. **Agnostic by design** — core logic doesn't care whether data comes from a mock or a live API
3. **Extensible** — when the university API is approved, swapping providers is a config change, not a rewrite
4. **Budget-conscious** — Cloudflare Workers, D1, R2. No over-engineering.

## Monorepo Structure

This is a Turborepo monorepo using `bun` as the package manager.

```
apps/
  web/        # Lecturer & admin UI — React Router v7
  api/        # REST API — Hono on Cloudflare Workers
  scanner/    # Fingerprint bridge — Node.js HTTP service, runs on the machine with the USB scanner

packages/
  types/      # Shared TypeScript interfaces and types — the contract everything depends on
  db/         # D1 schema, migrations, typed query helpers
  sdk/        # Fingerprint scanner abstraction — mock adapter included, real SDK wired here
  ui/         # Shared UI components (from Turborepo starter)
  eslint-config/
  typescript-config/
```

## Key Architectural Decisions

### Provider Pattern (Student & Module Data)
Student and module data can come from two sources — a mock (JSON/hardcoded) or the real university API. Both implement the same TypeScript interfaces defined in `packages/types/src/providers.ts`. The active provider is selected via an environment variable in `apps/api`. No route or business logic knows which is active.

### Scanner Bridge (`apps/scanner`)
The fingerprint hardware (USB scanner) requires a native SDK that can't run in a Cloudflare Worker. `apps/scanner` is a small Node.js HTTP server that wraps the SDK and exposes three endpoints: `/capture`, `/enroll`, `/verify`. The web app talks to it via `scanner-client.ts`. In dev or demo mode, a mock adapter is used and no hardware is required.

### Biometric Matching — Client-Side
Fingerprint matching happens inside `apps/scanner`, not on the server. The server never receives raw biometric templates — only a student ID and a confidence score. This is intentional for privacy and is a stronger story for the ethics review with the academic board.

### Manual Fallback
Every attendance record has a `method` field: `fingerprint` or `manual`. The UI always provides a manual entry path. Reports show the breakdown.

## Current State (MVP)

- All student and module data is mocked
- Fingerprint scanner uses a mock adapter (no hardware required)
- Full flow works end to end: start session → mark attendance (fingerprint or manual) → view report

## Future State (Post-Approval)

- Swap `MockStudentProvider` → `UniversityApiStudentProvider` via env var
- Wire real fingerprint SDK into `packages/sdk/src/adapters/`
- No changes to routes, UI, or database schema required

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | React Router v7 (formerly Remix) |
| Backend API | Hono on Cloudflare Workers |
| Scanner Service | Node.js (Hono or Express) |
| Database | Cloudflare D1 (SQLite) |
| File Storage | Cloudflare R2 |
| Monorepo | Turborepo + bun |
| Language | TypeScript throughout |

## Data Model (High Level)

- `students` — id, name, student_number, department
- `modules` — id, code, name, lecturer_id
- `module_enrollments` — student_id, module_id
- `biometric_templates` — student_id, template_blob, created_at
- `attendance_sessions` — id, module_id, date, started_by
- `attendance_records` — session_id, student_id, method, checked_in_at, checked_out_at
