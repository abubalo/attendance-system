import type { StudentProvider, Student, StudentSummary, StudentWithDepartment } from "@sas/types"
import { STUDENTS, DEPARTMENTS, ENROLLMENTS } from "./data"

export class MockStudentProvider implements StudentProvider {
  async getStudentById(id: string): Promise<Student | null> {
    return STUDENTS.find((s) => s.id === id) ?? null
  }

  async getStudentByStudentNumber(studentNumber: string): Promise<Student | null> {
    return STUDENTS.find((s) => s.studentNumber === studentNumber) ?? null
  }

  async getStudentWithDepartment(id: string): Promise<StudentWithDepartment | null> {
    const student = STUDENTS.find((s) => s.id === id)
    if (!student) return null

    const department = DEPARTMENTS.find((d) => d.id === student.departmentId)
    if (!department) return null

    return { ...student, department }
  }

  async getStudentsForModule(moduleId: string): Promise<StudentSummary[]> {
    const studentIds = ENROLLMENTS[moduleId] ?? []
    return STUDENTS
      .filter((s) => studentIds.includes(s.id))
      .map(({ id, studentNumber, name }) => ({ id, studentNumber, name }))
  }

  async searchStudents(query: string): Promise<StudentSummary[]> {
    const q = query.toLowerCase()
    return STUDENTS
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.studentNumber.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q)
      )
      .map(({ id, studentNumber, name }) => ({ id, studentNumber, name }))
  }
}
