import { eq, and } from "drizzle-orm"
import type { Db } from "../index"
import { attendanceRecords } from "../schema"
import type { AttendanceMethod } from "@sas/types"

export async function getRecordBySessionAndStudent(
  db: Db,
  sessionId: string,
  studentId: string
) {
  return db.query.attendanceRecords.findFirst({
    where: (r, { and, eq }) =>
      and(eq(r.sessionId, sessionId), eq(r.studentId, studentId)),
  })
}

export async function getRecordsBySession(db: Db, sessionId: string) {
  return db.query.attendanceRecords.findMany({
    where: (r, { eq }) => eq(r.sessionId, sessionId),
    with: { student: true },
  })
}

export async function createAttendanceRecord(
  db: Db,
  payload: {
    id: string
    sessionId: string
    studentId: string
    method: AttendanceMethod
    confidenceScore?: number | null
    recordedBy?: string | null
  }
) {
  await db.insert(attendanceRecords).values({
    id: payload.id,
    sessionId: payload.sessionId,
    studentId: payload.studentId,
    method: payload.method,
    confidenceScore: payload.confidenceScore ?? null,
    recordedBy: payload.recordedBy ?? null,
  })
}

export async function getRecordById(db: Db, id: string) {
  return db.query.attendanceRecords.findFirst({
    where: (r, { eq }) => eq(r.id, id),
    with: { student: true },
  })
}

export async function checkOutStudent(db: Db, recordId: string) {
  await db
    .update(attendanceRecords)
    .set({ checkedOutAt: new Date() })
    .where(eq(attendanceRecords.id, recordId))
}
