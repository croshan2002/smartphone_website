# ONDA 3 — smartphone launch site (Day 9)

A 3D product launch page for a fictional titanium phone, built with Next.js 16, React Three Fiber, GSAP ScrollTrigger + Lenis and Motion.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Set your real domain before deploying so canonical URLs, the sitemap, OG tags and JSON-LD point at it:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## What's on the page

- **Film-style stage**: six scroll "shots" (Phone, Display, Camera, Titanium, Battery, Try it). Each shot hard-cuts to a new camera setup, then slowly dollies while you scroll. Shots 2 and 3 get cinema letterbox bars.
- **A real, usable phone UI on the 3D screen**: lock screen → home → Camera (0.5×–10× zoom, shutter), Photos, Music, Weather, Clock (stopwatch), Notes, Maps, Settings. It's DOM, not a texture, so it's clickable, selectable and accessible. Toggling Dark mode in the phone's Settings switches the whole site's theme.
- **Camera macro shot** with depth of field focused on the periscope lens.
- **Finish picker** in the Titanium shot (the frame colour eases to the new finish).
- **Wireless charging** shot with a pulsing charger ring.
- **Take it apart** (`#inside`): an interactive 3D teardown. Nine modelled parts (cover glass, OLED panel, titanium frame, logic board, camera system, battery, speaker/haptics/USB-C, wireless charging coil, glass back) come off one at a time and go back on. Disassemble / Assemble buttons, step arrows, a slider, drag to orbit, zoom, spin, 3D / front / side / back views, labels, and tap any part (in 3D or in the list) to isolate it and read about it.
- Specs, a 3-step "switch from your old phone" guide, FAQ, buy section (storage + colour), footer.
- **Dark/light theme** toggle (no flash on load, remembered in localStorage); the 3D lighting follows the theme.
- If WebGL fails, an error boundary swaps in a flat CSS phone that still runs the same phone UI.

## Techniques new on this day

| Technique | Where |
| --- | --- |
| `CSS3DRenderer` + React `createPortal` to put a live DOM UI onto a 3D mesh, synced to the mesh's world matrix every frame | `components/three/Scene.jsx` (`CssScreen`), `components/sections/Stage.jsx` |
| Hard-cut camera language (instant cut on shot change, then damped dolly) | `Rig` in `Scene.jsx` |
| Per-shot depth of field (postprocessing) | `Effects` in `Scene.jsx` |
| WebGL error boundary with a functional fallback | `components/sections/SceneBoundary.jsx` |

## SEO / AEO / GEO

| Item | Where |
| --- | --- |
| Server-rendered text (shots, specs, steps, FAQ, prices) — readable by `curl -A ClaudeBot` | App Router server components |
| Metadata, canonical, Open Graph, Twitter | `app/layout.jsx` |
| Generated OG image | `app/opengraph-image.jsx` |
| JSON-LD: Organization, WebSite, WebPage, ProductGroup (12 variants with offers), HowTo, FAQPage | `app/page.jsx` |
| robots.txt allowing AI crawlers, sitemap.xml | `app/robots.js`, `app/sitemap.js` |
| `/llms.txt` | `app/llms.txt/route.js` |
| Visible FAQ with answer-first answers, "last updated" date | `components/sections/Faq.jsx`, footer |
| Every fact in one file | `lib/content.js` |

## Files

```
app/            layout, page (JSON-LD), robots, sitemap, llms.txt, OG image, globals.css
components/
  Experience.jsx        theme + finish state
  phone/PhoneUI.jsx     the interactive phone OS
  three/parts.jsx       realistic phone parts (shared by the film and the teardown)
  three/Scene.jsx       camera rig, CSS3D screen, charger, DOF
  three/Teardown.jsx    exploded-view viewer
  sections/Inside.jsx   teardown controls + part list
  sections/             Stage, Specs, Switch, Faq, Buy, Nav, Footer, SceneBoundary
lib/            content.js (all facts), smooth.js (Lenis + ScrollTrigger), store.js
```

ONDA is a fictional brand; prices and specs are demo content.
