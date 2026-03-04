export * from "./types"
export { MockFingerprintScanner } from "./adapters/mock"

import type { FingerprintScanner } from "./types"
import { MockFingerprintScanner } from "./adapters/mock"

export function createScanner(adapter: "mock" | "real"): FingerprintScanner {
  if (adapter === "mock") {
    return new MockFingerprintScanner()
  }
  throw new Error(`Scanner adapter "${adapter}" is not implemented yet.`)
}