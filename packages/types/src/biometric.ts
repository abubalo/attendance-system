// Result returned by apps/scanner after a capture or match.
// Raw template bytes never leave the scanner service.

export type BiometricStatus = "success" | "no_match" | "low_quality" | "error"

export interface CaptureResult {
  status: BiometricStatus
  // Opaque token representing the captured template within the scanner session.
  // Used to reference the capture for a subsequent enroll or verify call.
  // Never persisted — only valid for the lifetime of the scanner session.
  captureToken: string | null
  quality: number | null // 0–100
  message: string | null
}

export interface EnrollResult {
  status: BiometricStatus
  studentId: string
  r2Key: string | null // set on success — stored in D1 biometric_templates
  message: string | null
}

export interface VerifyResult {
  status: BiometricStatus
  studentId: string | null  // null if no_match
  confidenceScore: number | null // 0–100, null if no_match
  message: string | null
}

// ── Payloads ──────────────────────────────────────────────────────────────────

export interface EnrollPayload {
  studentId: string
  captureToken: string
  enrolledBy: string // lecturerId
}

export interface VerifyPayload {
  captureToken: string
  // List of candidate r2Keys the scanner should fetch and match against.
  // Scoped to students enrolled in the current session's module.
  candidateKeys: string[]
}
