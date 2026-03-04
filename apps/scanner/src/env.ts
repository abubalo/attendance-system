import "dotenv/config"

function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) throw new Error(`Missing required environment variable: ${key}`)
  return value
}

function optionalEnv(key: string, fallback: string): string {
  return process.env[key] ?? fallback
}

export const env = {
  PORT: Number(optionalEnv("PORT", "3001")),
  SCANNER_ADAPTER: optionalEnv("SCANNER_ADAPTER", "mock") as "mock" | "real",
  WEB_ORIGIN: optionalEnv("WEB_ORIGIN", "http://localhost:5173"),
  API_ORIGIN: optionalEnv("API_ORIGIN", "http://localhost:8787"),

  // Only required when SCANNER_ADAPTER=real
  get CLOUDFLARE_ACCOUNT_ID() {
    return requireEnv("CLOUDFLARE_ACCOUNT_ID")
  },
  get R2_ACCESS_KEY_ID() {
    return requireEnv("R2_ACCESS_KEY_ID")
  },
  get R2_SECRET_ACCESS_KEY() {
    return requireEnv("R2_SECRET_ACCESS_KEY")
  },
  get R2_BUCKET_NAME() {
    return optionalEnv("R2_BUCKET_NAME", "attendance-biometrics")
  },
}