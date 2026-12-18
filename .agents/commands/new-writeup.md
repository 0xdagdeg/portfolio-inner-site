---
description: Scaffold a new HackTheBox writeup post
---

Create a new HackTheBox writeup in this project.

Steps:
1. Load the `writeups` skill.
2. Ask for the box name, slug, OS, difficulty, tags, and date unless the user already provided them.
3. Confirm the machine is retired/discloseable before publishing.
4. Create `public/blog/posts/<slug>.md` using the existing template structure.
5. Add the metadata entry to `src/assets/blog/posts.ts`.
6. Run `npm run build`.
7. Report the created files and any remaining placeholders.
