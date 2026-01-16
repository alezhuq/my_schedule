-- Create schedules table for storing user course schedules
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  course_code text not null,
  course_number text not null,
  section text not null,
  course_title text not null,
  instructor text,
  campus text,
  room text,
  schedule_days text[], -- Array of days like ['Mon', 'Wed', 'Fri']
  start_time time,
  end_time time,
  term text not null,
  year text not null,
  color text default '#3b82f6',
  created_at timestamp with time zone default now()
);

alter table public.schedules enable row level security;

-- RLS Policies
create policy "schedules_select_own"
  on public.schedules for select
  using (auth.uid() = user_id);

create policy "schedules_insert_own"
  on public.schedules for insert
  with check (auth.uid() = user_id);

create policy "schedules_update_own"
  on public.schedules for update
  using (auth.uid() = user_id);

create policy "schedules_delete_own"
  on public.schedules for delete
  using (auth.uid() = user_id);
