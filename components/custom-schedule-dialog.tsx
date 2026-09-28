"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import type { ScheduleItem } from "@/components/schedule-view"

interface CustomScheduleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
  onCreate: (item: ScheduleItem) => void
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]

export function CustomScheduleDialog({ open, onOpenChange, userId, onCreate }: CustomScheduleDialogProps) {
  const [title, setTitle] = useState("")
  const [selectedDays, setSelectedDays] = useState<string[]>([])
  const [startTime, setStartTime] = useState("08:00")
  const [endTime, setEndTime] = useState("09:00")
  const [color, setColor] = useState("#3b82f6")
  const [room, setRoom] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [year, setYear] = useState(new Date().getFullYear().toString())

  useEffect(() => {
    if (!open) {
      // reset form when closed
      setTitle("")
      setSelectedDays([])
      setStartTime("08:00")
      setEndTime("09:00")
      setColor("#3b82f6")
      setRoom("")
      setIsSaving(false)
    }
  }, [open])

  function toggleDay(day: string) {
    setSelectedDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]))
  }

  async function handleSave() {
    if (selectedDays.length === 0) return alert("Please select at least one day")
    if (!title.trim()) return alert("Please enter a title")
    if (startTime >= endTime) return alert("Start time must be before end time")

    setIsSaving(true)
    const supabase = createClient()

    try {
      const { data, error } = await supabase
        .from("schedules")
        .insert([
          {
            user_id: userId,
            course_code: "CUSTOM",
            course_number: "0",
            section: "0",
            course_title: title.trim(),
            instructor: null,
            campus: null,
            room: room || null,
            schedule_days: selectedDays,
            start_time: startTime,
            end_time: endTime,
            term: "custom",
            year: year,
            color,
          },
        ])
        .select()
        .single()

      if (error) throw error
      if (data) {
        onCreate(data as ScheduleItem)
        onOpenChange(false)
      }
    } catch (err) {
      console.error("Failed to create custom schedule", err)
      alert("Failed to create schedule")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100vw-1.5rem)] md:max-w-[720px] max-h-[90vh] overflow-y-auto rounded-2xl p-4 sm:p-6 md:p-8">
        <DialogHeader>
          <DialogTitle>Create Custom Schedule</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="custom-title">Title</Label>
            <Input id="custom-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Study Group" />
          </div>

          <div>
            <Label>Days</Label>
            <div className="flex gap-2 mt-2">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1 rounded-md border ${selectedDays.includes(day) ? "bg-primary text-primary-foreground" : "bg-card"}`}>
                  {day}
                </button>
              ))}
            </div>
          </div>

            
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Start</Label>
              <Input id="time-picker" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <Label>End</Label>
              <Input id="time-picker" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 items-end">
            <div>
              <Label htmlFor="color">Color</Label>
              <Input id="color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 p-1" />
            </div>
            <div>
              <Label htmlFor="room">Room (optional)</Label>
              <Input id="room" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="e.g., AQ 3001" />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CustomScheduleDialog
