# Wiring a Real Fingerprint SDK

This directory contains fingerprint scanner adapters. Each adapter implements
the `FingerprintScanner` interface from `../types.ts`.

## Adding a Real SDK

1. Install your SDK package in `apps/scanner` (not here — the SDK package stays
   hardware-agnostic). Native Node.js bindings belong in the app, not the shared package.

2. Create a new file here, e.g. `real.ts`, and implement `FingerprintScanner`:

```ts
import type { FingerprintScanner, CaptureResult, ... } from "../types"
import { YourSdkLib } from "your-sdk-package"

export class RealFingerprintScanner implements FingerprintScanner {
  async capture(): Promise<CaptureResult> { ... }
  async enroll(...): Promise<EnrollResult> { ... }
  async match(...): Promise<MatchResult> { ... }
}
```

3. Update `packages/sdk/src/index.ts` to export your new adapter.

4. In `apps/scanner/src/scanner.ts`, update the factory to instantiate your
   adapter when `SCANNER_ADAPTER=real`.

## R2 Uploads

The `enroll()` method returns an `r2Key`. The **scanner app** (`apps/scanner`)
is responsible for uploading the raw template buffer to R2 using that key.
This keeps R2 credentials out of the SDK package and in the app where they belong.

## Tested With

- Mock adapter (`mock.ts`) — works out of the box, no hardware required
- Add your SDK here once confirmed ↓