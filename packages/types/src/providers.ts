import type { Student, StudentSummary, StudentWithDepartment } from "./student"
import type { Module, ModuleSummary, ModuleWithDetails, Department, Lecturer } from "./module"

// ── Student Provider ──────────────────────────────────────────────────────────
// Implement this interface for both MockStudentProvider and UniversityApiStudentProvider

export interface StudentProvider {
  getStudentById(id: string): Promise<Student | null>
  getStudentByStudentNumber(studentNumber: string): Promise<Student | null>
  getStudentWithDepartment(id: string): Promise<StudentWithDepartment | null>
  getStudentsForModule(moduleId: string): Promise<StudentSummary[]>
  searchStudents(query: string): Promise<StudentSummary[]>
}

// ── Module Provider ───────────────────────────────────────────────────────────
// Implement this interface for both MockModuleProvider and UniversityApiModuleProvider

export interface ModuleProvider {
  getModuleById(id: string): Promise<Module | null>
  getModuleWithDetails(id: string): Promise<ModuleWithDetails | null>
  getModulesForLecturer(lecturerId: string): Promise<ModuleSummary[]>
  getAllModules(): Promise<ModuleSummary[]>
}

// ── Department Provider ───────────────────────────────────────────────────────

export interface DepartmentProvider {
  getDepartmentById(id: string): Promise<Department | null>
  getAllDepartments(): Promise<Department[]>
}

// ── Lecturer Provider ─────────────────────────────────────────────────────────

export interface LecturerProvider {
  getLecturerById(id: string): Promise<Lecturer | null>
  getLecturerByEmail(email: string): Promise<Lecturer | null>
}

// ── Composed provider context ─────────────────────────────────────────────────
// This is what gets injected into Hono route handlers via context.
// Adding a new provider? Add it here — routes depend on this shape.

export interface AppProviders {
  students: StudentProvider
  modules: ModuleProvider
  departments: DepartmentProvider
  lecturers: LecturerProvider
}
