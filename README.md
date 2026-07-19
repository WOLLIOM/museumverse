# MuseumVerse

A cinematic, Awwwards-style marketing site with a fully walkable,
interactive 3D museum tour built in — Vite + vanilla Three.js + GSAP.

## Run it

```
npm install
npm run dev
```

Open the printed localhost link. (Use `npm run dev`, not `npm run
build` — see "Production build" note below.)

## What's in this build

**Marketing site** (`index.html`, `src/landing.js`, most of
`src/styles/main.css`)
- Full-screen cinematic hero with mask-reveal headline, drifting
  light rays, and a scroll cue.
- Custom animated cursor (dot + lagging ring that grows on
  hoverables) used site-wide, including inside the 3D tour.
- Ambient atmosphere: slow drifting gold dust-mote particles on a
  canvas layer behind everything.
- GSAP + ScrollTrigger section reveals, staggered card grids, and a
  parallax effect on the featured-museum cards.
- Sections: Hero → Why MuseumVerse → Interactive 3D Experience
  (with a mock exhibit-panel preview) → Featured Museums → Benefits
  → Testimonials → Pricing → Contact.
- "Explore Museum" (hero, nav, and mid-page CTA) hands off into the
  3D experience; "Exit Tour" inside the experience returns to the
  marketing site without a full page reload.

**3D museum tour** (`src/`)
- **Engine** (`core/Engine.js`) — renderer, scene, camera, tone
  mapping, environment map, frustum culling, shadow-once optimization.
- **Procedural museum** (`world/ProceduralMuseum.js`) — since no real
  3D scan has been uploaded yet, this generates a full walkable grand
  gallery from scratch every load: herringbone wood floor, gilded
  colonnade, coffered ceiling with glowing skylight strips, hung
  paintings, and a display plinth for every exhibit (shaped per
  category — framed easel for paintings, bust-and-torso for statues,
  glass-case cylinder for coins/vases, etc). All textures are
  generated on a `<canvas>` at runtime — zero external image/model
  files required.
- **Real-model path** (`core/AssetLoader.js`, `world/Museum.js`) —
  if you drop a real `Museum.glb` into `public/models/`, the loader
  picks it up automatically and the procedural fallback is skipped
  entirely. `Collision.glb` and `background.exr` are optional on top
  of that.
- **26 fully written exhibits** (`src/data/exhibits.js`) — Egyptian,
  Greek, Roman, medieval, East Asian, natural history, space age,
  Renaissance, and more, each with tag/period/origin/material,
  overview, deeper sections, quick facts, and related pieces. Written
  as realistic placeholder content — replace with your real
  collection whenever ready.
- **Exhibit info panel** (`ui/ExhibitPanel.js`) — glass, blurred,
  slides in when you walk near a marker; renders the full rich
  content shape above.
- **Cinematic loading screen** — real percentage, staged messages,
  doors-open reveal into the museum.
- **Player controller** — WASD + mouse look on desktop, joystick +
  touch-drag look on mobile, collision, sprint, jump.
- **Mobile joystick** for movement.

## Swapping in your real museum

1. Drop your real model in as `public/models/Museum.glb` (same
   filename — nothing else changes; the procedural fallback stops
   being used automatically).
2. Optionally drop a real HDR panorama in as
   `public/models/background.exr`.
3. Edit the `EXHIBITS` array in `src/data/exhibits.js` with your real
   collection — positions are computed automatically from the
   model's footprint.
4. If your GLB has a dedicated collision mesh, name it/its parent
   node something containing "collision" and drop it in as
   `public/models/Collision.glb`.

## Production build note

`npm run build` currently only bundles the marketing site's own
script (`landing.js`); the 3D experience (`main.js` and everything it
imports) is loaded at runtime via a native `<script type="importmap">`
pointing `three` at a CDN, specifically so the heavy engine never
blocks the marketing site's first paint. For local development and
demoing, `npm run dev` serves everything correctly as-is. To ship a
fully bundled production build, add a small Vite config that also
treats `src/main.js` as a build entry (or self-hosts `three` instead
of using the CDN importmap) — flag if you'd like that wired up next.

## What's next (not built yet)

1. **Artifact zoom/inspect interaction** — click an exhibit to enter
   a focused camera mode and rotate/zoom the object.
2. **Floor map / mini-map** with current location + visited exhibits.
3. **Audio guide** — per-exhibit narration button + ambient museum
   sound.
4. **Smart guide chat widget** — natural-language "where's the...?"
   assistant.
5. **Multiple connected buildings/areas.**
6. **Production bundling for the 3D experience** (see note above).

Tell me which of these to tackle next.
