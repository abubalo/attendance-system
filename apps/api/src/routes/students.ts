import { Hono } from "hono"
import type { Env, HonoVariables } from "../env"

export const studentsRouter = new Hono<{ Bindings: Env; Variables: HonoVariables }>()

// GET /api/students/search?q=
// Search students by name, student number, or email
studentsRouter.get("/search", async (c) => {
  const q = c.req.query("q")

  if (!q || q.trim().length < 2) {
    return c.json({ error: "Query must be at least 2 characters" }, 400)
  }

  const providers = c.get("providers")
  const students = await providers.students.searchStudents(q.trim())

  return c.json({ data: students })
})

// GET /api/students/:id
studentsRouter.get("/:id", async (c) => {
  const { id } = c.req.param()
  const providers = c.get("providers")

  const student = await providers.students.getStudentWithDepartment(id)

  if (!student) {
    return c.json({ error: "Student not found" }, 404)
  }

  return c.json({ data: student })
})

// GET /api/students/by-module/:moduleId
// Returns students enrolled in a specific module — used to populate the manual check-in list
studentsRouter.get("/by-module/:moduleId", async (c) => {
  const { moduleId } = c.req.param()
  const providers = c.get("providers")

  const module = await providers.modules.getModuleById(moduleId)
  if (!module) {
    return c.json({ error: "Module not found" }, 404)
  }

  const students = await providers.students.getStudentsForModule(moduleId)

  return c.json({ data: students })
})