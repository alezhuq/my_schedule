"use client"

import { useState, useEffect } from "react"
import type { ScheduleItem } from "@/components/schedule-view"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin, Clock, User, BookOpen, Calendar } from "lucide-react"
import { getRoomFinderUrl } from "@/lib/sfu-api"
import { ExternalLink } from "lucide-react"

interface LessonDetailDialogProps {
  lesson: ScheduleItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdateRoom: (
    lessonId: string,
    updates: { room?: string | null; reminder_text?: string | null }
  ) => Promise<void>
  onDelete: (lessonId: string) => Promise<void> | void
}

export function LessonDetailDialog({
  lesson,
  open,
  onOpenChange,
  onUpdateRoom,
  onDelete,
}: LessonDetailDialogProps) {
  const [roomValue, setRoomValue] = useState(lesson?.room || "")
  const [reminderText, setReminderText] = useState<string | null>(lesson?.reminder_text ?? null)
  const [isSaving, setIsSaving] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Update room value when lesson changes
  useEffect(() => {
    if (lesson) {
      setRoomValue(lesson.room || "")
      setReminderText(lesson.reminder_text ?? null)
    }
  }, [lesson])

  const handleSave = async () => {
    if (!lesson) return

    setIsSaving(true)
    try {
      await onUpdateRoom(lesson.id, {
        room: roomValue || null,
        reminder_text: reminderText && reminderText.trim() !== "" ? reminderText.trim() : null,
      })
      onOpenChange(false)
    } catch (error) {
      console.error("Failed to update room:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!lesson) return
    setIsDeleting(true)
    try {
      // Support both sync and async parent handlers
      await Promise.resolve(onDelete(lesson.id))
      onOpenChange(false)
    } catch (err) {
      console.error("Failed to delete lesson:", err)
      alert("Failed to delete lesson")
    } finally {
      setIsDeleting(false)
    }
  }

  if (!lesson) return null

  const roomCode = lesson.room ? lesson.room.replace(/\s/g, "") : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* Make dialog adaptive on small screens: use almost-fullscreen width, limit height and
          allow internal scrolling so the dialog fits on phones without overflowing. */}
    {/* Improve layout for tablets (iPad Mini) by allowing a wider dialog at md breakpoint
      while preserving the mobile full-width behavior and vertical scrolling. */}
    <DialogContent className="max-w-[calc(100vw-1.5rem)] md:max-w-[720px] max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 md:p-8">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {lesson.course_code === "CUSTOM" && lesson.course_number === "0"
              ? lesson.course_title
              : `${lesson.course_code.toUpperCase()} ${lesson.course_number}`}
          </DialogTitle>
          <DialogDescription>{lesson.course_title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Lesson Type */}
          <div className="flex items-center gap-3">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">Lesson Type</div>
              <div className="text-sm text-muted-foreground">
                {lesson.lesson_type || (lesson.section && lesson.section !== "0" ? lesson.section.toUpperCase() : "")}
              </div>
            </div>
          </div>

          {/* Section */}
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">Section</div>
                <div className="text-sm text-muted-foreground">
                  {lesson.section && lesson.section !== "0" ? lesson.section.toUpperCase() : ""}
                  {lesson.section_code && ` (${lesson.section_code})`}
                </div>
            </div>
          </div>

          {/* Schedule */}
          {lesson.schedule_days && lesson.start_time && lesson.end_time && (
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">Schedule</div>
                <div className="text-sm text-muted-foreground">
                  {lesson.schedule_days.join(", ")} {lesson.start_time.slice(0, 5)} -{" "}
                  {lesson.end_time.slice(0, 5)}
                </div>
              </div>
            </div>
          )}

          {/* Instructor */}
          {lesson.instructor && (
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">Instructor</div>
                <div className="text-sm text-muted-foreground">{lesson.instructor}</div>
              </div>
            </div>
          )}

          {/* Campus */}
          {lesson.campus && (
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">Campus</div>
                <div className="text-sm text-muted-foreground">{lesson.campus}</div>
              </div>
            </div>
          )}

          {/* Term & Year */}
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">Term</div>
              <div className="text-sm text-muted-foreground">
                {lesson.term} {lesson.year}
              </div>
            </div>
          </div>

          {/* Room Input */}
          <div className="space-y-2">
            <Label htmlFor="room">Classroom</Label>
            <div className="flex gap-2">
              <Input
                id="room"
                value={roomValue}
                onChange={(e) => setRoomValue(e.target.value)}
                placeholder="e.g., AQ 3001"
                className="flex-1"
              />
              {roomCode && (
                <Button
                  variant="outline"
                  size="icon"
                  asChild
                  onClick={(e) => e.stopPropagation()}
                >
                  <a
                    href={getRoomFinderUrl(roomCode)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Enter the classroom location (e.g., building code and room number)
            </p>
          </div>

          {/* Reminder Text */}
          <div className="space-y-2">
            <Label htmlFor="reminder_text">Weekly Reminder</Label>
            <Input
              id="reminder_text"
              value={reminderText ?? ""}
              onChange={(e) => setReminderText(e.target.value || null)}
              placeholder="e.g., Quiz every Thursday or Online quiz deadline"
            />
            <p className="text-xs text-muted-foreground">Enter a short reminder that repeats weekly for this lesson (optional).</p>
          </div>
        </div>

        {/* Delete confirmation panel (shown when user clicks Delete) */}
        {showConfirmDelete && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive text-sm text-destructive flex items-center justify-between">
            <div>Are you sure you want to delete this lesson? This cannot be undone.</div>
            <div className="flex items-center gap-2">
              <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
              <Button variant="outline" onClick={() => setShowConfirmDelete(false)} disabled={isDeleting}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="destructive" onClick={() => setShowConfirmDelete(true)}>
              Delete
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
