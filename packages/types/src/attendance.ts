import type { StudentSummary } from "./student"
import type { ModuleSummary } from "./module"

export type AttendanceMethod = "fingerprint" | "manual"

export type SessionStatus = "open" | "closed"

export interface AttendanceSession {
  id: string
  moduleId: string
  startedBy: string // lecturerId
  startedAt: Date
  endedAt: Date | null
  notes: string | null
}

export interface AttendanceSessionWithDetails extends AttendanceSession {
  module: ModuleSummary
  status: SessionStatus
  recordCount: number
}

export interface AttendanceRecord {
  id: string
  sessionId: string
  studentId: string
  method: AttendanceMethod
  checkedInAt: Date
  checkedOutAt: Date | null
  confidenceScore: number | null  // only set for fingerprint method
  recordedBy: string | null       // lecturerId, only set for manual method
}

export interface AttendanceRecordWithDetails extends AttendanceRecord {
  student: StudentSummary
}

// ── Payloads ──────────────────────────────────────────────────────────────────
// These are what the API receives — not full entities

export interface StartSessionPayload {
  moduleId: string
  notes?: string
}

export interface CheckInFingerprintPayload {
  sessionId: string
  studentId: string
  confidenceScore: number
}

export interface CheckInManualPayload {
  sessionId: string
  studentId: string
}

export interface CheckOutPayload {
  sessionId: string
  studentId: string
}

// ── Report ────────────────────────────────────────────────────────────────────

export interface AttendanceReport {
  session: AttendanceSessionWithDetails
  records: AttendanceRecordWithDetails[]
  summary: {
    total: number
    byFingerprint: number
    byManual: number
    checkedOut: number
  }
}
