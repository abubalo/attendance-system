import { Hono } from "hono"
import { createDb } from "@sas/db"
import {
  getSessionById,
  getRecordBySessionAndStudent,
  createAttendanceRecord,
  getRecordById,
  checkOutStudent,
} from "@sas/db/queries"
import type { Env, HonoVariables } from "../env"
import type { CheckInFingerprintPayload, CheckInManualPayload, CheckOutPayload } from "@sas/types"

export const attendanceRouter = new Hono<{ Bindings: Env; Variables: HonoVariables }>()

attendanceRouter.post("/checkin/fingerprint", async (c) => {
  const db = createDb(c.env.DB)
  const body = await c.req.json<CheckInFingerprintPayload>()
  const { sessionId, studentId, confidenceScore } = body

  if (!sessionId || !studentId || confidenceScore == null) {
    return c.json({ error: "sessionId, studentId and confidenceScore are required" }, 400)
  }

  const session = await getSessionById(db, sessionId)
  if (!session) return c.json({ error: "Session not found" }, 404)
  if (session.endedAt !== null) return c.json({ error: "Session is closed" }, 400)

  const existing = await getRecordBySessionAndStudent(db, sessionId, studentId)
  if (existing) return c.json({ error: "Student already checked in" }, 409)

  const id = crypto.randomUUID()
  await createAttendanceRecord(db, { id, sessionId, studentId, method: "fingerprint", confidenceScore })

  const record = await getRecordById(db, id)
  return c.json({ data: record }, 201)
})

attendanceRouter.post("/checkin/manual", async (c) => {
  const db = createDb(c.env.DB)
  const body = await c.req.json<CheckInManualPayload>()
  const { sessionId, studentId } = body

  if (!sessionId || !studentId) {
    return c.json({ error: "sessionId and studentId are required" }, 400)
  }

  const session = await getSessionById(db, sessionId)
  if (!session) return c.json({ error: "Session not found" }, 404)
  if (session.endedAt !== null) return c.json({ error: "Session is closed" }, 400)

  const existing = await getRecordBySessionAndStudent(db, sessionId, studentId)
  if (existing) return c.json({ error: "Student already checked in" }, 409)

  const id = crypto.randomUUID()
  await createAttendanceRecord(db, {
    id,
    sessionId,
    studentId,
    method: "manual",
    recordedBy: session.startedBy,
  })

  const record = await getRecordById(db, id)
  return c.json({ data: record }, 201)
})

attendanceRouter.post("/checkout", async (c) => {
  const db = createDb(c.env.DB)
  const body = await c.req.json<CheckOutPayload>()
  const { sessionId, studentId } = body

  if (!sessionId || !studentId) {
    return c.json({ error: "sessionId and studentId are required" }, 400)
  }

  const record = await getRecordBySessionAndStudent(db, sessionId, studentId)
  if (!record) return c.json({ error: "No check-in record found for this student" }, 404)
  if (record.checkedOutAt !== null) return c.json({ error: "Student already checked out" }, 400)

  await checkOutStudent(db, record.id)
  return c.json({ data: { ...record, checkedOutAt: new Date() } })
})