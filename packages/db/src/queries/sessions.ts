import { eq } from "drizzle-orm"
import type { Db } from "../index"
import { attendanceSessions } from "../schema"

export async function getAllSessions(db: Db) {
  return db.query.attendanceSessions.findMany({
    orderBy: (s, { desc }) => [desc(s.startedAt)],
    with: {
      module: true,
      startedByLecturer: true,
    },
  })
}

export async function getSessionById(db: Db, id: string) {
  return db.query.attendanceSessions.findFirst({
    where: (s, { eq }) => eq(s.id, id),
    with: {
      module: true,
      startedByLecturer: true,
      records: {
        with: { student: true },
      },
    },
  })
}

export async function getOpenSessionForModule(db: Db, moduleId: string) {
  return db.query.attendanceSessions.findFirst({
    where: (s, { and, eq, isNull }) =>
      and(eq(s.moduleId, moduleId), isNull(s.endedAt)),
  })
}

export async function createSession(
  db: Db,
  payload: {
    id: string
    moduleId: string
    startedBy: string
    notes?: string | null
  }
) {
  await db.insert(attendanceSessions).values({
    id: payload.id,
    moduleId: payload.moduleId,
    startedBy: payload.startedBy,
    notes: payload.notes ?? null,
  })
}

export async function closeSession(db: Db, id: string) {
  await db
    .update(attendanceSessions)
    .set({ endedAt: new Date() })
    .where(eq(attendanceSessions.id, id))
}
