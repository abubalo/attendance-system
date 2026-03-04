import type { Department, Lecturer, Module, Student } from "@sas/types"

// ── Departments ───────────────────────────────────────────────────────────────

export const DEPARTMENTS: Department[] = [
  { id: "dept-cs", name: "Computer Science", code: "CS" },
  { id: "dept-eng", name: "Electrical Engineering", code: "ENG" },
  { id: "dept-bus", name: "Business Administration", code: "BUS" },
  { id: "dept-law", name: "Law", code: "LAW" },
]

// ── Lecturers ─────────────────────────────────────────────────────────────────

export const LECTURERS: Lecturer[] = [
  { id: "lec-001", name: "Dr. Jean-Paul Habimana", email: "j.habimana@uok.ac.rw", departmentId: "dept-cs" },
  { id: "lec-002", name: "Prof. Diane Uwimana", email: "d.uwimana@uok.ac.rw", departmentId: "dept-cs" },
  { id: "lec-003", name: "Dr. Eric Nzeyimana", email: "e.nzeyimana@uok.ac.rw", departmentId: "dept-eng" },
  { id: "lec-004", name: "Prof. Alice Mukamana", email: "a.mukamana@uok.ac.rw", departmentId: "dept-bus" },
]

// ── Modules ───────────────────────────────────────────────────────────────────

export const MODULES: Module[] = [
  { id: "mod-cs301", code: "CS301", name: "Database Systems", departmentId: "dept-cs", lecturerId: "lec-001", creditHours: 3 },
  { id: "mod-cs401", code: "CS401", name: "Software Engineering", departmentId: "dept-cs", lecturerId: "lec-002", creditHours: 3 },
  { id: "mod-cs201", code: "CS201", name: "Data Structures & Algorithms", departmentId: "dept-cs", lecturerId: "lec-001", creditHours: 3 },
  { id: "mod-eng301", code: "ENG301", name: "Circuit Analysis", departmentId: "dept-eng", lecturerId: "lec-003", creditHours: 3 },
  { id: "mod-bus201", code: "BUS201", name: "Principles of Management", departmentId: "dept-bus", lecturerId: "lec-004", creditHours: 2 },
]

// ── Students ──────────────────────────────────────────────────────────────────

export const STUDENTS: Student[] = [
  { id: "stu-001", studentNumber: "UOK/2022/CS/001", name: "Amina Uwase", email: "a.uwase@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-002", studentNumber: "UOK/2022/CS/002", name: "Bruno Nkurunziza", email: "b.nkurunziza@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-003", studentNumber: "UOK/2022/CS/003", name: "Claudine Mukeshimana", email: "c.mukeshimana@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-004", studentNumber: "UOK/2022/CS/004", name: "David Habimana", email: "d.habimana@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-005", studentNumber: "UOK/2022/CS/005", name: "Esther Nyirahabimana", email: "e.nyirahabimana@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-006", studentNumber: "UOK/2022/CS/006", name: "Frank Niyonsenga", email: "f.niyonsenga@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-007", studentNumber: "UOK/2022/CS/007", name: "Grace Uwimana", email: "g.uwimana@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-008", studentNumber: "UOK/2022/CS/008", name: "Henri Bizimana", email: "h.bizimana@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-009", studentNumber: "UOK/2022/CS/009", name: "Ingrid Mutesi", email: "i.mutesi@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-010", studentNumber: "UOK/2022/CS/010", name: "Joel Ndayambaje", email: "j.ndayambaje@students.uok.ac.rw", departmentId: "dept-cs" },
  { id: "stu-011", studentNumber: "UOK/2022/ENG/001", name: "Kevin Nshimiyimana", email: "k.nshimiyimana@students.uok.ac.rw", departmentId: "dept-eng" },
  { id: "stu-012", studentNumber: "UOK/2022/ENG/002", name: "Laetitia Umubyeyi", email: "l.umubyeyi@students.uok.ac.rw", departmentId: "dept-eng" },
  { id: "stu-013", studentNumber: "UOK/2022/BUS/001", name: "Martin Hakizimana", email: "m.hakizimana@students.uok.ac.rw", departmentId: "dept-bus" },
  { id: "stu-014", studentNumber: "UOK/2022/BUS/002", name: "Nadine Umuhoza", email: "n.umuhoza@students.uok.ac.rw", departmentId: "dept-bus" },
]

// ── Enrollments ───────────────────────────────────────────────────────────────
// Maps moduleId → studentIds

export const ENROLLMENTS: Record<string, string[]> = {
  "mod-cs301": ["stu-001", "stu-002", "stu-003", "stu-004", "stu-005", "stu-006", "stu-007", "stu-008"],
  "mod-cs401": ["stu-001", "stu-002", "stu-003", "stu-004", "stu-009", "stu-010"],
  "mod-cs201": ["stu-005", "stu-006", "stu-007", "stu-008", "stu-009", "stu-010"],
  "mod-eng301": ["stu-011", "stu-012"],
  "mod-bus201": ["stu-013", "stu-014"],
}
