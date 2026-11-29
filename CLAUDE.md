# Martin Legrand — portfolio

Plain static site (index.html, styles.css, main.js, intro.js), no build step. Deployed on Vercel behind a password gate (middleware.js).

## Motion system

Every animation and transition uses the motion tokens at the top of `styles.css`. Don't add one-off curves or hard-coded durations; JS timings read the same tokens with `getComputedStyle`.

- Opacity and colour always use `--ease-fade`.
- Movement and size use `--ease-out` when things arrive or open, and `--ease-in-out` when they leave or close.
- `--ease-bounce` is only for small, playful overshoots.
- Durations come from `--dur-fast`, `--dur-base`, `--dur-medium` and `--dur-slow`. Anything appearing (modules on load or on scroll, text) uses `--dur-reveal`; the mobile bio card growing in place uses `--dur-expand`; switching light/dark fades every colour together with the theme dot's timing and curve (`--dur-theme` = `--dur-base`, `--ease-out`; the one colour change that doesn't use `--ease-fade`); sequences use `--stagger`; the opening waits `--intro-pause`. Text fades in place (no movement).
- If nothing fits, add a new token to the documented list rather than a one-off value.
- No blur effects (`filter: blur`, `backdrop-filter`) unless explicitly asked for.
