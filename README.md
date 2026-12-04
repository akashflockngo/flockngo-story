# FlocknGo story site

A single-page site that shows what FlocknGo does: an organiser sets up a community and an activity, and a member is
invited on WhatsApp, joins, pays and gets the details. Built with Vite, React 19, TypeScript, Tailwind CSS v4,
GSAP ScrollTrigger and three.js.

## Run it

Needs Node.js 20.19 or newer.

```bash
npm install
npm run dev        # http://localhost:5173/
```

The dev server listens on this computer only. To open it from a phone on the same Wi-Fi, opt in for that session:
`npm run dev -- --host`.

```bash
npm run lint       # oxlint
npm run build      # type-check, then production build into dist/
npm run preview    # serve dist/ at http://localhost:4173/
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/App.tsx` | Page order: hero, film, chaos-to-clarity, then the feature sections |
| `src/sections/FilmSection.tsx` | The pinned, scroll-driven film: chapters, story text, payment toast |
| `src/three/filmWorld.ts` | The 3D scene (phone, camera path, particles). Loaded lazily in its own chunk |
| `src/three/screens.ts` | Canvas-drawn app screens used by the film and the Community section |
| `src/config/brand.ts` | Links, image paths, navigation |
| `src/styles/globals.css` | Design tokens (`@theme`) and the few shared component classes |
| `public/images/` | Logo and the three photos the page shows |
| `vercel.json` | Security headers (CSP and others) and caching for the deployed site |

All names, places and amounts in the film are sample data.
