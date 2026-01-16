-- Add section_code and lesson_type columns to schedules table
alter table public.schedules 
  add column if not exists section_code text,
  add column if not exists lesson_type text;
