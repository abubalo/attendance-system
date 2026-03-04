import type { AppProviders } from "@sas/types"

// Cloudflare Worker environment bindings
// Declared in wrangler.toml — available via c.env in route handlers
export interface Env {
  // D1 database binding
  DB: D1Database

  // R2 bucket binding — biometric template storage
  BIOMETRIC_BUCKET: R2Bucket

  // Which data source to use: "mock" | "university-api"
  DATA_SOURCE: string

  // URL of the local scanner service (apps/scanner)
  SCANNER_SERVICE_URL: string

  // University API credentials — only needed when DATA_SOURCE=university-api
  UNIVERSITY_API_KEY?: string
  UNIVERSITY_API_BASE_URL?: string
}

// Hono context variables — injected via middleware, available via c.get()
export interface HonoVariables {
  providers: AppProviders
}