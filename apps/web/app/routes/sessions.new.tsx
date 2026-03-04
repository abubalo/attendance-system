import { Form, redirect, useLoaderData, useActionData, useNavigation } from "react-router"
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router"
import { requireAuth } from "~/lib/session"
import { modulesApi, sessionsApi } from "~/lib/api-client"
import { Button } from "@sas/ui/button"
import { Label } from "@sas/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@sas/ui/select"
import { Textarea } from "@sas/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@sas/ui/card"

export async function loader({ request }: LoaderFunctionArgs) {
  const auth = await requireAuth(request)
  const modules = await modulesApi.byLecturer(auth.lecturerId)
  return { auth, modules }
}

export async function action({ request }: ActionFunctionArgs) {
  const auth = await requireAuth(request)
  const formData = await request.formData()
  const moduleId = formData.get("moduleId") as string
  const notes = formData.get("notes") as string | null

  if (!moduleId) {
    return { error: "Please select a module" }
  }

  const session = await sessionsApi.start({ moduleId, notes: notes || undefined })
  return redirect(`/sessions/${session.id}`)
}

export default function NewSessionPage() {
  const { modules } = useLoaderData<typeof loader>()
  const actionData = useActionData<typeof action>()
  const navigation = useNavigation()
  const isSubmitting = navigation.state === "submitting"

  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Start Attendance Session</CardTitle>
          <CardDescription>Select a module to begin marking attendance</CardDescription>
        </CardHeader>
        <CardContent>
          <Form method="post" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="moduleId">Module</Label>
              <Select name="moduleId" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a module..." />
                </SelectTrigger>
                <SelectContent>
                  {modules.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.code} — {m.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="e.g. Guest lecture, makeup class..."
                rows={2}
              />
            </div>
            {actionData?.error && (
              <p className="text-sm text-destructive">{actionData.error}</p>
            )}
            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => history.back()}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Starting..." : "Start session"}
              </Button>
            </div>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}