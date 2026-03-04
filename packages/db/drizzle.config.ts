import type { Config } from "drizzle-kit"

export default {
  dialect: "sqlite",
  schema: "./src/schema.ts",
  out: "./src/migrations",
  driver: "d1-http",
  dbCredentials: {
    // These are only used by drizzle-kit for local introspection/push.
    // In production the Worker binds D1 directly — no credentials needed.
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: process.env.CLOUDFLARE_D1_DATABASE_ID!,
    token: process.env.CLOUDFLARE_D1_TOKEN!,
  },
} satisfies Config