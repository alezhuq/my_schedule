# components/ui/

UI primitives used across the app. These are small, focused components (often wrappers around Radix primitives) that enforce consistent styling.

Key primitives
- `button.tsx` — theme-aware button with variants and sizes (class-variance-authority).
- `input.tsx`, `textarea.tsx`, `select.tsx` — form controls styled to match the app.
- `dialog.tsx`, `popover.tsx`, `calendar.tsx` — interaction primitives used by higher-level components (dialogs, date picker, etc.).
- `date-picker.tsx` — a composed control (Popover + Calendar) providing a simple date selection UI.

Usage
- Prefer `components/ui/*` primitives when building new UI so the look-and-feel matches. Compose these in higher-level components in `components/`.
