import { hc } from "hono/client"
import type { AppType } from "@sas/api"

// VITE_API_URL is set in .env — defaults to local Wrangler dev server
const client = hc<AppType>(import.meta.env.VITE_API_URL ?? "http://localhost:8787")

export const sessionsApi = {
  list: () =>
    client.api.sessions.$get().then((r) => r.json()),

  get: (id: string) =>
    client.api.sessions[":id"].$get({ param: { id } }).then((r) => r.json()),

  start: (json: { moduleId: string; notes?: string }) =>
    client.api.sessions.$post({ json }).then((r) => r.json()),

  close: (id: string) =>
    client.api.sessions[":id"].close.$patch({ param: { id } }).then((r) => r.json()),
}

export const attendanceApi = {
  checkInFingerprint: (json: { sessionId: string; studentId: string; confidenceScore: number }) =>
    client.api.attendance.checkin.fingerprint.$post({ json }).then((r) => r.json()),

  checkInManual: (json: { sessionId: string; studentId: string }) =>
    client.api.attendance.checkin.manual.$post({ json }).then((r) => r.json()),

  checkOut: (json: { sessionId: string; studentId: string }) =>
    client.api.attendance.checkout.$post({ json }).then((r) => r.json()),
}

export const studentsApi = {
  get: (id: string) =>
    client.api.students[":id"].$get({ param: { id } }).then((r) => r.json()),

  search: (q: string) =>
    client.api.students.search.$get({ query: { q } }).then((r) => r.json()),

  byModule: (moduleId: string) =>
    client.api.students["by-module"][":moduleId"].$get({ param: { moduleId } }).then((r) => r.json()),
}

export const modulesApi = {
  list: () =>
    client.api.modules.$get().then((r) => r.json()),

  get: (id: string) =>
    client.api.modules[":id"].$get({ param: { id } }).then((r) => r.json()),

  byLecturer: (lecturerId: string) =>
    client.api.modules["by-lecturer"][":lecturerId"].$get({ param: { lecturerId } }).then((r) => r.json()),
}

export const biometricApi = {
  candidates: (sessionId: string) =>
    client.api.biometric.candidates[":sessionId"].$get({ param: { sessionId } }).then((r) => r.json()),

  enroll: (json: { studentId: string; enrolledBy: string; r2Key: string }) =>
    client.api.biometric.enroll.$post({ json }).then((r) => r.json()),

  delete: (studentId: string) =>
    client.api.biometric[":studentId"].$delete({ param: { studentId } }).then((r) => r.json()),
}