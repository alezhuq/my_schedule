# components/

Reusable React UI components and higher-level views. Components are split between general app components and the UI primitives in `components/ui/`.

Key files and folders
- `schedule-view.tsx` — main client component that shows header, calendar, and course list.
- `weekly-calendar.tsx` — calendar grid showing lessons. Clicking lessons opens `LessonDetailDialog`.
- `lesson-detail-dialog.tsx` — dialog for viewing/editing a lesson (room, reminder_text) and deleting it.
- `course-search.tsx`, `course-card.tsx` — search and per-course cards used in the course list.
- `todos-view.tsx` — client view used by `app/todos` for managing todos.
- `custom-schedule-dialog.tsx` — dialog to create ad-hoc (custom) schedule entries.

Patterns and guidance
- Client components that require interactivity are marked with `"use client"` and import `createClient` from `lib/supabase/client` to interact with the backend.
- When adding features that mutate schedules or todos, update the local state in the parent components so UI updates optimistically.
