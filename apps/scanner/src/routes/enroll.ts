import { Hono } from "hono"
import type { CaptureToken } from "@sas/sdk"
import { getScanner } from "../scanner"

export const enrollRouter = new Hono()

enrollRouter.post("/", async (c) => {
  const scanner = getScanner()
  const body = await c.req.json<{ captureToken: string; studentId: string }>()
  const { captureToken, studentId } = body

  if (!captureToken || !studentId) {
    return c.json({ error: "captureToken and studentId are required" }, 400)
  }

  const token: CaptureToken = { token: captureToken, capturedAt: new Date() }
  const result = await scanner.enroll(studentId, token)

  if (result.status !== "success") {
    return c.json({ error: result.message ?? "Enrollment failed", status: result.status }, 400)
  }

  return c.json({ data: result })
})