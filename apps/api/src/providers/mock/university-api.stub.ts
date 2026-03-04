// Stub — implement these when the university API is approved and accessible.
// Both classes must satisfy the same interfaces as their Mock counterparts.
// See docs/provider-swap.md for the full integration guide.

import type { StudentProvider, Student, StudentSummary, StudentWithDepartment } from "@sas/types"

export class UniversityApiStudentProvider implements StudentProvider {
  constructor(private readonly apiKey: string, private readonly baseUrl: string) {}

  async getStudentById(_id: string): Promise<Student | null> {
    throw new Error("Not implemented")
  }

  async getStudentByStudentNumber(_studentNumber: string): Promise<Student | null> {
    throw new Error("Not implemented")
  }

  async getStudentWithDepartment(_id: string): Promise<StudentWithDepartment | null> {
    throw new Error("Not implemented")
  }

  async getStudentsForModule(_moduleId: string): Promise<StudentSummary[]> {
    throw new Error("Not implemented")
  }

  async searchStudents(_query: string): Promise<StudentSummary[]> {
    throw new Error("Not implemented")
  }
}

// Add UniversityApiModuleProvider, UniversityApiDepartmentProvider etc. here
// following the same pattern
