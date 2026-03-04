import { Hono } from "hono"
import { createDb } from "@sas/db"
import {
  getAllSessions,
  getSessionById,
  getOpenSessionForModule,
  createSession,
  closeSession,
} from "@sas/db/queries"
import type { Env, HonoVariables } from "../env"
import type { StartSessionPayload } from "@sas/types"

export const sessionsRouter = new Hono<{ Bindings: Env; Variables: HonoVariables }>()

sessionsRouter.get("/", async (c) => {
  const db = createDb(c.env.DB)
  const sessions = await getAllSessions(db)
  return c.json({ data: sessions })
})

sessionsRouter.get("/:id", async (c) => {
  const db = createDb(c.env.DB)
  const session = await getSessionById(db, c.req.param("id"))

  if (!session) return c.json({ error: "Session not found" }, 404)

  const summary = {
    total: session.records.length,
    byFingerprint: session.records.filter((r) => r.method === "fingerprint").length,
    byManual: session.records.filter((r) => r.method === "manual").length,
    checkedOut: session.records.filter((r) => r.checkedOutAt !== null).length,
  }

  return c.json({ data: { ...session, summary } })
})

sessionsRouter.post("/", async (c) => {
  const db = createDb(c.env.DB)
  const body = await c.req.json<StartSessionPayload>()

  if (!body.moduleId) {
    return c.json({ error: "moduleId is required" }, 400)
  }

  const providers = c.get("providers")
  const module = await providers.modules.getModuleById(body.moduleId)
  if (!module) return c.json({ error: "Module not found" }, 404)

  // Prevent two open sessions for the same module
  const existing = await getOpenSessionForModule(db, body.moduleId)
  if (existing) return c.json({ error: "A session is already open for this module" }, 409)

  const id = crypto.randomUUID()
  await createSession(db, { id, moduleId: body.moduleId, startedBy: module.lecturerId, notes: body.notes })

  const session = await getSessionById(db, id)
  return c.json({ data: session }, 201)
})

sessionsRouter.patch("/:id/close", async (c) => {
  const db = createDb(c.env.DB)
  const id = c.req.param("id")

  const session = await getSessionById(db, id)
  if (!session) return c.json({ error: "Session not found" }, 404)
  if (session.endedAt !== null) return c.json({ error: "Session is already closed" }, 400)

  await closeSession(db, id)
  return c.json({ data: { id, endedAt: new Date() } })
})