import { useLoaderData, useFetcher } from "react-router"
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router"
import { useState } from "react"
import { requireAuth } from "~/lib/session"
import { studentsApi, biometricApi } from "~/lib/api-client"
import { scannerClient } from "~/lib/scanner-client"
import { Button } from "@sas/ui/button"
import { Input } from "@sas/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@sas/ui/card"
import { Badge } from "@sas/ui/badge"
import type { StudentSummary } from "@sas/types"

export async function loader({ request }: LoaderFunctionArgs) {
  const auth = await requireAuth(request)
  return { auth }
}

export async function action({ request }: ActionFunctionArgs) {
  const auth = await requireAuth(request)
  const formData = await request.formData()
  const intent = formData.get("intent") as string

  if (intent === "delete") {
    const studentId = formData.get("studentId") as string
    await biometricApi.delete(studentId)
    return { ok: true }
  }

  return { error: "Unknown intent" }
}

type EnrollState = "idle" | "capturing" | "enrolling" | "success" | "failed"

export default function EnrollPage() {
  const { auth } = useLoaderData<typeof loader>()
  const fetcher = useFetcher()

  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<StudentSummary[]>([])
  const [selectedStudent, setSelectedStudent] = useState<StudentSummary | null>(null)
  const [enrollState, setEnrollState] = useState<EnrollState>("idle")
  const [enrollMessage, setEnrollMessage] = useState<string | null>(null)

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.length < 2) { setSearchResults([]); return }
    const results = await studentsApi.search(query)
    setSearchResults(results)
  }

  const handleEnroll = async () => {
    if (!selectedStudent) return

    setEnrollState("capturing")
    setEnrollMessage("Place finger on scanner...")

    try {
      // 1. Capture
      const capture = await scannerClient.capture()
      if (capture.status !== "success" || !capture.captureToken) {
        setEnrollState("failed")
        setEnrollMessage(capture.message ?? "Capture failed. Try again.")
        return
      }

      setEnrollState("enrolling")
      setEnrollMessage("Saving fingerprint...")

      // 2. Enroll via scanner — uploads to R2, returns r2Key
      const enroll = await scannerClient.enroll(capture.captureToken, selectedStudent.id)
      if (enroll.status !== "success" || !enroll.r2Key) {
        setEnrollState("failed")
        setEnrollMessage(enroll.message ?? "Enrollment failed.")
        return
      }

      // 3. Persist r2Key reference in D1 via API
      await biometricApi.enroll({
        studentId: selectedStudent.id,
        enrolledBy: auth.lecturerId,
        r2Key: enroll.r2Key,
      })

      setEnrollState("success")
      setEnrollMessage(`${selectedStudent.name} enrolled successfully.`)
      setSelectedStudent(null)
      setTimeout(() => { setEnrollState("idle"); setEnrollMessage(null) }, 3000)

    } catch (err) {
      setEnrollState("failed")
      setEnrollMessage(err instanceof Error ? err.message : "Unexpected error")
    }
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background px-6 py-4">
        <h1 className="text-lg font-semibold">Biometric Enrollment</h1>
        <p className="text-sm text-muted-foreground">Register student fingerprints</p>
      </header>

      <main className="p-6 max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Find Student</CardTitle>
            <CardDescription>Search by name or student number</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
            {searchResults.length > 0 && !selectedStudent && (
              <div className="border rounded-md divide-y">
                {searchResults.map((student) => (
                  <button
                    key={student.id}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-muted text-left"
                    onClick={() => { setSelectedStudent(student); setSearchResults([]) }}
                  >
                    <div>
                      <p className="text-sm font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">{student.studentNumber}</p>
                    </div>
                    <span className="text-xs text-primary">Select</span>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {selectedStudent && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">{selectedStudent.name}</CardTitle>
                  <CardDescription>{selectedStudent.studentNumber}</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedStudent(null)}>Change</Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 py-6">
              <div className={`
                w-24 h-24 rounded-full border-4 flex items-center justify-center text-4xl
                ${enrollState === "idle" ? "border-muted" : ""}
                ${enrollState === "capturing" || enrollState === "enrolling" ? "border-primary animate-pulse" : ""}
                ${enrollState === "success" ? "border-green-500" : ""}
                ${enrollState === "failed" ? "border-destructive" : ""}
              `}>
                {enrollState === "idle" && "👆"}
                {(enrollState === "capturing" || enrollState === "enrolling") && "⏳"}
                {enrollState === "success" && "✅"}
                {enrollState === "failed" && "❌"}
              </div>
              {enrollMessage && (
                <p className={`text-sm ${enrollState === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
                  {enrollMessage}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  onClick={handleEnroll}
                  disabled={enrollState === "capturing" || enrollState === "enrolling"}
                >
                  {enrollState === "idle" ? "Enroll fingerprint" : "Processing..."}
                </Button>
                <fetcher.Form method="post">
                  <input type="hidden" name="intent" value="delete" />
                  <input type="hidden" name="studentId" value={selectedStudent.id} />
                  <Button type="submit" variant="destructive">Remove enrollment</Button>
                </fetcher.Form>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}