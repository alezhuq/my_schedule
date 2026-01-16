import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ScheduleView } from "@/components/schedule-view"

export default async function SchedulePage() {
  const supabase = await createClient()

  // Parallelize fetching the current user and the user's schedules.
  // RLS on the schedules table ensures the schedules query returns only the
  // current user's rows when executed with the server client, so we don't need
  // to pass user.id into the query and can run both requests concurrently.
  const [userRes, schedulesRes] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("schedules").select("*").order("created_at", { ascending: false }),
  ])

  const { data: { user } } = userRes

  if (!user) {
    redirect("/auth/login")
  }

  const schedules = schedulesRes.data

  return <ScheduleView initialSchedules={schedules || []} userId={user.id} />
}
