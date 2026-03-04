import { createScanner } from "@sas/sdk"
import type { FingerprintScanner } from "@sas/sdk"
import { env } from "./env"

// Scanner is initialised once at startup and shared across all requests.
// Disposed gracefully on process shutdown in index.ts.
let instance: FingerprintScanner | null = null

export function getScanner(): FingerprintScanner {
  if (!instance) {
    instance = createScanner(env.SCANNER_ADAPTER)
    console.log(`[scanner] Adapter initialised: ${env.SCANNER_ADAPTER}`)
  }
  return instance!
}

export async function disposeScanner(): Promise<void> {
  if (instance) {
    await instance.dispose()
    instance = null
    console.log("[scanner] Adapter disposed")
  }
}