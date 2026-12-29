# Katrine Daniel: Software Engineer & Game Developer

An immersive portfolio for my software and game work. You enter a hall of steel blades that line up as a K, fly through them, and choose a door.

**Live site:** https://katrine-daniel.github.io/Katrine-Portfolio/

## What is inside

- A 3D hall whose scattered blades form a K from one viewpoint only
- Software case studies with recorded demos and interactive architecture diagrams
- A game theatre that moves between real gameplay clips through a liquid shader
- A 3D constellation that links each technology to the projects that use it
- A career timeline drawn to scale, a resume page and a PDF
- A small browser version of my Flappy Bird prototype

Every scene has a fallback for devices without WebGL, and motion is reduced when the system asks for it.

## Stack

React, TypeScript, Vite, Tailwind CSS, Three.js with React Three Fiber, GSAP and Lenis.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173/Katrine-Portfolio/
npm run build     # type check, build, and write one page per route into dist/
npm run preview
```

Add `?nowebgl` to any address to see the version without 3D.

## Structure

```
src/data/         All content: projects, games, skills, timeline
src/three/        The hall, the theatre and the constellation
src/components/   Navigation, transitions, media, diagrams
src/pages/        One file per room
src/play/         The playable Flappy Bird
public/media/     Optimised video and images for the site
image/            Original recordings and screenshots, not published
legacy/           The previous version of this site
scripts/          Media encoding and per-route pages
```

To add a recording, put the original in `image/`, list it in `scripts/build-media.mjs`, and run `npm run media` (needs ffmpeg and sharp).

## Deploy

`.github/workflows/deploy.yml` builds and publishes on every push to `main`. In the repository settings, **Pages > Source** must be set to **GitHub Actions** before the first merge.

---

Built by [Katrine Daniel](https://github.com/katrine-daniel).
