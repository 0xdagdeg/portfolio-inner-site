# Welcome to the Blog

This is my corner for **HackTheBox machine writeups** and security notes.

## What you'll find here

- Full machine writeups (recon → foothold → privesc)
- Commands, payloads, and screenshots from my notes
- Lessons learned from each box

## A note on disclosure

I only publish writeups for **retired** HackTheBox machines, in line with HTB's rules. No active box spoilers here.

## How posts work

Each post is a Markdown file in `public/blog/posts/` and is registered in `src/assets/blog/posts.ts`.

To add a new writeup:

1. Create `public/blog/posts/<slug>.md`
2. Add an entry to the `posts` array in `src/assets/blog/posts.ts`
3. Drop any screenshots in `public/blog/images/<slug>/` and reference them from the post

That's it — no new component per post, just content.
