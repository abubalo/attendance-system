// Typed fetch wrapper for apps/scanner (Node.js fingerprint bridge)
// The scanner service runs locally on the machine with the USB scanner.
// In demo mode, VITE_SCANNER_URL points to the mock scanner service.

import type { CaptureResult, EnrollResult, MatchResult, BiometricCandidate } from "@sas/sdk"

const BASE_URL = (import.meta.env.VITE_SCANNER_URL ?? "http://localhost:3001") as string

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })

  const json = await res.json()

  if (!res.ok) {
    throw new Error((json as { error: string }).error ?? "Scanner request failed")
  }

  return (json as { data: T }).data
}

export const scannerClient = {
  // Step 1: trigger a fingerprint capture — returns a captureToken
  capture: () =>
    request<CaptureResult>("/capture", { method: "POST" }),

  // Step 2a: enroll a student — returns an r2Key to persist via biometricApi.enroll()
  enroll: (captureToken: string, studentId: string) =>
    request<EnrollResult>("/enroll", {
      method: "POST",
      body: JSON.stringify({ captureToken, studentId }),
    }),

  // Step 2b: match against candidates — returns studentId + confidenceScore
  verify: (captureToken: string, candidates: BiometricCandidate[]) =>
    request<MatchResult>("/verify", {
      method: "POST",
      body: JSON.stringify({ captureToken, candidates }),
    }),
}