// Basic auth session — stored in a cookie.
// For MVP we hardcode a known lecturer. Replace with a real auth flow post-demo.

import { createCookieSessionStorage, redirect } from "react-router"
import type { Lecturer } from "@sas/types"

const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__session",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    secrets: [process.env.SESSION_SECRET ?? "dev-secret-change-in-production"],
    maxAge: 60 * 60 * 8, // 8 hours
  },
})

export type SessionData = {
  lecturerId: string
  lecturerName: string
  lecturerEmail: string
}

export async function getSession(request: Request) {
  return sessionStorage.getSession(request.headers.get("Cookie"))
}

export async function commitSession(session: ReturnType<typeof sessionStorage.getSession> extends Promise<infer T> ? T : never) {
  return sessionStorage.commitSession(await session)
}

export async function destroySession(session: ReturnType<typeof sessionStorage.getSession> extends Promise<infer T> ? T : never) {
  return sessionStorage.destroySession(await session)
}

export async function requireAuth(request: Request): Promise<SessionData> {
  const session = await getSession(request)
  const lecturerId = session.get("lecturerId")

  if (!lecturerId) {
    throw redirect("/login")
  }

  return {
    lecturerId,
    lecturerName: session.get("lecturerName"),
    lecturerEmail: session.get("lecturerEmail"),
  }
}

export { sessionStorage }