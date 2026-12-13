# Scroll World — A Journey Through Data

An interactive 3D portfolio where your career is a flight through floating islands. Scroll to explore each chapter of Dylan Jean's data science journey.

## Features

- **9 chapters** spanning career milestones (2017 → present)
- **Scroll-driven 3D flight** — camera follows a Catmull-Rom spline through the world
- **Floating islands** — each chapter gets a unique island with structures matching its theme:
  - Hub (monolith), Design (wireframe cubes), Analytics (bar charts), Pipeline (torus knots), Network (neural nodes), AI (rotating rings), Skills (stacked cubes), Education (pedestal + book), Contact (beacon)
- **HUD overlay** — chapter label, progress rail, floating info cards with stats
- **Cinematic feel** — smooth camera interpolation, subtle sway, twinkling stars

## Tech Stack

- **Three.js** (r160) — 3D rendering
- **GSAP + ScrollTrigger** — scroll-driven animations
- **Vanilla JS** — no framework, pure WebGL

## Structure

```
scroll-world/
├── index.html          # Main page + HUD styles
├── js/
│   ├── data.js          # Chapter definitions (titles, bullets, stats, island configs)
│   ├── world.js         # WorldBuilder class — islands, structures, camera path
│   └── main.js          # Renderer, scroll logic, animate loop, HUD updates
└── vendor/
    ├── three.min.js
    ├── gsap.min.js
    └── ScrollTrigger.min.js
```

## Local Development

```bash
cd /c/Users/dylan/Documents/scroll-world
python -m http.server 8875
# Open http://localhost:8875
```

## Deployment

Push to GitHub Pages, Netlify, or Vercel. No build step required — it's all static files.

## Customization

- **Add a chapter**: Edit `js/data.js` — add a new entry to `CHAPTERS` with `id`, `kicker`, `title`, `period`, `bullets`, `stats`, and `island` config.
- **Change island appearance**: Edit `js/world.js` — modify `_addStructures()` to change geometry, color, or animation per chapter type.
- **Tune camera path**: Edit `js/world.js` — adjust the `positions` array in `_build()` to move islands or change the flight path.
- **Adjust scroll sensitivity**: Edit `js/main.js` — change the `0.08` smoothing factor in `animate()` for faster/slower camera response.

## License

MIT — use it, fork it, make it yours.