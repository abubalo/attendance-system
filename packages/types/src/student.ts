import { Department } from "./module"

export interface Student {
  id: string
  studentNumber: string // e.g. UOK/2021/001
  name: string
  email: string
  departmentId: string
}

export interface StudentWithDepartment extends Student {
  department: Department
}

// Lightweight version for lists and dropdowns
export interface StudentSummary {
  id: string
  studentNumber: string
  name: string
}
