import { sqliteTable, text, integer, blob } from "drizzle-orm/sqlite-core"
import { sql } from "drizzle-orm"

// ── Departments ───────────────────────────────────────────────────────────────
// Mocked for MVP. Will be populated from university API in production.
export const departments = sqliteTable("departments", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
})

// ── Lecturers ─────────────────────────────────────────────────────────────────
// Mocked for MVP. In production, linked to university staff directory.
export const lecturers = sqliteTable("lecturers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  departmentId: text("department_id")
    .notNull()
    .references(() => departments.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
})

// ── Students ──────────────────────────────────────────────────────────────────
// Mocked for MVP. Will be sourced from university enrollment API.
export const students = sqliteTable("students", {
  id: text("id").primaryKey(),
  studentNumber: text("student_number").notNull().unique(), // e.g. UOK/2021/001
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  departmentId: text("department_id")
    .notNull()
    .references(() => departments.id),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
})

// ── Modules ───────────────────────────────────────────────────────────────────
// Mocked for MVP. In production, synced from the academic timetable API.
export const modules = sqliteTable("modules", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(), // e.g. CS301
  name: text("name").notNull(),
  departmentId: text("department_id")
    .notNull()
    .references(() => departments.id),
  lecturerId: text("lecturer_id")
    .notNull()
    .references(() => lecturers.id),
  creditHours: integer("credit_hours").notNull().default(3),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
})

// ── Module Enrollments ────────────────────────────────────────────────────────
// Which students are registered for which modules.
export const moduleEnrollments = sqliteTable("module_enrollments", {
  id: text("id").primaryKey(),
  moduleId: text("module_id")
    .notNull()
    .references(() => modules.id),
  studentId: text("student_id")
    .notNull()
    .references(() => students.id),
  enrolledAt: integer("enrolled_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
})

// ── Biometric Templates ───────────────────────────────────────────────────────
// Raw template stored in R2. This table holds the reference key only.
// Matching happens in apps/scanner — raw templates never reach apps/api.
export const biometricTemplates = sqliteTable("biometric_templates", {
  id: text("id").primaryKey(),
  studentId: text("student_id")
    .notNull()
    .unique() // one active template per student
    .references(() => students.id),
  r2Key: text("r2_key").notNull(), // R2 object key e.g. "biometrics/{studentId}/{id}.bin"
  enrolledAt: integer("enrolled_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  enrolledBy: text("enrolled_by")
    .notNull()
    .references(() => lecturers.id),
})

// ── Attendance Sessions ───────────────────────────────────────────────────────
// A session = one lecture occurrence. A module has many sessions over a semester.
export const attendanceSessions = sqliteTable("attendance_sessions", {
  id: text("id").primaryKey(),
  moduleId: text("module_id")
    .notNull()
    .references(() => modules.id),
  startedBy: text("started_by")
    .notNull()
    .references(() => lecturers.id),
  startedAt: integer("started_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  endedAt: integer("ended_at", { mode: "timestamp" }), // null = session still open
  notes: text("notes"),
})

// ── Attendance Records ────────────────────────────────────────────────────────
// One record per student per session. method tracks fingerprint vs manual.
export const attendanceRecords = sqliteTable("attendance_records", {
  id: text("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => attendanceSessions.id),
  studentId: text("student_id")
    .notNull()
    .references(() => students.id),
  method: text("method", { enum: ["fingerprint", "manual"] }).notNull(),
  checkedInAt: integer("checked_in_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  checkedOutAt: integer("checked_out_at", { mode: "timestamp" }), // null = not yet checked out
  // For fingerprint records: confidence score returned by apps/scanner
  confidenceScore: integer("confidence_score"),
  // For manual records: who entered it
  recordedBy: text("recorded_by").references(() => lecturers.id),
})

// ── Relations (for Drizzle relational queries) ────────────────────────────────
import { relations } from "drizzle-orm"

export const departmentsRelations = relations(departments, ({ many }) => ({
  students: many(students),
  modules: many(modules),
  lecturers: many(lecturers),
}))

export const lecturersRelations = relations(lecturers, ({ one, many }) => ({
  department: one(departments, {
    fields: [lecturers.departmentId],
    references: [departments.id],
  }),
  modules: many(modules),
  sessions: many(attendanceSessions),
}))

export const studentsRelations = relations(students, ({ one, many }) => ({
  department: one(departments, {
    fields: [students.departmentId],
    references: [departments.id],
  }),
  enrollments: many(moduleEnrollments),
  attendanceRecords: many(attendanceRecords),
  biometricTemplate: one(biometricTemplates, {
    fields: [students.id],
    references: [biometricTemplates.studentId],
  }),
}))

export const modulesRelations = relations(modules, ({ one, many }) => ({
  department: one(departments, {
    fields: [modules.departmentId],
    references: [departments.id],
  }),
  lecturer: one(lecturers, {
    fields: [modules.lecturerId],
    references: [lecturers.id],
  }),
  enrollments: many(moduleEnrollments),
  sessions: many(attendanceSessions),
}))

export const moduleEnrollmentsRelations = relations(moduleEnrollments, ({ one }) => ({
  module: one(modules, {
    fields: [moduleEnrollments.moduleId],
    references: [modules.id],
  }),
  student: one(students, {
    fields: [moduleEnrollments.studentId],
    references: [students.id],
  }),
}))

export const biometricTemplatesRelations = relations(biometricTemplates, ({ one }) => ({
  student: one(students, {
    fields: [biometricTemplates.studentId],
    references: [students.id],
  }),
  enrolledByLecturer: one(lecturers, {
    fields: [biometricTemplates.enrolledBy],
    references: [lecturers.id],
  }),
}))

export const attendanceSessionsRelations = relations(attendanceSessions, ({ one, many }) => ({
  module: one(modules, {
    fields: [attendanceSessions.moduleId],
    references: [modules.id],
  }),
  startedByLecturer: one(lecturers, {
    fields: [attendanceSessions.startedBy],
    references: [lecturers.id],
  }),
  records: many(attendanceRecords),
}))

export const attendanceRecordsRelations = relations(attendanceRecords, ({ one }) => ({
  session: one(attendanceSessions, {
    fields: [attendanceRecords.sessionId],
    references: [attendanceSessions.id],
  }),
  student: one(students, {
    fields: [attendanceRecords.studentId],
    references: [students.id],
  }),
  recordedByLecturer: one(lecturers, {
    fields: [attendanceRecords.recordedBy],
    references: [lecturers.id],
  }),
}))