-- Add recurring weekly reminder settings to schedules
-- Remove old reminder columns if they exist (cleanup)
alter table public.schedules
  drop column if exists reminder_enabled,
  drop column if exists reminder_minutes_before;

-- Drop legacy index if present
drop index if exists public.idx_schedules_reminder;

-- Add new single text reminder field
alter table public.schedules
  add column if not exists reminder_text text null;

-- Optional index to speed up queries for lessons that have a reminder text
create index if not exists idx_schedules_reminder_text on public.schedules(user_id) where reminder_text is not null;
