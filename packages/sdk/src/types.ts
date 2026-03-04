// ── Core Types ────────────────────────────────────────────────────────────────

// Opaque in-memory reference to a captured fingerprint template.
// Never serialized or sent over the wire — only lives in the scanner process.
export interface CaptureToken {
  token: string
  capturedAt: Date
}

export type ScannerStatus = "success" | "no_match" | "low_quality" | "error"

export interface CaptureResult {
  status: ScannerStatus
  captureToken: CaptureToken | null
  quality: number | null // 0–100
  message: string | null
}

export interface EnrollResult {
  status: ScannerStatus
  r2Key: string | null // set on success — caller persists this to D1
  message: string | null
}

export interface MatchResult {
  status: ScannerStatus
  studentId: string | null  // null if no match
  confidenceScore: number | null
  message: string | null
}

// ── Candidate passed to match() ───────────────────────────────────────────────
// The scanner fetches the raw template from R2 using the r2Key
// and matches the captured template against it.
export interface BiometricCandidate {
  studentId: string
  r2Key: string
}

// ── The interface every adapter must implement ────────────────────────────────

export interface FingerprintScanner {
  // Capture a fingerprint from the hardware (or mock).
  // Returns a CaptureToken held in memory for use in enroll() or match().
  capture(): Promise<CaptureResult>

  // Enroll a student — stores the captured template in R2.
  // captureToken must have been returned by a prior capture() call.
  // Returns the r2Key on success — the caller persists this to D1.
  enroll(studentId: string, captureToken: CaptureToken): Promise<EnrollResult>

  // 1:N match — compare captured template against a list of candidates.
  // Fetches each candidate template from R2, returns the best match above threshold.
  match(captureToken: CaptureToken, candidates: BiometricCandidate[]): Promise<MatchResult>

  // Release hardware resources and clear any in-memory state.
  dispose(): Promise<void>
}