"use client"

import { useState } from "react"
import type { ScheduleItem } from "@/components/schedule-view"
import { getRoomFinderUrl } from "@/lib/sfu-api"
import { ExternalLink, Bell } from "lucide-react"
import { LessonDetailDialog } from "@/components/lesson-detail-dialog"

interface WeeklyCalendarProps {
  schedules: ScheduleItem[]
  onRemoveCourse: (id: string) => void
  onUpdateRoom: (
    lessonId: string,
    updates: { room?: string | null; reminder_text?: string | null }
  ) => Promise<void>
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]
const HOURS = Array.from({ length: 14 }, (_, i) => i + 8) // 8 AM to 9 PM

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

export function WeeklyCalendar({ schedules, onRemoveCourse, onUpdateRoom }: WeeklyCalendarProps) {
  const startHour = 8
  const hourHeight = 60 // pixels per hour
  const [selectedLesson, setSelectedLesson] = useState<ScheduleItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleLessonClick = (lesson: ScheduleItem, e: React.MouseEvent) => {
    // Don't open dialog if clicking on the room link
    if ((e.target as HTMLElement).closest("a")) {
      return
    }
    setSelectedLesson(lesson)
    setIsDialogOpen(true)
  }

  return (
    <>
    <div className="overflow-x-auto">
    {/* Allow much smaller minimum width on narrow screens so the calendar can shrink
      (and enable horizontal scrolling). Keep a larger min-width on sm+ devices. */}
    <div className="min-w-[320px] sm:min-w-[600px]">
        {/* Header */}
        <div className="grid grid-cols-[60px_repeat(5,1fr)] border-b">
          <div className="p-2" />
          {DAYS.map((day) => (
            <div key={day} className="p-2 text-center font-medium text-sm text-muted-foreground">
              {day}
            </div>
          ))}
        </div>

        {/* Time Grid */}
        <div className="grid grid-cols-[60px_repeat(5,1fr)] relative">
          {/* Time Labels */}
          <div className="relative">
            {HOURS.map((hour) => (
              <div key={hour} className="h-[60px] border-b text-xs text-muted-foreground pr-2 text-right -mt-2">
                {hour > 12 ? `${hour - 12} PM` : hour === 12 ? "12 PM" : `${hour} AM`}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {DAYS.map((day) => (
            <div key={day} className="relative border-l">
              {HOURS.map((hour) => (
                <div key={hour} className="h-[60px] border-b border-dashed" />
              ))}

              {/* Course Blocks */}
              {schedules
                .filter((s) => s.schedule_days?.includes(day) && s.start_time && s.end_time)
                .map((schedule) => {
                  const startMinutes = timeToMinutes(schedule.start_time!)
                  const endMinutes = timeToMinutes(schedule.end_time!)
                  const top = ((startMinutes - startHour * 60) / 60) * hourHeight
                  const height = ((endMinutes - startMinutes) / 60) * hourHeight

                  const roomCode = schedule.room ? schedule.room.replace(/\s/g, "") : null

                  return (
                    <div
                      key={`${schedule.id}-${day}`}
                      className="absolute left-1 right-1 rounded-lg p-2 text-xs overflow-hidden group cursor-pointer hover:opacity-90 transition-opacity"
                      style={{
                        top: `${top}px`,
                        height: `${height}px`,
                        backgroundColor: schedule.color,
                      }}
                      onClick={(e) => handleLessonClick(schedule, e)}
                    >
                      <div className="font-semibold text-white truncate">
                        {schedule.course_code === "CUSTOM" && schedule.course_number === "0"
                          ? schedule.course_title
                          : `${schedule.course_code.toUpperCase()} ${schedule.course_number}`}
                      </div>
                      {schedule.reminder_text && (
                        <div className="absolute top-1 right-2 flex items-center gap-1">
                          <Bell className="w-3 h-3 text-white/90" />
                        </div>
                      )}
                      {height > 40 && (
                        <div className="text-white/80 truncate flex items-center gap-2">
                          <span>
                            {schedule.lesson_type || (schedule.section && schedule.section !== "0" ? schedule.section.toUpperCase() : "")}
                          </span>
                          {schedule.room && roomCode && (
                            <a
                              href={getRoomFinderUrl(roomCode)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-white/80 hover:text-white flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {schedule.room}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
            </div>
          ))}
        </div>
      </div>
    </div>

    <LessonDetailDialog
      lesson={selectedLesson}
      open={isDialogOpen}
      onOpenChange={setIsDialogOpen}
      onUpdateRoom={onUpdateRoom}
      onDelete={onRemoveCourse}
    />
    </>
  )
}
