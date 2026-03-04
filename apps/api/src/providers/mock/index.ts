import type { AppProviders } from "@sas/types"
import { MockStudentProvider } from "./students"
import { MockModuleProvider, MockDepartmentProvider, MockLecturerProvider } from "./modules"

// Returns a fully composed AppProviders using mock data.
// Drop-in replacement — swap this for universityApiProviders() when the API is ready.
export function mockProviders(): AppProviders {
  return {
    students: new MockStudentProvider(),
    modules: new MockModuleProvider(),
    departments: new MockDepartmentProvider(),
    lecturers: new MockLecturerProvider(),
  }
}
