-- Make todos per COURSE (course_code + course_number + term + year), not per section
-- This migration keeps the existing `section` column (for backward compatibility) but makes it nullable
-- and updates the index to match the new key.

alter table public.todos
  alter column section drop not null;

drop index if exists public.idx_todos_course;
create index if not exists idx_todos_course
  on public.todos(user_id, course_code, course_number, term, year);

