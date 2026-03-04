import { Hono } from "hono"
import { getScanner } from "../scanner"

export const captureRouter = new Hono()

captureRouter.post("/", async (c) => {
  const scanner = getScanner()
  const result = await scanner.capture()

  if (result.status !== "success") {
    return c.json({ error: result.message ?? "Capture failed", status: result.status }, 400)
  }

  return c.json({ data: result })
})
