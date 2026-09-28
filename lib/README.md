# lib/

Library code and services: Supabase clients, utilities, and API proxy helpers.

Key files
- `supabase/client.ts` — browser Supabase client factory used by client components.
- `supabase/server.ts` — server Supabase client used in server components.
- `supabase/proxy.ts` — middleware-style helper used to refresh sessions or proxy certain auth-related requests; optimized to fast-path unprotected routes.
- `sfu-api.ts`, `utils.ts` — small utilities used across components.

Notes
- The repo relies on RLS for data security. When adding server-side queries that run in parallel make sure RLS policies allow intended access.
