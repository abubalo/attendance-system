import { Hono } from "hono"
import { logger } from "hono/logger"
import { cors } from "hono/cors"
import { serve } from "@hono/node-server"
import { env } from "./env"
import { disposeScanner } from "./scanner"
import { captureRouter } from "./routes/capture"
import { enrollRouter } from "./routes/enroll"
import { verifyRouter } from "./routes/verify"

const app = new Hono()

app.use("*", logger())
app.use("*", cors({ origin: [env.WEB_ORIGIN, env.API_ORIGIN] }))

app.get("/health", (c) =>
  c.json({ status: "ok", adapter: env.SCANNER_ADAPTER, timestamp: new Date().toISOString() })
)

app.route("/capture", captureRouter)
app.route("/enroll", enrollRouter)
app.route("/verify", verifyRouter)

app.notFound((c) => c.json({ error: "Not found" }, 404))
app.onError((err, c) => {
  console.error(`[error] ${err.message}`)
  return c.json({ error: "Internal server error" }, 500)
})

const shutdown = async () => {
  console.log("[scanner] Shutting down...")
  await disposeScanner()
  process.exit(0)
}

process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)

serve({ fetch: app.fetch, port: env.PORT }, () => {
  console.log(`[scanner] Running on http://localhost:${env.PORT}`)
})