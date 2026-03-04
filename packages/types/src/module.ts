export interface Department {
  id: string
  name: string
  code: string // e.g. CS, ENG
}

export interface Lecturer {
  id: string
  name: string
  email: string
  departmentId: string
}

export interface Module {
  id: string
  code: string // e.g. CS301
  name: string
  departmentId: string
  lecturerId: string
  creditHours: number
}

export interface ModuleWithDetails extends Module {
  department: Department
  lecturer: Lecturer
}

// Lightweight version for lists and session creation
export interface ModuleSummary {
  id: string
  code: string
  name: string
}
