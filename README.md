# C.O.R.E Portfolio — Ishanya Tripathi

An immersive, futuristic HCI ecosystem showcase built with Next.js, Framer Motion, and MediaPipe.

## Stack
- **Framework:** Next.js 16 (App Router)
- **Styling:** TailwindCSS v4 + CSS Variables
- **Animation:** Framer Motion
- **Vision:** MediaPipe Hands, MediaPipe Face Mesh (loaded via CDN at runtime)
- **Audio:** Web Audio API (H.E.A.R demo)

## Routes
| Route | Description |
|---|---|
| `/` | Home — orbital hero, featured projects |
| `/about` | Skills, timeline, philosophy |
| `/projects` | C.O.R.E ecosystem overview grid |
| `/contact` | Contact form |
| `/projects/hands` | H.A.N.D.S project page |
| `/demos/hands` | **LIVE DEMO** — gesture-controlled virtual desktop |
| `/projects/safe` | S.A.F.E project page |
| `/demos/safe` | **LIVE DEMO** — touchless medical document viewer (Hand + Head modes) |
| `/projects/astra` | A.S.T.R.A project page |
| `/demos/astra` | **LIVE DEMO** — eye-tracking sci-fi control panel |
| `/projects/snap` | S.N.A.P project page |
| `/demos/snap` | **LIVE DEMO** — snap gesture presentation controller |
| `/projects/hear` | H.E.A.R project page |
| `/demos/hear` | **LIVE DEMO** — gesture volume control + real audio |
| `/projects/swipe` | S.W.I.P.E project page |
| `/demos/swipe` | **LIVE DEMO** — gesture file transfer simulation |
| `/projects/aura` | A.U.R.A project page |
| `/demos/aura` | Cinematic NFC activation showcase |

## Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# From project root
vercel
```

## Run Locally
```bash
npm install
npm run dev
# → http://localhost:3000
```

## Demo Requirements
- Webcam access (HTTPS or localhost)
- Modern Chrome/Edge recommended
- Desktop-first (1280px+ optimal)
- MediaPipe models load from CDN on first use (~5–10s on first launch)

## Design System
All CSS variables in `app/globals.css`. Key tokens:
- `--bg-void` — primary background
- `--cyan`, `--blue`, `--lavender`, `--green` — accent palette  
- `--font-serif` — Instrument Serif (headings)
- `--font-sans` — DM Sans (body)
- `--font-mono` — JetBrains Mono (terminals, data)
