import { Hono } from "hono"
import type { Env, HonoVariables } from "../env"

export const modulesRouter = new Hono<{ Bindings: Env; Variables: HonoVariables }>()

// GET /api/modules
// List all modules
modulesRouter.get("/", async (c) => {
  const providers = c.get("providers")
  const modules = await providers.modules.getAllModules()
  return c.json({ data: modules })
})

// GET /api/modules/:id
modulesRouter.get("/:id", async (c) => {
  const { id } = c.req.param()
  const providers = c.get("providers")

  const module = await providers.modules.getModuleWithDetails(id)

  if (!module) {
    return c.json({ error: "Module not found" }, 404)
  }

  return c.json({ data: module })
})

// GET /api/modules/by-lecturer/:lecturerId
// Returns modules for a specific lecturer — used to populate session creation
modulesRouter.get("/by-lecturer/:lecturerId", async (c) => {
  const { lecturerId } = c.req.param()
  const providers = c.get("providers")

  const lecturer = await providers.lecturers.getLecturerById(lecturerId)
  if (!lecturer) {
    return c.json({ error: "Lecturer not found" }, 404)
  }

  const modules = await providers.modules.getModulesForLecturer(lecturerId)

  return c.json({ data: modules })
})