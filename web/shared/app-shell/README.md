# Shared Saintiment app shell

One sticky header for every team-app route: hub-home brand icon (`/hub`, aria-label «هاب وضعیت»), stage stepper (۱..۴), optional logout, and (on coding routes only) a secondary tools bar (استودیو / مقایسه / نقشهٔ کدها, plus جمع‌بندی on Stage 4 / `/code-80` only).

- Edit `app-shell.css` and `app-shell.js` here.
- Refresh public copies: `node web/shared/app-shell/sync.mjs`
- Static pages mount via `SaintimentShell.mount(...)`.
- Coding Studio React imports the same CSS and mirrors the markup in `AppNav.tsx`.
