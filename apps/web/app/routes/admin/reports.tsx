import { useLoaderData } from "react-router"
import type { LoaderFunctionArgs } from "react-router"
import { requireAuth } from "~/lib/session"
import { sessionsApi } from "~/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@sas/ui/card"
import { Badge } from "@sas/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@sas/ui/table"
import { Link } from "react-router"
import { Button } from "@sas/ui/button"

export async function loader({ request }: LoaderFunctionArgs) {
  const auth = await requireAuth(request)
  const sessions = await sessionsApi.list()
  return { auth, sessions }
}

export default function ReportsPage() {
  const { sessions } = useLoaderData<typeof loader>()

  const totalRecords = sessions.reduce((sum, s) => sum + s.recordCount, 0)
  const closedSessions = sessions.filter((s) => s.status === "closed")
  const openSessions = sessions.filter((s) => s.status === "open")

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="border-b bg-background px-6 py-4">
        <h1 className="text-lg font-semibold">Attendance Reports</h1>
        <p className="text-sm text-muted-foreground">Overview of all sessions</p>
      </header>

      <main className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total sessions", value: sessions.length },
            { label: "Active sessions", value: openSessions.length },
            { label: "Total records", value: totalRecords },
          ].map(({ label, value }) => (
            <Card key={label}>
              <CardContent className="pt-4">
                <div className="text-3xl font-bold">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sessions table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Records</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                      No sessions yet
                    </TableCell>
                  </TableRow>
                )}
                {sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>
                      <p className="font-medium">{session.module.name}</p>
                      <p className="text-xs text-muted-foreground">{session.module.code}</p>
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(session.startedAt).toLocaleDateString("en-GB", {
                        day: "numeric", month: "short", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={session.status === "open" ? "default" : "secondary"}>
                        {session.status === "open" ? "Active" : "Closed"}
                      </Badge>
                    </TableCell>
                    <TableCell>{session.recordCount}</TableCell>
                    <TableCell>
                      <Button asChild variant="outline" size="sm">
                        <Link to={`/sessions/${session.id}`}>View</Link>
                      </Button>
                    </TableCell>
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