import { useLoaderData, useFetcher } from "react-router"
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router"
import { useState } from "react"
import { requireAuth } from "~/lib/session"
import { sessionsApi, attendanceApi, biometricApi, studentsApi } from "~/lib/api-client"
import { scannerClient } from "~/lib/scanner-client"
import { Button } from "@sas/ui/button"
import { Badge } from "@sas/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@sas/ui/card"
import { Input } from "@sas/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@sas/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@sas/ui/tabs"
import type { AttendanceReport, StudentSummary } from "@sas/types"

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAuth(request)
  const report = await sessionsApi.get(params.sessionId!)
  return { report }
}

export async function action({ request, params }: ActionFunctionArgs) {
  const auth = await requireAuth(request)
  const formData = await request.formData()
  const intent = formData.get("intent") as string

  if (intent === "close") {
    await sessionsApi.close(params.sessionId!)
    return { ok: true }
  }

  if (intent === "manual-checkin") {
    const studentId = formData.get("studentId") as string
    await attendanceApi.checkInManual({ sessionId: params.sessionId!, studentId })
    return { ok: true }
  }

  if (intent === "checkout") {
    const studentId = formData.get("studentId") as string
    await attendanceApi.checkOut({ sessionId: params.sessionId!, studentId })
    return { ok: true }
  }

  return { error: "Unknown intent" }
}

export default function SessionPage() {
  const { report } = useLoaderData<typeof loader>()
  const fetcher = useFetcher()
  const isOpen = report.session.endedAt === null

  const [scanState, setScanState] = useState<"idle" | "scanning" | "success" | "failed">("idle")
  const [scanMessage, setScanMessage] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<StudentSummary[]>([])

  // Fingerprint flow — orchestrated client-side
  const handleFingerprintScan = async () => {
    setScanState("scanning")
    setScanMessage("Place finger on scanner...")

    try {
      // 1. Capture
      const capture = await scannerClient.capture()
      if (capture.status !== "success" || !capture.captureToken) {
        setScanState("failed")
        setScanMessage(capture.message ?? "Scan failed. Try again.")
        return
      }

      setScanMessage("Matching fingerprint...")

      // 2. Fetch candidates scoped to this session's module
      const candidates = await biometricApi.candidates(report.session.id)

      if (candidates.length === 0) {
        setScanState("failed")
        setScanMessage("No enrolled students found for this module.")
        return
      }

      // 3. Verify against candidates
      const match = await scannerClient.verify(capture.captureToken, candidates)

      if (match.status !== "success" || !match.studentId) {
        setScanState("failed")
        setScanMessage("No match found. Use manual check-in.")
        return
      }

      // 4. Record check-in via API
      await attendanceApi.checkInFingerprint({
        sessionId: report.session.id,
        studentId: match.studentId,
        confidenceScore: match.confidenceScore!,
      })

      setScanState("success")
      setScanMessage(`Matched! Confidence: ${match.confidenceScore}%`)

      // Refresh the page data
      fetcher.load(`/sessions/${report.session.id}`)

      // Reset after 3 seconds
      setTimeout(() => { setScanState("idle"); setScanMessage(null) }, 3000)

    } catch (err) {
      setScanState("failed")
      setScanMessage(err instanceof Error ? err.message : "Unexpected error")
    }
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    if (query.length < 2) { setSearchResults([]); return }
    const results = await studentsApi.search(query)
    setSearchResults(results)
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">{report.session.module.name}</h1>
          <p className="text-sm text-muted-foreground">
            {report.session.module.code} •{" "}
            {new Date(report.session.startedAt).toLocaleDateString("en-GB", {
              weekday: "long", day: "numeric", month: "long",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={isOpen ? "default" : "secondary"}>
            {isOpen ? "Active" : "Closed"}
          </Badge>
          {isOpen && (
            <fetcher.Form method="post">
              <input type="hidden" name="intent" value="close" />
              <Button variant="outline" size="sm" type="submit">Close session</Button>
            </fetcher.Form>
          )}
          <Button variant="ghost" size="sm" onClick={() => history.back()}>← Back</Button>
        </div>
      </header>

      <main className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total", value: report.summary.total },
            { label: "Fingerprint", value: report.summary.byFingerprint },
            { label: "Manual", value: report.summary.byManual },
            { label: "Checked out", value: report.summary.checkedOut },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="pt-4">
                <div className="text-2xl font-bold">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {isOpen && (
          <Tabs defaultValue="fingerprint">
            <TabsList>
              <TabsTrigger value="fingerprint">Fingerprint</TabsTrigger>
              <TabsTrigger value="manual">Manual</TabsTrigger>
            </TabsList>

            <TabsContent value="fingerprint" className="mt-4">
              <Card>
                <CardContent className="py-8 flex flex-col items-center gap-4">
                  <div className={`
                    w-24 h-24 rounded-full border-4 flex items-center justify-center text-4xl
                    ${scanState === "idle" ? "border-muted" : ""}
                    ${scanState === "scanning" ? "border-primary animate-pulse" : ""}
                    ${scanState === "success" ? "border-green-500" : ""}
                    ${scanState === "failed" ? "border-destructive" : ""}
                  `}>
                    {scanState === "idle" && "👆"}
                    {scanState === "scanning" && "⏳"}
                    {scanState === "success" && "✅"}
                    {scanState === "failed" && "❌"}
                  </div>
                  {scanMessage && (
                    <p className={`text-sm ${scanState === "failed" ? "text-destructive" : "text-muted-foreground"}`}>
                      {scanMessage}
                    </p>
                  )}
                  <Button
                    onClick={handleFingerprintScan}
                    disabled={scanState === "scanning"}
                    size="lg"
                  >
                    {scanState === "scanning" ? "Scanning..." : "Scan fingerprint"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="manual" className="mt-4">
              <Card>
                <CardContent className="py-4 space-y-3">
                  <Input
                    placeholder="Search by name or student number..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                  {searchResults.length > 0 && (
                    <div className="border rounded-md divide-y">
                      {searchResults.map((student) => (
                        <div key={student.id} className="flex items-center justify-between px-3 py-2">
                          <div>
                            <p className="text-sm font-medium">{student.name}</p>
                            <p className="text-xs text-muted-foreground">{student.studentNumber}</p>
                          </div>
                          <fetcher.Form method="post">
                            <input type="hidden" name="intent" value="manual-checkin" />
                            <input type="hidden" name="studentId" value={student.id} />
                            <Button size="sm" type="submit">Check in</Button>
                          </fetcher.Form>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* Attendance Records */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Attendance Records</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Student No.</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Checked In</TableHead>
                  <TableHead>Checked Out</TableHead>
                  {isOpen && <TableHead />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.records.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-6">
                      No records yet
                    </TableCell>
                  </TableRow>
                )}
                {report.records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.student.name}</TableCell>
                    <TableCell className="text-muted-foreground">{record.student.studentNumber}</TableCell>
                    <TableCell>
                      <Badge variant={record.method === "fingerprint" ? "default" : "secondary"}>
                        {record.method}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(record.checkedInAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {record.checkedOutAt
                        ? new Date(record.checkedOutAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
                        : "—"}
                    </TableCell>
                    {isOpen && (
                      <TableCell>
                        {!record.checkedOutAt && (
                          <fetcher.Form method="post">
                            <input type="hidden" name="intent" value="checkout" />
                            <input type="hidden" name="studentId" value={record.studentId} />
                            <Button size="sm" variant="outline" type="submit">Check out</Button>
                          </fetcher.Form>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}