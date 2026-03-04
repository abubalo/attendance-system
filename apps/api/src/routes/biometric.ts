import { Hono } from "hono"
import { createDb } from "@sas/db"
import {
  getBiometricTemplateByStudentId,
  getBiometricCandidatesForStudents,
  createBiometricTemplate,
  deleteBiometricTemplate,
  getSessionById,
} from "@sas/db/queries"
import type { Env, HonoVariables } from "../env"
import type { EnrollPayload } from "@sas/types"

export const biometricRouter = new Hono<{ Bindings: Env; Variables: HonoVariables }>()

biometricRouter.post("/enroll", async (c) => {
  const db = createDb(c.env.DB)
  const body = await c.req.json<EnrollPayload & { r2Key: string }>()
  const { studentId, enrolledBy, r2Key } = body

  if (!studentId || !enrolledBy || !r2Key) {
    return c.json({ error: "studentId, enrolledBy and r2Key are required" }, 400)
  }

  const providers = c.get("providers")
  const student = await providers.students.getStudentById(studentId)
  if (!student) return c.json({ error: "Student not found" }, 404)

  // If re-enrolling, delete old R2 object first
  const existing = await getBiometricTemplateByStudentId(db, studentId)
  if (existing) {
    await c.env.BIOMETRIC_BUCKET.delete(existing.r2Key)
    await deleteBiometricTemplate(db, studentId)
  }

  const id = crypto.randomUUID()
  await createBiometricTemplate(db, { id, studentId, r2Key, enrolledBy })

  return c.json({ data: { id, studentId, r2Key } }, 201)
})

biometricRouter.get("/candidates/:sessionId", async (c) => {
  const db = createDb(c.env.DB)
  const { sessionId } = c.req.param()

  const session = await getSessionById(db, sessionId)
  if (!session) return c.json({ error: "Session not found" }, 404)

  const providers = c.get("providers")
  const students = await providers.students.getStudentsForModule(session.moduleId)
  const studentIds = students.map((s) => s.id)

  const candidates = await getBiometricCandidatesForStudents(db, studentIds)
  return c.json({ data: candidates })
})

biometricRouter.delete("/:studentId", async (c) => {
  const db = createDb(c.env.DB)
  const { studentId } = c.req.param()

  const template = await getBiometricTemplateByStudentId(db, studentId)
  if (!template) return c.json({ error: "No biometric template found for this student" }, 404)

  await c.env.BIOMETRIC_BUCKET.delete(template.r2Key)
  await deleteBiometricTemplate(db, studentId)

  return c.json({ data: { deleted: true, studentId } })
})