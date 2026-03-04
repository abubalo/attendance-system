#!/bin/bash

# Run this from packages/ui
# Installs all shadcn components needed for the attendance system

set -e

cd packages/ui

echo "📦 Installing shadcn components for attendance system..."

# ── Layout & Structure ────────────────────────────────────────────────────────
bunx shadcn@latest add card          # Session cards, student cards, stat cards
bunx shadcn@latest add separator     # Section dividers
bunx shadcn@latest add scroll-area   # Scrollable attendance list in live session

# ── Navigation ────────────────────────────────────────────────────────────────
bunx shadcn@latest add breadcrumb    # Page hierarchy navigation
bunx shadcn@latest add tabs          # Session view: Fingerprint / Manual tabs

# ── Forms & Inputs ────────────────────────────────────────────────────────────
bunx shadcn@latest add button        # Primary actions throughout
bunx shadcn@latest add input         # Student search, notes field
bunx shadcn@latest add textarea      # Session notes
bunx shadcn@latest add select        # Module selector when starting a session
bunx shadcn@latest add form          # Form wrapper with validation (react-hook-form)
bunx shadcn@latest add label         # Form labels

# ── Feedback & Status ─────────────────────────────────────────────────────────
bunx shadcn@latest add badge         # Attendance method (fingerprint / manual), session status (open / closed)
bunx shadcn@latest add alert         # Scanner errors, low quality warnings, no-match feedback
bunx shadcn@latest add progress      # Fingerprint scan quality indicator
bunx shadcn@latest add skeleton      # Loading states for lists and cards
bunx shadcn@latest add sonner        # Toast notifications (check-in success, errors)

# ── Overlays ─────────────────────────────────────────────────────────────────
bunx shadcn@latest add dialog        # Confirm close session, re-enroll confirmation
bunx shadcn@latest add sheet         # Manual check-in slide-over panel
bunx shadcn@latest add alert-dialog  # Destructive confirmations (delete biometric, close session)

# ── Data Display ──────────────────────────────────────────────────────────────
bunx shadcn@latest add table         # Attendance records, reports, student history
bunx shadcn@latest add avatar        # Student initials in attendance list
bunx shadcn@latest add hover-card    # Student details on hover in attendance list

# ── Command & Search ─────────────────────────────────────────────────────────
bunx shadcn@latest add command       # Student search with keyboard navigation (manual check-in)
bunx shadcn@latest add popover       # Wraps command for student search dropdown

cd ../..
echo ""
echo "✅ All components installed."
echo ""
echo "Remember to import components from '@sas/ui' in apps/web, not directly from shadcn."
echo ""