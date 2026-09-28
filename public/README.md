# public/

Static assets served by Next.js. Files in this folder are available at the site root.

Key files
- `manifest.json` — PWA manifest used when the app is configured as a Progressive Web App.
- icons and placeholder images — used in the UI.

Notes
- Service worker and PWA assets are produced / referenced by `next.config.mjs` and the app layout. The service worker is generated during the production build when `next-pwa` is enabled.
