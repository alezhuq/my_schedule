"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar, Plus, Trash2, LogOut, ArrowLeft, BookOpen } from "lucide-react"
import Link from "next/link"
import type { ScheduleItem } from "@/components/schedule-view"
import {  DatePicker } from "./ui/date-picker" 

export interface TodoItem {
  id: string
  user_id: string
  course_code: string
  course_number: string
  section: string | null
  term: string
  year: string
  title: string
  // optional ISO timestamp string or null
  deadline?: string | null
  completed: boolean
  created_at: string
  updated_at: string
}

interface TodosViewProps {
  initialTodos: TodoItem[]
  initialSchedules: ScheduleItem[]
  userId: string
}

export function TodosView({ initialTodos, initialSchedules, userId }: TodosViewProps) {
  const [todos, setTodos] = useState<TodoItem[]>(initialTodos)
  const [schedules, setSchedules] = useState<ScheduleItem[]>(initialSchedules)
  const searchParams = useSearchParams()
  const courseFromUrl = searchParams.get("course")
  const [selectedCourse, setSelectedCourse] = useState<string | null>(courseFromUrl)
  const [newTodoTitle, setNewTodoTitle] = useState("")
  const [newTodoDeadline, setNewTodoDeadline] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  // Update selected course when URL param changes
  useEffect(() => {
    if (courseFromUrl) {
      setSelectedCourse(courseFromUrl)
    }
  }, [courseFromUrl])

  // Group schedules by COURSE (course_code + course_number + term + year)
  const coursesMap = new Map<string, ScheduleItem[]>()
  schedules.forEach((schedule) => {
    const key = `${schedule.course_code}|${schedule.course_number}|${schedule.term}|${schedule.year}`
    if (!coursesMap.has(key)) {
      coursesMap.set(key, [])
    }
    coursesMap.get(key)!.push(schedule)
  })

  // Get unique courses
  const courses = Array.from(coursesMap.entries()).map(([key, schedules]) => {
    const first = schedules[0]
    return {
      key,
      course_code: first.course_code,
      course_number: first.course_number,
      term: first.term,
      year: first.year,
      course_title: first.course_title,
      color: first.color,
    }
  })

  // Filter todos by selected course
  const filteredTodos = selectedCourse
    ? todos.filter(
        (todo) =>
          todo.course_code === selectedCourse.split("|")[0] &&
          todo.course_number === selectedCourse.split("|")[1] &&
          todo.term === selectedCourse.split("|")[2] &&
          todo.year === selectedCourse.split("|")[3]
      )
    : todos

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  async function handleAddTodo() {
    if (!newTodoTitle.trim() || !selectedCourse) return

    const [course_code, course_number, term, year] = selectedCourse.split("|")

    // normalize deadline value to ISO string (or null)
    const deadlineValue = newTodoDeadline ? new Date(newTodoDeadline).toISOString() : null

    const { data, error } = await supabase
      .from("todos")
      .insert({
        user_id: userId,
        course_code,
        course_number,
        term,
        year,
        title: newTodoTitle.trim(),
        deadline: deadlineValue,
        completed: false,
      })
      .select()
      .single()

    if (!error && data) {
      setTodos((prev) => [data, ...prev])
      setNewTodoTitle("")
      setNewTodoDeadline(null)
    }
  }

  async function handleToggleTodo(todoId: string, completed: boolean) {
    const { error } = await supabase
      .from("todos")
      .update({ completed: !completed, updated_at: new Date().toISOString() })
      .eq("id", todoId)

    if (!error) {
      setTodos((prev) =>
        prev.map((todo) => (todo.id === todoId ? { ...todo, completed: !completed } : todo))
      )
    }
  }

  async function handleDeleteTodo(todoId: string) {
    const { error } = await supabase.from("todos").delete().eq("id", todoId)

    if (!error) {
      setTodos((prev) => prev.filter((todo) => todo.id !== todoId))
    }
  }

  function getCourseKey(todo: TodoItem): string {
    return `${todo.course_code}|${todo.course_number}|${todo.term}|${todo.year}`
  }

  function getCourseInfo(todo: TodoItem) {
    const key = getCourseKey(todo)
    const courseSchedules = coursesMap.get(key)
    return courseSchedules?.[0]
  }

  const completedCount = filteredTodos.filter((t) => t.completed).length
  const totalCount = filteredTodos.length

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/schedule" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <Calendar className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">SFU Scheduler</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/schedule">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Schedule
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-semibold mb-6">Todo List</h1>

          {/* Course Filter */}
          <div className="mb-6">
            <label className="text-sm font-medium mb-2 block">Filter by Course</label>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCourse === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCourse(null)}
              >
                All Courses
              </Button>
              {courses.map((course) => {
                const key = course.key
                return (
                  <Button
                    key={key}
                    variant={selectedCourse === key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCourse(key)}
                    className="gap-2"
                  >
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: course.color }}
                    />
                    {course.course_code === "CUSTOM" && course.course_number === "0"
                      ? course.course_title
                      : `${course.course_code.toUpperCase()} ${course.course_number}`}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Add Todo */}
          {selectedCourse && (
            <div className="mb-6 p-4 rounded-xl border bg-card">
              <div className="flex gap-2">
                <Input
                  value={newTodoTitle}
                  onChange={(e) => setNewTodoTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleAddTodo()
                    }
                  }}
                  placeholder="Add a new todo item..."
                />
                <div className="flex items-center gap-2">
                  <DatePicker
                    value={newTodoDeadline ? new Date(newTodoDeadline) : undefined}
                    onChange={(date) => setNewTodoDeadline(date ? date.toISOString() : null)}
                    isTimeAdded={true}
                    label="Deadline (optional)"
                  />
                  {/* <Input
                    type="datetime-local"
                    value={newTodoDeadline ?? ""}
                    onChange={(e) => setNewTodoDeadline(e.target.value || null)}
                    className="w-[220px]"
                    placeholder="Deadline (optional)"
                  /> */}
                  {newTodoDeadline && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setNewTodoDeadline(null)}
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <Button onClick={handleAddTodo} disabled={!newTodoTitle.trim() || loading}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>
            </div>
          )}

          {/* Todo List */}
          <div className="rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {selectedCourse
                  ? (() => {
                      const course = courses.find((c) => c.key === selectedCourse)
                      if (!course) return "Todos"
                      return course.course_code === "CUSTOM" && course.course_number === "0"
                        ? course.course_title
                        : `${course.course_code.toUpperCase()} ${course.course_number}`
                    })()
                  : "All Todos"}
              </h2>
              {totalCount > 0 && (
                <span className="text-sm text-muted-foreground">
                  {completedCount} of {totalCount} completed
                </span>
              )}
            </div>

            {filteredTodos.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {selectedCourse ? "No todos for this course yet." : "No todos yet. Select a course to add todos."}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredTodos.map((todo) => {
                  const courseInfo = getCourseInfo(todo)
                  return (
                    <div
                      key={todo.id}
                      className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        checked={todo.completed}
                        onCheckedChange={() => handleToggleTodo(todo.id, todo.completed)}
                      />
                      <div className="flex-1">
                        <span
                          className={`text-sm ${
                            todo.completed
                              ? "line-through text-muted-foreground"
                              : "text-foreground"
                          }`}
                        >
                          {todo.title}
                        </span>
                          {todo.deadline && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Due: {new Date(todo.deadline).toLocaleString()}
                            </div>
                          )}
                        {!selectedCourse && courseInfo && (
                          <div className="flex items-center gap-2 mt-1">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: courseInfo.color }}
                            />
                            <Link
                              href={`/todos?course=${encodeURIComponent(
                                `${courseInfo.course_code}|${courseInfo.course_number}|${courseInfo.term}|${courseInfo.year}`,
                              )}`}
                              className="text-xs text-muted-foreground hover:text-primary transition-colors"
                            >
                              {courseInfo.course_code === "CUSTOM" && courseInfo.course_number === "0"
                                ? `${courseInfo.course_title} (${courseInfo.term} ${courseInfo.year})`
                                : `${courseInfo.course_code.toUpperCase()} ${courseInfo.course_number} (${courseInfo.term} ${courseInfo.year})`}
                            </Link>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDeleteTodo(todo.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
