# Template 05 · Logistics

A VidaKai Studio template: a scroll-driven one-page site for freight forwarders, logistics and supply chain companies.
The demo content is a fictional forwarder, **VidaKai Freight**, moving a container 19,563 km from Shanghai to Duisburg.

## Stack

- **Next.js 16** (App Router, TypeScript), statically prerendered
- **Tailwind CSS 4** for utilities, CSS Modules for components
- **GSAP** (ScrollTrigger, SplitText, Flip) for animation, **Lenis** for smooth scroll
- **WebGL2** (no 3D library) for the hero dots and the globe, **Canvas 2D** for the printed images and the footer wordmark
- **Natural Earth** land outlines (public domain, via `world-atlas`) for the map and the globe

## Run

```bash
npm install
npm run dev
```

```bash
npm run build && npm start
```

## Make it a client's site

| What | Where |
| --- | --- |
| All copy, numbers, routes, stations, countries, media slots | `src/content/site.ts` |
| Colours, easing, header height | `:root` in `src/app/globals.css` |
| Fonts | `src/app/layout.tsx` |
| Logo | `src/components/site/Logo.tsx` |
| Built-in illustrations | `src/lib/scenes.ts` |
| Map and globe land data | `src/content/land.ts` (rebuild with `node scripts/build-land.mjs 110m` or `50m`) |

Media slots take one of two shapes:

```ts
{ type: "scene", scene: "port", alt: "…" }          // built-in illustration, no asset needed
{ type: "image", src: "/img/terminal.jpg", alt: "…" } // a real photo in /public
```

Every image is printed as a halftone, so photos of any colour fit the palette. Use real photos for a client; the scenes are placeholders.

## Sections

### Preloader
A cobalt panel with the logo and a 000–100 counter that closes from the middle.
- Shown once per browser session (an inline script in `layout.tsx` hides it before paint on repeat visits).
- Skipped for reduced motion. Sections wait for it through `onIntro()` in `src/lib/intro.ts`.

### Header
`src/components/site/Header.tsx`
- Text colour follows the section underneath: sections with `data-tone="dark"` get light text.
- Slides away while scrolling down and comes back on the way up.
- The menu is a full-screen panel that wipes down, with rolling links.

### Hero
`src/components/sections/hero/`
- **Dot field (`DotField`):** the hero picture (`site.hero.art`) is resampled into a staggered grid of dots, drawn as WebGL2 points. Darker pixels give bigger dots.
- The dots print in from the top after the preloader. The pointer pushes nearby dots aside and enlarges them, and they settle back when it leaves.
- **Masthead:** today's date, a ticker of services and two live clocks (`site.clocks`).
- **Card:** the pitch, a call to action, three ways in and three numbers. It wipes up, then its contents fade in one by one.
- The hero is sticky, so the next section slides up over it.

### Audiences
`src/components/sections/audiences/`

**Desktop (≥ 900px):**
- The stage pins for 10 screens of scroll.
- Four prints start as a row of columns across the screen and fold into one tall panel (GSAP `Flip.fit`).
- Each print then wipes away upward to show the next, while the counter, the list and the body text follow.

**Phones and reduced motion:** a simple stacked list.

### The route (journey)
`src/components/sections/journey/`

The centrepiece. One GSAP timeline, scrubbed by scroll, runs the whole section.

- **Length:** the section is `stations' spans × 40svh` tall (26svh on phones), with a sticky stage inside. Give a station more `span` to give it more scroll.
- **Map:** an SVG of the land filled with a dot pattern, so it stays sharp at every zoom. Faint graticule lines, a dashed route ahead and a solid line behind.
- **Camera:** the map layer is translated and scaled each frame so the cargo marker stays in place. `zoom` sets each station's closeness, and `whole: 1` pulls back to show the full route.
- **Counter:** distance is real (haversine over `journey.route`). The marker label counts kilometres as you scroll.
- **Each station** has:
  - giant `words` that rise in letter by letter and leave upward
  - `say` narration lines
  - a data `panel`
  - `photos` that drift up past the map at their own speeds
- **Panel kinds:** `route` (live clocks for origin and destination), `checklist`, `partners`, `matrix`, `chain`, `services`, `process`, `answered`, `figures`. Each animates its rows, ticks and marks in its own way.
- **Rail:** one tick per station, spaced by story position. Clicking a label scrolls to that station.
- **Arrival:** the last station opens a full-screen print of the hub from the centre, with an address card.

To change the route, edit the `[lat, lon]` points in `journey.route`, point each station's `at` at a route index, and update the map labels in `STOPS` at the top of `Journey.tsx`.

### Advantage
`src/components/sections/advantage/`
- **Blocks:** each one has a giant word that holds in the middle of the screen while five printed tiles drift past at different speeds.
- **Figure:** an oversized number with a caption and a short paragraph.
- Tile positions and speeds live in `TILES` at the top of the file.

### Insights
`src/components/sections/insights/`
- **List:** hovering or focusing a row opens its summary and shows an arrow.
- **Print:** the large print on the right wipes to that article's picture.
- **Colour reveal:** every print shows its original colours along the pointer's trail, then fades back to ink. You can turn this off per image with `reveal={false}`.

### Three ways in
`src/components/sections/doors/`

Three columns. A cobalt fill rises behind the hovered one, the title rolls and the arrow turns.

### Contact globe
`src/components/sections/contact/`
- **Globe (`Globe`):** about 60,000 points on a Fibonacci sphere, kept where the land mask is solid. Dots facing you are brighter and bigger, and the globe can be dragged.
- **Country picker:** chips for `contact.featured`, plus a searchable list of every entry in `contact.origins`.
- **Arc:** choosing a country draws a great-circle arc to `site.hq`, lifted off the surface, and turns the globe to frame it.
- **Readout:** distance, rough ocean and air transit times, and both local times with the difference. Transit times are estimates from `transitEstimate()` in `src/lib/geo.ts`; adjust the formula per client.
- **Call to action:** the button text names the chosen country.

### Footer
`src/components/site/`
- Newsletter form, services (from the journey's services panel), company links, address and social links.
- **Dotted wordmark (`DotWordmark`):** the name drawn in dots across the full width. Each dot springs away from the pointer and grows near it. It only animates while something moves.

## Shared pieces

| Piece | File | What it does |
| --- | --- | --- |
| `Halftone` | `components/media/Halftone.tsx` | Prints any image or scene as a single-ink halftone. Ink and paper come from `--ht-ink` / `--ht-paper` on a parent. |
| `LineReveal` | `components/motion/LineReveal.tsx` | Lines rise out of a mask with a slight tilt when they enter the screen. |
| `Roll` | `components/ui/Roll.tsx` | Text rolls out and back in on hover of its nearest `[data-roll]`. Pure CSS. |
| `Button` | `components/ui/Button.tsx` | A fill rises from below while the label and arrow roll. |
| `SmoothScroll` | `components/motion/SmoothScroll.tsx` | Lenis on GSAP's ticker, plus smooth in-page `#links`. |

## Accessibility and performance

- All text is HTML. The canvases are decorative or carry an `aria-label`.
- Reduced motion turns off smooth scroll, the preloader, the audiences pin and the pointer effects. The route still follows the scroll, since the reader drives it.
- Canvases only draw while on screen. Halftones are built once they come near the screen and reuse their print while the box is resized.
