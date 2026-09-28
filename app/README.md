# app/

Contains Next.js App Router pages and server components. This is the entrypoint for the web application UI.

Key files
- `page.tsx` — root page(s) for directories.
- `app/layout.tsx` — global layout and head tags (PWA link and theme meta may be configured here).
- `auth/*` — auth-related routes (login, sign-up, change-password page added at `app/auth/change-password/page.tsx`).
- `schedule/page.tsx` — server page that fetches the schedules and renders `ScheduleView`.
- `todos/page.tsx` — server page that fetches todos and renders the `TodosView`.

Notes
- Server components fetch data via Supabase server client. RLS is relied upon for security when fetching multiple resources in parallel.
- See `components/` for the client UI that is mounted inside these pages.
