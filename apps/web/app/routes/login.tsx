import { Form, redirect, useActionData } from "react-router"
import type { ActionFunctionArgs } from "react-router"
import { sessionStorage } from "~/lib/session"
import { Button } from "@sas/ui/button"
import { Input } from "@sas/ui/input"
import { Label } from "@sas/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@sas/ui/card"

// Hardcoded credentials for MVP demo.
// Replace with a real auth flow (e.g. university SSO) post-approval.
const DEMO_CREDENTIALS = [
  { email: "j.habimana@uok.ac.rw", password: "demo1234", lecturerId: "lec-001", name: "Dr. Jean-Paul Habimana" },
  { email: "d.uwimana@uok.ac.rw", password: "demo1234", lecturerId: "lec-002", name: "Prof. Diane Uwimana" },
  { email: "e.nzeyimana@uok.ac.rw", password: "demo1234", lecturerId: "lec-003", name: "Dr. Eric Nzeyimana" },
  { email: "a.mukamana@uok.ac.rw", password: "demo1234", lecturerId: "lec-004", name: "Prof. Alice Mukamana" },
]

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData()
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const match = DEMO_CREDENTIALS.find(
    (c) => c.email === email && c.password === password
  )

  if (!match) {
    return { error: "Invalid email or password" }
  }

  const session = await sessionStorage.getSession()
  session.set("lecturerId", match.lecturerId)
  session.set("lecturerName", match.name)
  session.set("lecturerEmail", match.email)

  return redirect("/", {
    headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
  })
}

export default function LoginPage() {
  const actionData = useActionData<typeof action>()

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">University of Kigali</CardTitle>
          <CardDescription>Attendance System — Lecturer Login</CardDescription>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" placeholder="you@uok.ac.rw" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            {actionData?.error && (
              <p className="text-sm text-destructive">{actionData.error}</p>
            )}
            <Button type="submit" className="w-full">Sign in</Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}