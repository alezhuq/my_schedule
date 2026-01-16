const BASE_URL = "https://www.sfu.ca/bin/wcm/course-outlines"

export interface CourseSection {
  text: string
  value: string
  title?: string
  classType?: string
}

export interface CourseOutline {
  info: {
    name: string
    title: string
    description?: string
    units: string
    section: string
    term: string
    year: string
    type: string
    classNumber: string
    deliveryMethod?: string
    campus?: string
  }
  instructor?: Array<{
    name: string
    email?: string
    office?: string
  }>
  courseSchedule?: Array<{
    startDate: string
    endDate: string
    startTime: string
    endTime: string
    days: string
    sectionCode: string
    campus: string
    buildingCode?: string
    roomNumber?: string
  }>
}

export async function getTerms(year: string): Promise<CourseSection[]> {
  const res = await fetch(`${BASE_URL}?${year}`)
  if (!res.ok) throw new Error("Failed to fetch terms")
  return res.json()
}

export async function getDepartments(year: string, term: string): Promise<CourseSection[]> {
  const res = await fetch(`${BASE_URL}?${year}/${term}`)
  if (!res.ok) throw new Error("Failed to fetch departments")
  return res.json()
}

export async function getCourseNumbers(year: string, term: string, dept: string): Promise<CourseSection[]> {
  const res = await fetch(`${BASE_URL}?${year}/${term}/${dept}`)
  if (!res.ok) throw new Error("Failed to fetch course numbers")
  return res.json()
}

export async function getCourseSections(
  year: string,
  term: string,
  dept: string,
  courseNumber: string,
): Promise<CourseSection[]> {
  const res = await fetch(`${BASE_URL}?${year}/${term}/${dept}/${courseNumber}`)
  if (!res.ok) throw new Error("Failed to fetch sections")
  return res.json()
}

export async function getCourseOutline(
  year: string,
  term: string,
  dept: string,
  courseNumber: string,
  section: string,
): Promise<CourseOutline> {
  const res = await fetch(`${BASE_URL}?${year}/${term}/${dept}/${courseNumber}/${section}`)
  if (!res.ok) throw new Error("Failed to fetch course outline")
  return res.json()
}

export function getRoomFinderUrl(roomCode: string): string {
  return `https://roomfinder.sfu.ca/apps/sfuroomfinder_web/?q=${roomCode}`
}

// Parse days string like "Mo, We, Fr" to array
export function parseDays(daysStr: string): string[] {
  const dayMap: Record<string, string> = {
    Mo: "Mon",
    Tu: "Tue",
    We: "Wed",
    Th: "Thu",
    Fr: "Fri",
    Sa: "Sat",
    Su: "Sun",
  }
  return daysStr.split(", ").map((d) => dayMap[d] || d)
}

// Parse lesson type from sectionCode (D=Lecture, T=Tutorial, L=Lab)
export function getLessonType(sectionCode: string | null | undefined): string {
  if (!sectionCode) return "Lecture"
  
  const firstChar = sectionCode.charAt(0).toUpperCase()
  switch (firstChar) {
    case "D":
      return "Lecture"
    case "T":
      return "Tutorial"
    case "L":
      return "Lab"
    default:
      return "Lecture"
  }
}
