import type { ModuleProvider, DepartmentProvider, LecturerProvider, Module, ModuleSummary, ModuleWithDetails, Department, Lecturer } from "@sas/types"
import { MODULES, DEPARTMENTS, LECTURERS } from "./data"

export class MockModuleProvider implements ModuleProvider {
  async getModuleById(id: string): Promise<Module | null> {
    return MODULES.find((m) => m.id === id) ?? null
  }

  async getModuleWithDetails(id: string): Promise<ModuleWithDetails | null> {
    const module = MODULES.find((m) => m.id === id)
    if (!module) return null

    const department = DEPARTMENTS.find((d) => d.id === module.departmentId)
    const lecturer = LECTURERS.find((l) => l.id === module.lecturerId)
    if (!department || !lecturer) return null

    return { ...module, department, lecturer }
  }

  async getModulesForLecturer(lecturerId: string): Promise<ModuleSummary[]> {
    return MODULES
      .filter((m) => m.lecturerId === lecturerId)
      .map(({ id, code, name }) => ({ id, code, name }))
  }

  async getAllModules(): Promise<ModuleSummary[]> {
    return MODULES.map(({ id, code, name }) => ({ id, code, name }))
  }
}

export class MockDepartmentProvider implements DepartmentProvider {
  async getDepartmentById(id: string): Promise<Department | null> {
    return DEPARTMENTS.find((d) => d.id === id) ?? null
  }

  async getAllDepartments(): Promise<Department[]> {
    return DEPARTMENTS
  }
}

export class MockLecturerProvider implements LecturerProvider {
  async getLecturerById(id: string): Promise<Lecturer | null> {
    return LECTURERS.find((l) => l.id === id) ?? null
  }

  async getLecturerByEmail(email: string): Promise<Lecturer | null> {
    return LECTURERS.find((l) => l.email === email) ?? null
  }
}
