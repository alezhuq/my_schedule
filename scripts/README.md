# scripts/

Contains raw SQL migration scripts used to evolve the database schema.

Files
- `001_create_schedules.sql` — initial schedules table with RLS policies.
- `003_create_todos.sql` — initial todos table.
- `005_add_todo_deadline.sql` — adds `deadline` column (nullable) to `todos`.
- `006_add_schedule_reminder.sql` — drops legacy reminder columns and adds `reminder_text` column.

How to apply

Use your preferred method to apply SQL to your Postgres database (Supabase SQL editor, psql, or a migration tool).

Example with psql:

```bash
psql "$DATABASE_URL" -f scripts/005_add_todo_deadline.sql
```

Important
- These are raw SQL scripts. Review them before applying in production and back up your data.
