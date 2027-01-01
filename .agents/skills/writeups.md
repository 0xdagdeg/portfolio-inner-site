---
name: Writeups
description: Add, review, and maintain HackTheBox writeups in the retro OS portfolio blog
---

# Writeups Workflow

Use this skill for any task involving writeups, the Blog/Writeups desktop app, or markdown posts.

## Rules

1. Only publish writeups for retired or otherwise publicly discloseable HackTheBox machines.
2. Write posts as markdown in `public/blog/posts/<slug>.md`.
3. Register post metadata in `src/assets/blog/posts.ts`.
4. Keep the registry sorted by recency; pinned entries may come first.
5. Required metadata: `slug`, `title`, `date`, `tags`, `excerpt`.
6. HTB metadata should include `box`, `os`, `difficulty`, and relevant tags.
7. Fenced code blocks should declare a language (`bash`, `text`, `http`, etc.).
8. Screenshots go in `public/blog/images/<box-or-slug>/` and are referenced with the full site prefix `/portfolio-inner-site/blog/images/...`.
9. Keep writeup structure consistent: summary → recon → enumeration → foothold → privesc → flags → lessons learned.
10. Never edit or expose real active-box flags.

## Adding a new writeup

1. Create the markdown file under `public/blog/posts/`.
2. Add a `BlogPost` entry to `src/assets/blog/posts.ts`.
3. Use lowercase kebab-case for the slug.
4. Run `npm run build`.
5. Confirm the new markdown file is copied into `build/blog/posts/`.

## UI notes

- The Writeups app is registered in `src/components/os/Desktop.tsx`.
- The app component is `src/components/applications/Blog.tsx`.
- It uses the shared retro `Window` component and Win95-style bevels.
- Keep changes consistent with the existing desktop OS aesthetic; avoid modern cards and rounded corners.
