"use client"

import { useState } from "react"
import type { ScheduleItem } from "@/components/schedule-view"
import { Button } from "@/components/ui/button"
import { getRoomFinderUrl } from "@/lib/sfu-api"
import { MapPin, Clock, User, Trash2, ExternalLink, CheckSquare } from "lucide-react"
import Link from "next/link"

interface CourseCardProps {
  schedules: ScheduleItem[]
  // allow async or sync removal handlers
  onRemove: () => Promise<void> | void
}

export function CourseCard({ schedules, onRemove }: CourseCardProps) {
  // Use the first schedule for course info (all should be the same)
  const firstSchedule = schedules[0]
  if (!firstSchedule) return null

  // Group lessons by type
  const lessonsByType = schedules.reduce((acc, schedule) => {
    const type = schedule.lesson_type || "LEC"
    if (!acc[type]) {
      acc[type] = []
    }
    acc[type].push(schedule)
    return acc
  }, {} as Record<string, ScheduleItem[]>)

  // Sort lesson types: Lecture, Tutorial, Lab
  const lessonTypeOrder = ["LEC", "TUT", "LAB"]
  const sortedTypes = Object.keys(lessonsByType).sort((a, b) => {
    const indexA = lessonTypeOrder.indexOf(a)
    const indexB = lessonTypeOrder.indexOf(b)
    if (indexA === -1 && indexB === -1) return a.localeCompare(b)
    if (indexA === -1) return 1
    if (indexB === -1) return -1
    return indexA - indexB
  })

  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="h-2" style={{ backgroundColor: firstSchedule.color }} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold">
              {firstSchedule.course_code === "CUSTOM" && firstSchedule.course_number === "0"
                ? firstSchedule.course_title
                : `${firstSchedule.course_code.toUpperCase()} ${firstSchedule.course_number}`}
            </h3>
            <p className="text-sm text-muted-foreground">{firstSchedule.course_title}</p>
          </div>
          {/* Delete flow: show trash icon -> show inline confirmation */}
          {!showConfirmDelete ? (
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive shrink-0"
              onClick={() => setShowConfirmDelete(true)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={async () => {
                  setIsDeleting(true)
                  try {
                    await Promise.resolve(onRemove())
                  } finally {
                    setIsDeleting(false)
                  }
                }}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowConfirmDelete(false)} disabled={isDeleting}>
                Cancel
              </Button>
            </div>
          )}
        </div>

        <div className="mt-3 space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground">{firstSchedule.section && firstSchedule.section !== "0" ? firstSchedule.section.toUpperCase() : ""}</span>
            <span className="text-xs bg-muted px-2 py-0.5 rounded">
              {firstSchedule.term} {firstSchedule.year}
            </span>
          </div>

          {firstSchedule.instructor && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <User className="w-3.5 h-3.5" />
              {firstSchedule.instructor}
            </div>
          )}

          {/* Todo Link */}
          <Link
            href={`/todos?course=${encodeURIComponent(`${firstSchedule.course_code}|${firstSchedule.course_number}|${firstSchedule.term}|${firstSchedule.year}`)}`}
            className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            View Todos
          </Link>

          {/* Display lessons grouped by type */}
          {sortedTypes.map((lessonType) => {
            const lessons = lessonsByType[lessonType]
            return (
              <div key={lessonType} className="space-y-1.5 pl-4 border-l-2" style={{ borderColor: firstSchedule.color }}>
                <div className="font-medium text-foreground text-xs uppercase">{lessonType}</div>
                {lessons.map((schedule, idx) => {
                  const roomCode = schedule.room ? schedule.room.replace(/\s/g, "") : null
                  return (
                    <div key={schedule.id || idx} className="space-y-1 text-muted-foreground">
                      {schedule.schedule_days && schedule.start_time && schedule.end_time && (
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {schedule.schedule_days.join(", ")} {schedule.start_time.slice(0, 5)}-{schedule.end_time.slice(0, 5)}
                        </div>
                      )}
                      {schedule.room && roomCode && (
                        <a
                          href={getRoomFinderUrl(roomCode)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 hover:text-primary transition-colors"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          {schedule.room}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
