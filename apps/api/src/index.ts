import { Hono } from "hono"
import { logger } from "hono/logger"
import { cors } from "hono/cors"
import { prettyJSON } from "hono/pretty-json"

import type { Env, HonoVariables } from "./env"
import { getProviders } from "./providers"

import { sessionsRouter } from "./routes/sessions"
import { attendanceRouter } from "./routes/attendance"
import { studentsRouter } from "./routes/students"
import { modulesRouter } from "./routes/modules"
import { biometricRouter } from "./routes/biometric"

const app = new Hono<{ Bindings: Env; Variables: HonoVariables }>()


app.use("*", logger())
app.use("*", prettyJSON())
app.use(
  "*",
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
)

app.use("*", async (c, next) => {
  const providers = getProviders(c.env.DATA_SOURCE)
  c.set("providers", providers)
  await next()
})


const healthRoute = app.get("/health", (c) =>
  c.json({
    data: {
      status: "ok",
      dataSource: c.env.DATA_SOURCE,
      timestamp: new Date().toISOString(),
    },
  })
)


const routes = app
  .route("/api/sessions", sessionsRouter)
  .route("/api/attendance", attendanceRouter)
  .route("/api/students", studentsRouter)
  .route("/api/modules", modulesRouter)
  .route("/api/biometric", biometricRouter)
  .route("/health", healthRoute)


app.notFound((c) => c.json({ error: "Not found" }, 404))
app.onError((err, c) => {
  console.error(`[error] ${err.message}`, err.stack)
  return c.json({ error: "Internal server error" }, 500)
})

// ── Exported AppType ──────────────────────────────────────────────────────────
// Import this in apps/web to get fully typed hc<AppType> client.
// Never import runtime code from apps/api into apps/web — only this type.

export type AppType = typeof routes

export default app