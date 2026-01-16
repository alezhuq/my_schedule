-- Add optional deadline column to todos
alter table public.todos
  add column if not exists deadline timestamp with time zone null;

-- Optional: create index if you expect queries by deadline
create index if not exists idx_todos_deadline on public.todos(user_id, deadline);
