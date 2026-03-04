import { Hono } from "hono"
import { getScanner } from "../scanner"
import type { BiometricCandidate, CaptureToken } from "@sas/sdk"

export const verifyRouter = new Hono()

verifyRouter.post("/", async (c) => {
  const scanner = getScanner()
  const body = await c.req.json<{ captureToken: string; candidates: BiometricCandidate[] }>()
  const { captureToken, candidates } = body

  if (!captureToken) {
    return c.json({ error: "captureToken is required" }, 400)
  }

  if (!Array.isArray(candidates) || candidates.length === 0) {
    return c.json({ error: "candidates must be a non-empty array" }, 400)
  }
const token: CaptureToken = { token: captureToken, capturedAt: new Date() }
  const result = await scanner.match(token, candidates)

  if (result.status === "no_match") {
    return c.json({ data: result }, 200)
  }

  if (result.status !== "success") {
    return c.json({ error: result.message ?? "Verification failed", status: result.status }, 400)
  }

  return c.json({ data: result })
})