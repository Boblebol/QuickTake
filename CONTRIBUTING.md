# Contributing

QuickTake is pre-release. Contributions should stay focused on making the app
safer and more reliable on macOS.

## Local Setup

```bash
pnpm install
pnpm run tauri-dev
```

## Checks

```bash
pnpm run test
pnpm run build
```

Run Tauri builds locally when changing Rust, permissions, capture, recording or
bundle configuration:

```bash
pnpm run tauri-build
```

## Pull Requests

- Keep changes small and scoped.
- Document user-visible behavior in `README.md` or the landing page.
- Do not claim release readiness unless a GitHub Release exists and has been
  tested on a clean macOS machine.
