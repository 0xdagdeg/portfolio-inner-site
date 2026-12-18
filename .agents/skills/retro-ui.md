---
name: Retro UI
description: Build and review frontend changes that match the Windows 95 portfolio desktop aesthetic
---

# Retro UI Guidelines

Use this skill when adding or changing UI in `portfolio-inner-site`.

## Visual language

- Use the shared `Window` component for desktop applications.
- Keep Win95/retro OS cues: square corners, beveled borders, gray surfaces, navy selection, title bar, bottom status bar.
- Use the existing fonts:
  - `Millennium` / `MillenniumBold` for body and headings
  - `MSSerif` for small chrome labels
  - `Terminal` for terminal/path-like text
- Use CSS variables from `src/index.css` where available:
  - `--border-field`
  - `--border-raised-outer`
  - `--border-raised-inner`
  - `--surface`
  - `--surface-hover`
- Avoid modern SaaS visual language: rounded cards, soft shadows, gradients, oversized radii, glassmorphism.

## Component conventions

- Add new apps under `src/components/applications/`.
- Register apps in `APPLICATIONS` inside `src/components/os/Desktop.tsx`.
- Add icons to `src/assets/icons/` and export them from `src/assets/icons/index.ts`.
- Prefer inline `StyleSheetCSS` objects for component-local styles, with global reusable rules in `src/index.css`.
- Keep `WindowAppProps` props (`onClose`, `onInteract`, `onMinimize`) working for every app.

## React/CRA constraints

- Project uses React 17, TypeScript, CRA 5, and `react-router-dom` v6 with `HashRouter`.
- Avoid dependencies that require React 18 or modern bundler features.
- Avoid Node-only libraries in browser code unless you add polyfills.
- Run `npm run build` after frontend changes.

## Review checklist

- Does the change look like a native retro OS window/app?
- Does resizing still work?
- Are buttons keyboard accessible?
- Are active/inactive states visible?
- Is text selectable where users need to copy commands?
- Does the build pass without warnings?
