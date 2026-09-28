# University Schedule App

Lightweight scheduler and todo app built with Next.js (App Router), React, TypeScript and Supabase.

This repository contains the web client and server-side code used to manage personal weekly schedules, todos per course, and light reminders. It includes convenience utilities (PWA support, a small UI library, Supabase helpers) and developer tooling for local development.

---

## Quick start

- Install dependencies:

  ```bash
  pnpm install
  ```

- Run dev server:

  ```bash
  pnpm dev
  ```

- Build for production:

  ```bash
  pnpm build
  pnpm start
  ```

- TypeScript check:

  ```bash
  npx tsc --noEmit
  ```

---

## Environment

The app uses Supabase for auth and Postgres. Provide these environment variables in your `.env.local` (or the platform's secrets):

- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (only for server scripts if needed — keep secret)

Also check `next.config.mjs` for any PWA options. Run `pnpm install` to ensure `next-pwa` and other dev deps are available (it's included in devDependencies).

---

## Database migrations

SQL migration files live in the `scripts/` folder. They are plain SQL scripts you can apply with `psql` or the Supabase SQL editor.

Examples:

```bash
# Using psql with DATABASE_URL
psql "$DATABASE_URL" -f scripts/005_add_todo_deadline.sql
psql "$DATABASE_URL" -f scripts/006_add_schedule_reminder.sql
```

Read `scripts/README.md` for more details about included migrations.

---

## Developer notes (high level)

- App Router: pages live under `app/` and use server components where appropriate.
- UI primitives are in `components/ui/` following a small design system (radix + tailwind).
- Supabase helpers are in `lib/supabase/` (client, server, and a small proxy/middleware). The app uses Row Level Security (RLS) so some queries are written without an explicit user id and run in the authenticated server context.
- Performance tweaks included:
  - middleware fast-path to skip expensive Supabase auth checks for unprotected routes (see `lib/supabase/proxy.ts`)
  - parallelized server fetches using `Promise.all` in `app/schedule/page.tsx` and `app/todos/page.tsx`.
- PWA: `public/manifest.json` + SW registration exists; `next-pwa` is used to generate the service worker in production builds.

---

## New / noteworthy features implemented

- Optional todo deadlines (`deadline` column) — see `scripts/005_add_todo_deadline.sql` and `components/todos-view.tsx`.
- Weekly reminder text per schedule row (`reminder_text`) — migration in `scripts/006_add_schedule_reminder.sql` and UI in lesson dialog / calendar.
- Change password page at `app/auth/change-password/page.tsx` using Supabase's `updateUser`.
- Custom ad-hoc schedules: `components/custom-schedule-dialog.tsx` with placeholder course fields (`course_code = 'CUSTOM'`, `course_number = '0'`, `section = '0'`). Consider adding an `is_custom` column for clarity.
- Date picker UI: `components/ui/date-picker.tsx` (composed from `Calendar` + `Popover`).
- Delete confirmations added to lesson dialog and course list (inline confirmations + destructive flows).

---

If you'd like a deeper section added (testing, CI, or deployment notes), tell me which provider (Vercel, Netlify, Docker, etc.) and I'll add instructions.
