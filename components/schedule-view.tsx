"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { WeeklyCalendar } from "@/components/weekly-calendar"
import { CourseSearch } from "@/components/course-search"
import { CourseCard } from "@/components/course-card"
import { Calendar, Plus, LogOut, Search, X, CheckSquare } from "lucide-react"
import CustomScheduleDialog from "@/components/custom-schedule-dialog"
import Link from "next/link"

export interface ScheduleItem {
  id: string
  user_id: string
  course_code: string
  course_number: string
  section: string
  course_title: string
  instructor: string | null
  campus: string | null
  room: string | null
  schedule_days: string[] | null
  start_time: string | null
  end_time: string | null
  term: string
  year: string
  color: string
  section_code: string | null
  lesson_type: string | null
  // Reminder settings for recurring weekly reminders
  // Optional weekly reminder text (e.g., "Quiz every Thursday" or "Online quiz deadline")
  reminder_text?: string | null
}

interface ScheduleViewProps {
  initialSchedules: ScheduleItem[]
  userId: string
}

export function ScheduleView({ initialSchedules, userId }: ScheduleViewProps) {
  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules)
  const [showSearch, setShowSearch] = useState(false)
  const [showCustom, setShowCustom] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  async function handleAddCourse(course: Omit<ScheduleItem, "id" | "user_id">) {
    const { data, error } = await supabase
      .from("schedules")
      .insert({
        ...course,
        user_id: userId,
      })
      .select()
      .single()

    if (!error && data) {
      setSchedules((prev) => [...prev, data])
      // Close search after adding (will be called multiple times if multiple lessons, but that's okay)
      setShowSearch(false)
    }
  }

  async function handleRemoveCourse(id: string) {
    const { error } = await supabase.from("schedules").delete().eq("id", id)

    if (!error) {
      setSchedules((prev) => prev.filter((s) => s.id !== id))
    }
  }

  // Generic lesson update helper: update room and/or reminder settings
  async function handleUpdateRoom(
    lessonId: string,
    updates: { room?: string | null; reminder_text?: string | null }
  ) {
    const payload: Record<string, any> = {}
    if (Object.prototype.hasOwnProperty.call(updates, "room")) payload.room = updates.room || null
    if (Object.prototype.hasOwnProperty.call(updates, "reminder_text"))
      payload.reminder_text = updates.reminder_text ?? null

    const { data, error } = await supabase
      .from("schedules")
      .update(payload)
      .eq("id", lessonId)
      .select()
      .single()

    if (!error && data) {
      setSchedules((prev) => prev.map((s) => (s.id === lessonId ? data : s)))
    } else {
      throw new Error("Failed to update lesson")
    }
  }

  async function handleRemoveCourseGroup(courseKey: string) {
    // Remove all lessons for a course group
    const courseParts = courseKey.split("|")
    const [course_code, course_number, section, term, year] = courseParts

    const { error } = await supabase
      .from("schedules")
      .delete()
      .eq("course_code", course_code)
      .eq("course_number", course_number)
      .eq("section", section)
      .eq("term", term)
      .eq("year", year)
      .eq("user_id", userId)

    if (!error) {
      setSchedules((prev) =>
        prev.filter(
          (s) =>
            !(
              s.course_code === course_code &&
              s.course_number === course_number &&
              s.section === section &&
              s.term === term &&
              s.year === year
            )
        )
      )
    }
  }

  // Group schedules by course (course_code + course_number + section + term + year)
  function groupSchedulesByCourse(schedules: ScheduleItem[]): Map<string, ScheduleItem[]> {
    const grouped = new Map<string, ScheduleItem[]>()
    
    schedules.forEach((schedule) => {
      const key = `${schedule.course_code}|${schedule.course_number}|${schedule.section}|${schedule.term}|${schedule.year}`
      if (!grouped.has(key)) {
        grouped.set(key, [])
      }
      grouped.get(key)!.push(schedule)
    })
    
    return grouped
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-3 flex items-center">
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Calendar className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="hidden sm:inline text-lg font-semibold">SFU Scheduler</span>
          </Link>

          {/* Buttons group: absolutely positioned to the right edge of the viewport */}
          <div className="absolute right-4 top-3 flex items-center gap-2 z-20">
            <Link href="/todos">
              <Button variant="outline" className="gap-2">
                <CheckSquare className="w-4 h-4" />
                <span className="hidden sm:inline">Todos</span>
              </Button>
            </Link>

            <Button onClick={() => setShowSearch(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Course</span>
            </Button>

            <Button onClick={() => setShowCustom(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Custom</span>
            </Button>

            <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-[1fr_320px] gap-6">
          {/* Calendar */}
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-lg font-semibold mb-4">Weekly Schedule</h2>
            <WeeklyCalendar
              schedules={schedules}
              onRemoveCourse={handleRemoveCourse}
              onUpdateRoom={handleUpdateRoom}
            />
          </div>

          {/* Course List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                My Courses ({groupSchedulesByCourse(schedules).size})
              </h2>
            </div>
            {schedules.length === 0 ? (
              <div className="rounded-2xl border bg-card p-8 text-center">
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Search className="w-5 h-5 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-sm">
                  No courses added yet. Click "Add Course" to search and add your classes.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {Array.from(groupSchedulesByCourse(schedules).entries()).map(([courseKey, courseSchedules]) => (
                  <CourseCard
                    key={courseKey}
                    schedules={courseSchedules}
                    onRemove={() => handleRemoveCourseGroup(courseKey)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Course Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-start justify-center pt-20 p-4">
          <div className="w-full max-w-2xl rounded-2xl border bg-card shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Search Courses</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowSearch(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            <CourseSearch onAddCourse={handleAddCourse} existingSchedules={schedules} />
          </div>
        </div>
      )}

      {/* Custom Schedule Modal */}
      {showCustom && (
        <CustomScheduleDialog
          open={showCustom}
          onOpenChange={setShowCustom}
          userId={userId}
          onCreate={(item) => setSchedules((prev) => [...prev, item])}
        />
      )}
    </div>
  )
}
