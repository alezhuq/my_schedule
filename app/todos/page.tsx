import { redirect } from "next/navigation"
import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { TodosView } from "@/components/todos-view"

async function TodosPageContent() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Parallelize fetching todos and schedules. RLS will ensure each query
  // returns only rows belonging to the current user, so both queries can run concurrently.
  const [todosRes, schedulesRes] = await Promise.all([
    supabase.from("todos").select("*").order("created_at", { ascending: false }),
    supabase.from("schedules").select("*"),
  ])

  const todos = todosRes.data
  const schedules = schedulesRes.data

  return <TodosView initialTodos={todos || []} initialSchedules={schedules || []} userId={user.id} />
}

export default function TodosPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TodosPageContent />
    </Suspense>
  )
}
