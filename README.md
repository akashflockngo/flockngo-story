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
