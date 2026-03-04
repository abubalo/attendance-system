import type { AppProviders } from "@sas/types"
import { mockProviders } from "./mock"
// import { universityApiProviders } from "./university-api" // uncomment when ready

export function getProviders(dataSource: string): AppProviders {
  switch (dataSource) {
    case "university-api":
      // return universityApiProviders()
      throw new Error("University API provider not yet implemented")
    case "mock":
    default:
      return mockProviders()
  }
}