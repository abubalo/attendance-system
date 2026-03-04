import type {
  FingerprintScanner,
  CaptureResult,
  CaptureToken,
  EnrollResult,
  MatchResult,
  BiometricCandidate,
} from "../types"

// In-memory store of captured templates for the lifetime of the process.
// Key = captureToken.token, value = a fake template buffer.
const captureStore = new Map<string, Buffer>()

// Simulates a realistic fingerprint scanner without any hardware.
// Quality and match scores are randomised within realistic ranges
// so demos behave naturally — occasional low quality reads, high confidence matches.
export class MockFingerprintScanner implements FingerprintScanner {
  // Chance of a low-quality capture (0–1). Default 10%.
  private readonly lowQualityRate: number

  constructor(lowQualityRate = 0.1) {
    this.lowQualityRate = lowQualityRate
  }

  async capture(): Promise<CaptureResult> {
    // Simulate scanner processing time
    await delay(400)

    const quality = this.simulateQuality()

    if (quality < 40) {
      return {
        status: "low_quality",
        captureToken: null,
        quality,
        message: "Fingerprint quality too low. Please try again.",
      }
    }

    // Generate a fake template and store it in memory
    const token = crypto.randomUUID()
    const fakeTemplate = Buffer.from(`mock-template-${token}`)
    captureStore.set(token, fakeTemplate)

    return {
      status: "success",
      captureToken: { token, capturedAt: new Date() },
      quality,
      message: null,
    }
  }

  async enroll(studentId: string, captureToken: CaptureToken): Promise<EnrollResult> {
    await delay(300)

    const template = captureStore.get(captureToken.token)
    if (!template) {
      return {
        status: "error",
        r2Key: null,
        message: "Capture token expired or not found. Please capture again.",
      }
    }

    // In the real adapter, this is where you'd upload to R2.
    // The mock just returns a deterministic key — the caller handles R2 upload.
    const r2Key = `biometrics/${studentId}/${captureToken.token}.bin`

    // Clean up from in-memory store after enroll
    captureStore.delete(captureToken.token)

    return {
      status: "success",
      r2Key,
      message: null,
    }
  }

  async match(captureToken: CaptureToken, candidates: BiometricCandidate[]): Promise<MatchResult> {
    await delay(500)

    const template = captureStore.get(captureToken.token)
    if (!template) {
      return {
        status: "error",
        studentId: null,
        confidenceScore: null,
        message: "Capture token expired or not found. Please capture again.",
      }
    }

    if (candidates.length === 0) {
      return {
        status: "no_match",
        studentId: null,
        confidenceScore: null,
        message: "No enrolled candidates for this session.",
      }
    }

    // Simulate a match against the first candidate with a high confidence score.
    // In a real demo with enrolled students, pick a random enrolled candidate.
    const matched = candidates[Math.floor(Math.random() * candidates.length)]!
    const confidenceScore = randomBetween(82, 99)

    // Clean up after match
    captureStore.delete(captureToken.token)

    return {
      status: "success",
      studentId: matched.studentId,
      confidenceScore,
      message: null,
    }
  }

  async dispose(): Promise<void> {
    captureStore.clear()
  }

  private simulateQuality(): number {
    if (Math.random() < this.lowQualityRate) {
      return randomBetween(10, 39) // low quality
    }
    return randomBetween(70, 98) // good quality
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}