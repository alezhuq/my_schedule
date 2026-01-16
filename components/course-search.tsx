"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  getDepartments,
  getCourseNumbers,
  getCourseSections,
  getCourseOutline,
  parseDays,
  getLessonType,
  type CourseSection,
} from "@/lib/sfu-api"
import type { ScheduleItem } from "@/components/schedule-view"
import { Loader2, Plus, MapPin, Clock, User } from "lucide-react"

interface CourseSearchProps {
  onAddCourse: (course: Omit<ScheduleItem, "id" | "user_id">) => void
  existingSchedules?: ScheduleItem[]
}

const COLORS = [
  "#3b82f6", // blue
  "#ef4444", // red
  "#22c55e", // green
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
]

export function CourseSearch({ onAddCourse }: CourseSearchProps) {
  const [year] = useState("2026")
  const [term, setTerm] = useState("spring")
  const [dept, setDept] = useState("")
  const [courseNumber, setCourseNumber] = useState("")
  const [section, setSection] = useState("")

  const [departments, setDepartments] = useState<CourseSection[]>([])
  const [courseNumbers, setCourseNumbers] = useState<CourseSection[]>([])
  const [sections, setSections] = useState<CourseSection[]>([])

  const [loading, setLoading] = useState(false)
  const [loadingOutline, setLoadingOutline] = useState(false)
  const [selectedOutline, setSelectedOutline] = useState<any>(null)
  const [selectedLessons, setSelectedLessons] = useState<Set<number>>(new Set([0]))

  async function handleTermChange(value: string) {
    setTerm(value)
    setDept("")
    setCourseNumber("")
    setSection("")
    setCourseNumbers([])
    setSections([])
    setSelectedOutline(null)
    setSelectedLessons(new Set([0]))

    setLoading(true)
    try {
      const data = await getDepartments(year, value)
      setDepartments(data)
    } catch {
      setDepartments([])
    }
    setLoading(false)
  }

  async function handleDeptChange(value: string) {
    setDept(value)
    setCourseNumber("")
    setSection("")
    setSections([])
    setSelectedOutline(null)
    setSelectedLessons(new Set([0]))

    setLoading(true)
    try {
      const data = await getCourseNumbers(year, term, value)
      setCourseNumbers(data)
    } catch {
      setCourseNumbers([])
    }
    setLoading(false)
  }

  async function handleCourseNumberChange(value: string) {
    setCourseNumber(value)
    setSection("")
    setSelectedOutline(null)
    setSelectedLessons(new Set([0]))

    setLoading(true)
    try {
      const data = await getCourseSections(year, term, dept, value)
      setSections(data)
    } catch {
      setSections([])
    }
    setLoading(false)
  }

  async function handleSectionChange(value: string) {
    setSection(value)
    setLoadingOutline(true)
    try {
      const outline = await getCourseOutline(year, term, dept, courseNumber, value)
      setSelectedOutline(outline)
      // Select all lessons by default
      const lessonCount = outline?.courseSchedule?.length || 0
      setSelectedLessons(new Set(Array.from({ length: lessonCount }, (_, i) => i)))
    } catch {
      setSelectedOutline(null)
      setSelectedLessons(new Set([0]))
    }
    setLoadingOutline(false)
  }

  function getColorForSection(): string {
    // Use the main section (the one selected) as the key for color mapping
    // This ensures all lessons from the same course section have the same color
    // Calculate color deterministically based on section identifier
    const colorKey = `${dept}-${courseNumber}-${section}`
    
    // Simple hash function to get a consistent color index
    let hash = 0
    for (let i = 0; i < colorKey.length; i++) {
      const char = colorKey.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash | 0 // Convert to 32-bit integer
    }
    
    // Use absolute value and modulo to get color index
    const colorIndex = Math.abs(hash) % COLORS.length
    return COLORS[colorIndex]
  }

  function handleAddCourse() {
    if (!selectedOutline || !selectedOutline.courseSchedule || selectedOutline.courseSchedule.length === 0) return

    const instructor = selectedOutline.instructor?.[0]
    const schedules = selectedOutline.courseSchedule
    
    // Get color for this section (all lessons will use the same color)
    const sectionColor = getColorForSection()

    // Add each selected lesson
    selectedLessons.forEach((lessonIndex) => {
      const schedule = schedules[lessonIndex]
      if (!schedule) return

      const sectionCode = schedule.sectionCode || null
      const lessonType = getLessonType(sectionCode)

      const course: Omit<ScheduleItem, "id" | "user_id"> = {
        course_code: dept,
        course_number: courseNumber,
        section: section,
        course_title: selectedOutline.info?.title || "",
        instructor: instructor?.name || null,
        campus: schedule?.campus || selectedOutline.info?.campus || null,
        room: schedule?.roomNumber ? `${schedule.buildingCode || ""} ${schedule.roomNumber}`.trim() : null,
        schedule_days: schedule?.days ? parseDays(schedule.days) : null,
        start_time: schedule?.startTime || null,
        end_time: schedule?.endTime || null,
        term: term,
        year: year,
        color: sectionColor,
        section_code: sectionCode,
        lesson_type: lessonType,
      }

      onAddCourse(course)
    })
  }

  function handleToggleLesson(index: number) {
    setSelectedLessons((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }

  function handleSelectAll() {
    const lessonCount = selectedOutline?.courseSchedule?.length || 0
    setSelectedLessons(new Set(Array.from({ length: lessonCount }, (_, i) => i)))
  }

  function handleDeselectAll() {
    setSelectedLessons(new Set())
  }

  // Load departments on mount
  useState(() => {
    getDepartments(year, term)
      .then(setDepartments)
      .catch(() => {})
  })

  return (
    <div className="p-4 space-y-4">
      {/* Selectors */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs">Term</Label>
          <Select value={term} onValueChange={handleTermChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="spring">Spring 2026</SelectItem>
              <SelectItem value="summer">Summer 2026</SelectItem>
              <SelectItem value="fall">Fall 2026</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Department</Label>
          <Select value={dept} onValueChange={handleDeptChange} disabled={loading}>
            <SelectTrigger>
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Course</Label>
          <Select value={courseNumber} onValueChange={handleCourseNumberChange} disabled={!dept || loading}>
            <SelectTrigger>
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {courseNumbers.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.text || c.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Section</Label>
          <Select value={section} onValueChange={handleSectionChange} disabled={!courseNumber || loading}>
            <SelectTrigger>
              <SelectValue placeholder="Select..." />
            </SelectTrigger>
            <SelectContent>
              {sections.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.text || s.value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Course Preview */}
      {loadingOutline && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {selectedOutline && !loadingOutline && (
        <div className="rounded-xl border bg-muted/30 p-4 space-y-3">
          <div>
            <h3 className="font-semibold">
              {dept.toUpperCase()} {courseNumber} - {section.toUpperCase()}
            </h3>
            <p className="text-sm text-muted-foreground">{selectedOutline.info?.title}</p>
          </div>

          <div className="flex flex-wrap gap-4 text-sm">
            {selectedOutline.instructor?.[0] && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <User className="w-4 h-4" />
                {selectedOutline.instructor[0].name}
              </div>
            )}
          </div>

          {/* Lessons List */}
          {selectedOutline.courseSchedule && selectedOutline.courseSchedule.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Select Lessons ({selectedLessons.size} selected)</Label>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSelectAll}
                    disabled={selectedLessons.size === selectedOutline.courseSchedule.length}
                  >
                    Select All
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDeselectAll}
                    disabled={selectedLessons.size === 0}
                  >
                    Deselect All
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                {selectedOutline.courseSchedule.map((schedule: any, index: number) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 p-3 rounded-lg border ${
                      selectedLessons.has(index) ? "bg-background border-primary" : "bg-muted/50"
                    }`}
                  >
                    <Checkbox
                      checked={selectedLessons.has(index)}
                      onCheckedChange={() => handleToggleLesson(index)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-1.5 text-sm">
                      {schedule.sectionCode && (
                        <div className="font-medium text-xs text-muted-foreground uppercase">
                          {schedule.sectionCode}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-3">
                        {schedule.days && schedule.startTime && schedule.endTime && (
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            {schedule.days} {schedule.startTime}-{schedule.endTime}
                          </div>
                        )}
                        {schedule.roomNumber && (
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            {schedule.buildingCode} {schedule.roomNumber}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button
            onClick={handleAddCourse}
            className="w-full gap-2"
            disabled={selectedLessons.size === 0 || !selectedOutline.courseSchedule || selectedOutline.courseSchedule.length === 0}
          >
            <Plus className="w-4 h-4" />
            Add {selectedLessons.size > 1 ? `${selectedLessons.size} Lessons` : "to Schedule"}
          </Button>
        </div>
      )}
    </div>
  )
}
