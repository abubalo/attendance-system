import type { Db } from "../index"
import { eq } from "drizzle-orm"
import { biometricTemplates } from "../schema"

export async function getBiometricTemplateByStudentId(db: Db, studentId: string) {
  return db.query.biometricTemplates.findFirst({
    where: (t, { eq }) => eq(t.studentId, studentId),
  })
}

export async function getBiometricCandidatesForStudents(db: Db, studentIds: string[]) {
  if (studentIds.length === 0) return []

  return db.query.biometricTemplates.findMany({
    where: (t, { inArray }) => inArray(t.studentId, studentIds),
    columns: {
      studentId: true,
      r2Key: true,
    },
  })
}

export async function createBiometricTemplate(
  db: Db,
  payload: {
    id: string
    studentId: string
    r2Key: string
    enrolledBy: string
  }
) {
  await db.insert(biometricTemplates).values({
    id: payload.id,
    studentId: payload.studentId,
    r2Key: payload.r2Key,
    enrolledBy: payload.enrolledBy,
  })
}

export async function deleteBiometricTemplate(db: Db, studentId: string) {
  await db
    .delete(biometricTemplates)
    .where(eq(biometricTemplates.studentId, studentId))
}
