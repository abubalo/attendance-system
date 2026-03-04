#!/bin/bash

# Run this from the root of your existing Turborepo project
set -e

echo "🔧 Modifying existing Turborepo scaffold..."

# ── Remove what we don't need ─────────────────────────────────────────────
echo "🗑  Removing apps/docs..."
rm -rf apps/docs

echo "🗑  Removing apps/web (Next.js — replacing with React Router v7)..."
rm -rf apps/web

# ── apps/web (React Router v7) ────────────────────────────────────────────
echo "📁 Creating apps/web (React Router v7)..."
mkdir -p apps/web/app/routes/admin
mkdir -p apps/web/app/lib
mkdir -p apps/web/public

touch apps/web/package.json
touch apps/web/tsconfig.json
touch apps/web/vite.config.ts
touch apps/web/react-router.config.ts

touch apps/web/app/root.tsx
touch apps/web/app/routes.ts
touch apps/web/app/routes/_index.tsx
touch apps/web/app/routes/sessions.\$sessionId.tsx
touch apps/web/app/routes/sessions.new.tsx
touch apps/web/app/routes/modules._index.tsx
touch apps/web/app/routes/students.\$studentId.tsx
touch apps/web/app/routes/admin/enroll.tsx
touch apps/web/app/routes/admin/reports.tsx
touch apps/web/app/lib/api-client.ts
touch apps/web/app/lib/scanner-client.ts

# ── apps/api ──────────────────────────────────────────────────────────────
echo "📁 Creating apps/api (Hono + Cloudflare Workers)..."
mkdir -p apps/api/src/providers/mock
mkdir -p apps/api/src/providers/university-api
mkdir -p apps/api/src/routes

touch apps/api/package.json
touch apps/api/tsconfig.json
touch apps/api/wrangler.toml
touch apps/api/.dev.vars

touch apps/api/src/index.ts
touch apps/api/src/env.ts
touch apps/api/src/providers/index.ts
touch apps/api/src/providers/mock/students.ts
touch apps/api/src/providers/mock/modules.ts
touch apps/api/src/providers/university-api/students.ts
touch apps/api/src/providers/university-api/modules.ts
touch apps/api/src/routes/sessions.ts
touch apps/api/src/routes/attendance.ts
touch apps/api/src/routes/students.ts
touch apps/api/src/routes/modules.ts
touch apps/api/src/routes/biometric.ts

# ── apps/scanner ──────────────────────────────────────────────────────────
echo "📁 Creating apps/scanner (Node.js fingerprint bridge)..."
mkdir -p apps/scanner/src/routes

touch apps/scanner/package.json
touch apps/scanner/tsconfig.json
touch apps/scanner/.env.example
touch apps/scanner/src/index.ts
touch apps/scanner/src/scanner.ts
touch apps/scanner/src/routes/capture.ts
touch apps/scanner/src/routes/enroll.ts
touch apps/scanner/src/routes/verify.ts

# ── packages/types ────────────────────────────────────────────────────────
echo "📁 Creating packages/types..."
mkdir -p packages/types/src

touch packages/types/package.json
touch packages/types/tsconfig.json
touch packages/types/src/index.ts
touch packages/types/src/student.ts
touch packages/types/src/module.ts
touch packages/types/src/attendance.ts
touch packages/types/src/biometric.ts
touch packages/types/src/providers.ts

# ── packages/db ───────────────────────────────────────────────────────────
echo "📁 Creating packages/db..."
mkdir -p packages/db/src/migrations
mkdir -p packages/db/src/queries

touch packages/db/package.json
touch packages/db/tsconfig.json
touch packages/db/src/index.ts
touch packages/db/src/schema.sql
touch packages/db/src/migrations/0001_initial.sql
touch packages/db/src/queries/attendance.ts
touch packages/db/src/queries/students.ts
touch packages/db/src/queries/sessions.ts

# ── packages/sdk ──────────────────────────────────────────────────────────
echo "📁 Creating packages/sdk..."
mkdir -p packages/sdk/src/adapters

touch packages/sdk/package.json
touch packages/sdk/tsconfig.json
touch packages/sdk/src/index.ts
touch packages/sdk/src/types.ts
touch packages/sdk/src/adapters/mock.ts
touch packages/sdk/src/adapters/README.md

# ── docs ──────────────────────────────────────────────────────────────────
echo "📁 Creating docs..."
mkdir -p docs
touch docs/architecture.md
touch docs/provider-swap.md
touch docs/scanner-setup.md

echo ""
echo "✅ Done! Here's what changed:"
echo "   removed  → apps/docs"
echo "   removed  → apps/web (Next.js)"
echo "   added    → apps/web (React Router v7)"
echo "   added    → apps/api"
echo "   added    → apps/scanner"
echo "   added    → packages/types"
echo "   added    → packages/db"
echo "   added    → packages/sdk"
echo "   kept     → packages/ui"
echo "   kept     → packages/eslint-config"
echo "   kept     → packages/typescript-config"
echo ""
echo "Next: update turbo.json and the root package.json to include the new apps/packages."
echo ""