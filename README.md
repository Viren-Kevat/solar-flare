# Luma Nova: Solar Energy (demo site)

This is a single-page, interactive demo site for **Luma Nova Solar Energy** (Ahmedabad, India). It's built with React, TypeScript, Three.js and GSAP. All design choices follow the client's brand manual (`Final Luma nova brand manual.pdf`) and logo (`Luma nova final logo.pdf`).

## Quick start

Requires Node 18+ (developed on Node 22).

```bash
npm install
npm run dev       # http://localhost:5173 (also exposed on LAN for phone testing)
npm run build     # type-check + production build to dist/
npm run preview   # serve the production build
```

## Tech stack

| Area | Packages |
| --- | --- |
| UI | React 18, TypeScript, Vite 5 |
| 3D / WebGL | three, @react-three/fiber, @react-three/drei, @react-three/postprocessing |
| Motion | gsap (ScrollTrigger), lenis (smooth scroll) |

Frontend only. There is no backend, and the contact form only simulates a submit.

## Page sections

| # | Section | File | What it does |
| --- | --- | --- | --- |
| – | Loader | `components/Loader.tsx`, `three/LoaderScene.tsx` | A dim 3D sun brightens as assets load, then flares and zooms into the hero. The logo sits top-left. |
| – | Nav | `components/Nav.tsx` | Glass bar that hides on scroll down. Opens a full-screen menu on mobile. |
| – | Hero | `components/Hero.tsx`, `three/HeroScene.tsx` | Shader sun with logo-style rays, orbiting solar panels, photon particles and bloom. Reacts to the mouse and to scrolling. |
| – | Marquee | `components/Marquee.tsx` | Two tilted ticker rows that speed up with scroll velocity. |
| 01 | Manifesto | `components/Manifesto.tsx` | Words light up as you scroll, with inline image pills. |
| 02 | Solutions | `components/Services.tsx` | Rotating headline word, a sticky "system scale" ruler with a sliding sun, and stacking service cards. |
| 03 | Technology | `components/Technology.tsx`, `three/PanelScene.tsx` | Pinned 3D panel: photons rain in, the six layers separate, the cells glow, and energy flows out. |
| – | Stats | `components/Stats.tsx` | Animated counters on brand blue. |
| 04 | Savings calculator | `components/Calculator.tsx` | Home/Business toggle and bill slider. Shows system size, savings, payback, a 25-year chart and CO₂ saved. |
| 05 | Roof designer | `components/RoofDesigner.tsx`, `three/RoofScene.tsx`, `three/roofModel.ts` | Tap the roof to place panels, move the sun across the day, see tree shading and live kW, yearly units and savings. |
| 06 | Projects | `components/Projects.tsx` | Horizontal scroll on desktop (cards tilt in 3D), swipe carousel on mobile. |
| 07 | Process | `components/Process.tsx` | Four-step timeline whose line draws in as you scroll. |
| 08 | Contact | `components/Contact.tsx` | Horizon-arc backdrop (taken from the business card design) and a form with floating labels. |
| – | Footer | `components/Footer.tsx` | Giant wordmark and links. |

Shared pieces:

- `components/ui.tsx`: `Logo`, `Btn` (cut-corner button), `SplitWords`, `SectionTag`, `Sunburst`, `Arrow`
- `components/Icons.tsx`: line icons drawn in the style of the brand's icon set
- `components/Cursor.tsx`: sparkle trail behind the mouse or a finger swipe, with a burst on tap
- `hooks/useHorizontalDrag.ts`: sideways drag on the 3D scenes without blocking vertical scroll
- `hooks/useDeviceTilt.ts`: gyroscope parallax on phones (iOS asks permission on the first tap)
- `hooks/useScrollSkew.ts`: image frames lean with scroll speed
- `hooks/haptic.ts`: light vibration on taps (Android)
- `hooks/useSmoothScroll.ts`: Lenis + ScrollTrigger setup and `scrollToTarget()`
- `hooks/useInView.ts`: pauses each WebGL canvas while it's off-screen
- `three/store.ts`: shared mutable state (scroll progress, mouse position) read by the 3D render loops
- `three/shaders.ts`: shaders for the sun surface, sunburst, glow, photons, PV cells and energy flow

## Brand system

Tokens are defined at the top of `src/styles/global.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--blue` | `#046CC0` | Primary brand colour |
| `--green` | `#00BE62` | Eco / positive accents (the manual labels this swatch "#0CC0DF", which is a typo) |
| `--sun` | `#FFEC3D` | Yellow backup colour: buttons, highlights |
| `--ink` | `#222220` | Body text |
| `--night` | `#020A18` | Dark theme base (sections with 3D or dark backgrounds) |

The 80/60/40/20% tints from the manual are available as `--blue-80`, `--blue-60` and so on.

**Fonts**

- **Montserrat** is the primary font, used for headlines and body text.
- **Barlow Condensed** is a free stand-in for the licensed *Helvetica Now Condensed*, used for numbers and labels. To use the real font, add the `.woff2` files and change `--f-cond`.
- **Pinyon Script** is used for accents, echoing the manual's script headings.

**Logo assets** (in `public/images/`) were exported straight from the logo PDF:

| File | Use |
| --- | --- |
| `ln-mark.png` | Colour LN mark |
| `ln-mark-white.png` | Double-tone mark with a white L, for blue backgrounds |
| `ln-wordmark.png` | Blue wordmark |
| `ln-wordmark-white.png` | White wordmark |

## Content: swap before going live

All copy, stats, project names, capacities and contact details are **placeholders** written for the demo:

- Stats (8.5 MWp, 650+ systems, and so on): `Hero.tsx` and `Stats.tsx`
- Projects: the `PROJECTS` array in `Projects.tsx`
- Phone and email: `Contact.tsx`. The email comes from the letterhead mockup, but the manual's business card mockup spells it differently, so confirm it with the client.
- Calculator assumptions: `CFG`, `YIELD`, `GRID_CO2` and `subsidy()` in `Calculator.tsx`

## Images and credits

- `farm-wide.jpg` and `field-panels.jpg` come from the client's brand manual.
- `rooftop-home.jpg`, `rooftop-commercial.jpg`, `farm-aerial.jpg`, `panel-close.jpg` and `installer.jpg` come from [Unsplash](https://unsplash.com) and are free under the Unsplash License. Check each photo's license on its Unsplash page before launch.

## Performance and accessibility

- Each WebGL canvas renders only while it's on screen, and pixel density is capped lower on mobile.
- Particle counts drop on smaller screens.
- `prefers-reduced-motion` turns off smooth scrolling, the cursor trail and CSS animations.
- Below 900 px wide, the horizontal project scroll becomes a native swipe carousel and the 3D labels are hidden.
