# Motion library

Live background motions, animation effects, colour palettes and font pairings for websites. Every piece is one plain-JavaScript ES module with no dependencies, so it works in a static site, Vite, Next.js or React.

## See them

```bash
cd D:\motion-library
python -m http.server 8091
```

Open http://127.0.0.1:8091. The gallery previews every piece live. Backgrounds can be opened full screen, and effects have a Replay button.

## Single files (`standalone/`)

Every piece also exists as its own HTML file, sorted into folders. Open `standalone/index.html`, or double-click any file. No server is needed, and each file has its code, styles and images inside, so you can copy one anywhere or send it to someone.

```
standalone/
  index.html                  list of everything
  backgrounds/*.html          45 full-screen backgrounds (press H to hide the info panel)
  effects/*.html              58 effect demos, one per file
  loaders/                    preloaders and page transitions
  colours/palette-tools.html  generator and curated palettes
  colours/palettes/*.css      one CSS file per palette
  fonts/font-pairings.html    specimens and the type scale
  fonts/pairings/*.css        one CSS file per pairing
```

The folder is generated from the gallery. After adding or changing a piece, rebuild it with `node tools/build-standalone.mjs`.

## Backgrounds (`src/backgrounds/`)

| File | What it is | Call |
|---|---|---|
| `liquid-gradient.js` | Silky colour field that folds into itself; the cursor pulls the folds | `liquidGradient(el, { colors: [a, b, c, d], speed, scale, grain })` |
| `aurora.js` | Curtains of light over a night sky, faint stars | `aurora(el, { colors: [a, b], sky, stars, intensity })` |
| `topography.js` | Living contour map; the cursor raises a hill | `topography(el, { line, bg, accent, density, thickness })` |
| `metaballs.js` | Blobs that merge like mercury; one follows the cursor | `metaballs(el, { color, glow, bg, count, size })` |
| `dot-wave.js` | Halftone grid with travelling waves and cursor ripples | `dotWave(el, { dot, bg, accent, gap })` |
| `flow-field.js` | Particles tracing an invisible current (canvas 2D) | `flowField(el, { colors: [a, b], bg, count, trail, width })` |
| `ferrofluid.js` | Liquid-metal sphere with harmonic ripples (WebGL2) | `ferrofluid(el, { accent, accent2 })` and `.setAmp(n)` |
| `film-grain.js` | 24 fps film grain and warm light leaks, a transparent overlay | `filmGrain(overlayEl, { grain, leak, leak2, leakStrength })` |
| `gradient-mesh.js` | Big soft colour blobs drifting and blending | `gradientMesh(el, { colors: [a, b, c, d], bg, softness })` |
| `silk.js` | Satin folds flowing, sheen on each ridge | `silk(el, { color, shade, sheen, folds })` |
| `caustics.js` | Pool-floor light patterns; the cursor bends the water | `caustics(el, { water, deep, light, scale })` |
| `voronoi.js` | Drifting glass cells with glowing seams | `voronoi(el, { base, cell, edge, glow, size })` |
| `warp-stars.js` | Starfield streaming toward you; the cursor steers | `warpStars(el, { color, tint, bg, density })` |
| `horizon-grid.js` | Perspective grid rolling toward a striped sun | `horizonGrid(el, { line, sky: [a, b], sun, ground, showSun })` |
| `constellation.js` | Points linked by lines, reaching for the cursor (canvas 2D) | `constellation(el, { dot, line, bg, count, link })` |
| `water-ripples.js` | Real wave simulation; drag to make ripples (WebGL2) | `waterRipples(el, { color, deep, light, rain, damping })` |
| `line-terrain.js` | Stacked ridge lines rolling toward you; the cursor lifts a ridge | `lineTerrain(el, { line, bg, accent, lines, height })` |
| `holographic.js` | Iridescent foil; the cursor is the light | `holographic(el, { dark, intensity, scale })` |
| `fireflies.js` | Bokeh lights at different depths that scatter from the cursor (canvas 2D) | `fireflies(el, { colors: [...], bg, count })` |
| `tunnel.js` | Infinite ringed tunnel; the cursor moves the vanishing point | `tunnel(el, { ring, wall, glow, rings, segments })` |
| `dither.js` | Moving gradient in a 1-bit Bayer dither, like risograph | `dither(el, { ink, paper, pixel, contrast })` |
| `smoke.js` | Plumes curling up, lit from below; the cursor swirls them | `smoke(el, { color, bg, glow, density })` |
| `liquid-chrome.js` | Molten polished metal folding slowly; the cursor presses a dent | `liquidChrome(el, { tint, dark, scale })` |
| `halftone.js` | Print-style dot screen with drifting shapes; the cursor swells the dots | `halftone(el, { ink, paper, cell, angle })` |
| `moire.js` | Two ring patterns interfering, op-art style; the cursor holds one centre | `moire(el, { ink, paper, accent, freq })` |
| `gradient-blob.js` | One soft breathing blob with grain, for calm heroes | `gradientBlob(el, { colors: [a, b, c], bg, size, grain })` |
| `ascii.js` | A moving landscape drawn in characters (canvas 2D) | `ascii(el, { ink, accent, bg, cell, chars })` |
| `point-sphere.js` | A 3D point cloud, sphere or torus, that tilts toward the cursor (canvas 2D) | `pointSphere(el, { shape: "sphere" \| "torus", color, accent, count })` |
| `glass-blobs.js` | Raymarched 3D liquid-glass drops that merge and split under studio lights; a drop follows the cursor | `glassBlobs(el, { tint, glow, bg })` |
| `neon-waves.js` | A twisting ribbon of glowing lines; crossings burn brighter | `neonWaves(el, { colors: [a, b], lines, amplitude })` |
| `fluted-glass.js` | Colour blooms seen through reeded glass, with a chromatic edge | `flutedGlass(el, { colors: [4], reeds, refraction })` |
| `light-beams.js` | God rays through haze with dust motes lit only inside the beams | `lightBeams(el, { light, bg, dust, intensity })` |
| `event-horizon.js` | A black hole: lensed accretion disk, photon ring, lensed stars | `eventHorizon(el, { hot, warm, cool, size })` |
| `ocean-sunset.js` | Endless sea with a glittering sun path; the cursor moves the sun | `oceanSunset(el, { skyTop, horizon, sun, deep })` |
| `nebula.js` | Glowing gas clouds, dust lanes and twinkling stars with parallax | `nebula(el, { colors: [a, b, c], density })` |
| `particle-text.js` | Particles assemble into words, burst and re-form; the cursor pushes them (canvas 2D) | `particleText(el, { words: ["Your", "Name"], colors, font, stretch })` |
| `plasma-globe.js` | Electric arcs from a core to the glass; two reach for the cursor | `plasmaGlobe(el, { arc, core, glass, size })` |
| `rain-glass.js` | Rainy night window: bokeh lights, clinging and sliding drops; the cursor wipes fog | `rainGlass(el, { fog, lights })` |
| `misty-peaks.js` | Layered mountain ridges at dawn sinking into mist, with parallax | `mistyPeaks(el, { skyTop, horizon, far, near, mist })` |
| `kaleidoscope.js` | Mirrored flowing colour with stained-glass leading | `kaleidoscope(el, { colors, mirrors })` |
| `soap-bubbles.js` | Rising bubbles with thin-film rainbow skins | `soapBubbles(el, { top, bottom, count })` |
| `spiral-galaxy.js` | A turning spiral galaxy with dust lanes and star-forming knots | `spiralGalaxy(el, { core, arms, knots, armCount })` |
| `cloud-sky.js` | Soft sunlit clouds drifting across a bright sky | `cloudSky(el, { top, horizon, cover })` |
| `ink-bloom.js` | Ink drops blooming and fading on paper; hover to drop ink | `inkBloom(el, { paper, ink, accent, cycle })` |
| `circuit.js` | Circuit traces with racing light pulses (canvas 2D) | `circuit(el, { trace, pulse, grid })` |

Every background takes `speed`. It returns `{ destroy(), canvas }`; the shader ones also return `set(uniform, value)` for live changes, for example `bg.set("uB", "#00C2FF")`.

## Effects (`src/effects/`)

| File | What it does | Call |
|---|---|---|
| `text-rise.js` | Letters, words or lines rise out of a mask | `textRise(el, { by: "chars" \| "words" \| "lines", stagger, duration, trigger })` |
| `text-scramble.js` | Random glyphs decode into the text | `textScramble(el, { trigger: "view" \| "hover" \| "now" })` |
| `split-flap.js` | Departures-board letters flip into place | `splitFlap(el, { tile, ink })` |
| `marquee.js` | Endless band that reacts to scroll speed and direction | `marquee(el, { speed, gap, lean })` |
| `magnetic.js` | Element leans toward the cursor, springs back | `magnetic(el, { strength })` |
| `cursor.js` | Trailing dot; a labelled disc over `[data-cursor]` | `cursor({ color, text, size, big })` |
| `reveal.js` | Curtain, mask or wipe reveal on scroll | `reveal(el, { mode: "curtain" \| "mask" \| "wipe", color })` |
| `word-light.js` | Words light up as you scroll through a paragraph | `wordLight(el, { from, start, end })` |
| `counter.js` | Number rolls up when it enters view | `counter(el, { to, prefix, suffix, decimals })` |
| `glitch.js` | Short RGB-split and scanline burst | `glitch(el, { trigger: "hover" \| "interval" })` |
| `tilt.js` | Card tilts in 3D toward the cursor with a glare | `tilt(el, { max, glare, scale })` |
| `parallax.js` | Layers with `data-depth` move at different speeds | `parallax(scene, { pointer, scroll })` |
| `image-trail.js` | Cursor drops a trail of images that fade | `imageTrail(area, { images: [...], size, spacing })` |
| `typewriter.js` | Types and cycles phrases with a caret | `typewriter(el, { phrases: [...], loop })` |
| `stagger.js` | List or grid items arrive one after another | `stagger(el, { items, each, distance })` |
| `highlight.js` | Marker stroke sweeps behind key words | `highlight(markEls, { color, thickness })` |
| `scroll-progress.js` | Reading-progress bar along the top | `scrollProgress({ color, height, target })` |
| `spotlight.js` | Shared glow follows the cursor across cards | `spotlight(grid, { cards, color, size })` |
| `ripple.js` | Ink ring from the exact click point | `ripple(buttons, { color })` |
| `stack-cards.js` | Cards stick and pile up as you scroll | `stackCards(stack, { top, gap, shrink })` |
| `svg-draw.js` | SVG lines draw themselves on view or with scroll | `svgDraw(svg, { mode: "view" \| "scroll" })` |
| `text-wave.js` | Letters hop in a wave on hover | `textWave(el, { height, stagger })` |
| `odometer.js` | Digits roll on reels; `.set(n)` rolls to a new value | `odometer(el, { value })` |
| `horizontal-scroll.js` | Section pins while vertical scroll slides panels sideways | `horizontalScroll(section, { track })` |
| `skew-scroll.js` | Images lean with scroll speed, spring upright | `skewScroll(images, { max })` |
| `button-fill.js` | Colour floods in from the side the cursor enters | `buttonFill(buttons, { fill, text })` |
| `text-path.js` | Text riding along an SVG curve, moved by scroll or looping | `textPath(svg, { mode: "scroll" \| "loop", from, to })` |
| `pixel-reveal.js` | Images arrive as pixels that sharpen, or behind a cover breaking into blocks | `pixelReveal(img, { mode: "depixel" \| "blocks" })` |
| `variable-proximity.js` | Letters near the cursor swell along variable-font axes | `variableProximity(el, { from: { wght: 300 }, to: { wght: 900 }, radius })` |
| `blur-in.js` | Words come into focus one after another | `blurIn(el, { by: "words", blur, stagger })` |
| `flip-grid.js` | Filter, shuffle or sort a grid; items glide to new places (FLIP) | `flipGrid(grid).filter(fn)` / `.shuffle()` / `.sort(cmp)` |
| `drag-gallery.js` | A row you can grab and fling, with inertia and soft ends | `dragGallery(el, { track, friction, lean })` |
| `tab-indicator.js` | A pill that slides behind the hovered tab and settles on the active one | `tabIndicator(nav, { color, follow: "hover" \| "active" })` |
| `accordion.js` | Native `<details>` that open and close smoothly | `accordion(list, { single: true })` |
| `liquid-image.js` | Hovered images turn to liquid: ripples, motion smear and an RGB fringe (WebGL) | `liquidImage(img, { strength, radius, rgb })` |
| `scatter-text.js` | Letters scatter from the cursor and spring back | `scatterText(el, { radius, force, spin })` |
| `carousel-3d.js` | Cards on a 3D ring; turns by itself, drag to spin with inertia | `carousel3d(el, { speed, tilt })` |
| `card-swipe.js` | A deck you flick through; swiped cards fly off and go to the back | `cardSwipe(stack, { threshold }).next("left" \| "right")` |
| `reveal-lens.js` | A circle follows the cursor and reveals a hidden layer | `revealLens(area, { size })` with a `[data-lens]` child |
| `burst.js` | Confetti from the click point | `burst(buttons, { colors, count })` or `burst().fire(x, y)` |
| `hover-preview.js` | Work list: hovered names show a floating picture that follows the cursor | `hoverPreview(list)` with `data-preview` on rows |
| `expand-panels.js` | Tall panels; the hovered one widens and shows its caption | `expandPanels(row, { grow })` |
| `dock.js` | macOS-style dock magnification with a label | `dock(bar, { max, range })` |
| `scroll-zoom.js` | Pinned hero: a framed picture grows to full screen as you scroll | `scrollZoom(section, { start, length })` |
| `morph-text.js` | Words melt into each other with a liquid threshold blend | `morphText(el, { words, hold, morph })` |
| `shine-text.js` | A band of light sweeps across text, looping or on hover | `shineText(el, { shine, every, trigger })` |
| `roll-link.js` | Link letters roll up and a copy rolls in, staggered | `rollLink(links, { color, stagger })` |
| `elastic-line.js` | A line that bends with the cursor and twangs back like a string | `elasticLine(el, { height, width })` |
| `cursor-trail.js` | A glowing, tapering ribbon follows the cursor (canvas 2D) | `cursorTrail(area, { colors, width, life })` |
| `infinite-canvas.js` | An endless image wall you drag in any direction, with inertia and drift | `infiniteCanvas(el, { images, size, drift })` |
| `image-slider.js` | Slideshow with wipe, circle or split transitions, autoplay and swipe | `imageSlider(el, { style, interval })` |
| `compare-slider.js` | Before and after with a draggable, keyboard-accessible handle | `compareSlider(el, { start })` with a `[data-after]` image |
| `flip-card.js` | Cards turn over in 3D on hover, tap or Enter | `flipCard(cards, { trigger, axis })` |
| `border-beam.js` | A streak of light travels around card borders | `borderBeam(cards, { colors, duration, width })` |
| `column-parallax.js` | Image columns slide at different speeds on scroll | `columnParallax(el, { speeds, distance })` |
| `tile-reveal.js` | An image assembles from flipping tiles on view | `tileReveal(img, { cols, rows, mode })` |

## Loaders and page transitions (`src/loaders/`)

| File | What it does | Call |
|---|---|---|
| `preloader.js` | Covers the page while it loads (follows real image and font loading, capped at `maxWait`), once per session. Styles: `counter`, `split`, `stroke` | `preloader({ style, label, color, accent, svgPath })` returns `{ done }` |
| `page-transition.js` | Cover, navigate, reveal between pages of a multi-page site. Styles: `wipe`, `circle` (grows from the click point), `stack`. Put it on every page. | `pageTransition({ style, color, accent })` returns `{ cover(x, y), uncover() }` |

Effects that play once return `{ play() }` for replaying; continuous ones return `{ destroy() }`.

## Colour palettes (`src/palettes/`)

Every palette uses the same six roles, written as CSS variables: `--bg`, `--surface`, `--ink`, `--muted`, `--accent`, `--accent2`. Build your site's CSS on those and any palette swaps in.

| File | What it gives you |
|---|---|
| `palettes.js` | `PALETTES`: 16 curated palettes (light and dark), each with a name, mood and the six roles. Every `muted` passes 4.5:1 on its background. |
| `color.js` | Tools that work in OKLCH, so steps look even to the eye: `harmony(hex, model)` (monochrome, analogous, complementary, split, triadic, tetradic), `scale(hex)` (50 to 950), `rolePalette(hex, { mode })` (all six roles from one colour, with readable text guaranteed), `contrast(a, b)`, `grade(ratio)`, `ensureContrast(hex, bg, 4.5)`, `toCSS(palette)`, `applyPalette(palette, el)`. |

```js
import { PALETTES } from "./src/palettes/palettes.js";
import { applyPalette, rolePalette } from "./src/palettes/color.js";

applyPalette(PALETTES.find(p => p.id === "midnight"));     // a curated one
applyPalette(rolePalette("#2340D9", { mode: "dark" }));     // or one built from your brand colour
```

## Fonts (`src/fonts/`)

| File | What it gives you |
|---|---|
| `pairings.js` | `PAIRINGS`: 13 free Google Fonts pairings (display + text), including one for Telugu and English. `loadPairing(p)` adds the stylesheet and sets `--font-display` and `--font-text`; `pairingCSS(p)` gives CSS to paste. |
| `type-scale.js` | `typeScale({ base: [16, 19], ratio: [1.2, 1.333] })`: fluid font sizes with `clamp()`, a smaller ratio on phones and a larger one on desktop. `typeScaleCSS(...)` gives `--step--2` to `--step-6`. `RATIOS` lists the classic ratios. |

## Example

```html
<section class="hero" style="position:relative; height:100vh">
  <h1>Yuvaraj Kapaka</h1>
</section>

<script type="module">
  import { liquidGradient } from "./src/backgrounds/liquid-gradient.js";
  import { textRise } from "./src/effects/text-rise.js";

  liquidGradient(document.querySelector(".hero"));
  textRise(document.querySelector("h1"), { by: "chars" });
</script>
```

In React, mount in `useEffect` and return the cleanup:

```jsx
useEffect(() => { const bg = aurora(ref.current); return () => bg.destroy(); }, []);
```

## Built in

- **Pauses** when off-screen or when the tab is hidden, so nothing burns battery in the background.
- **Reduced motion:** backgrounds render one still frame and effects show their final state.
- **No-JS safe:** effects work on your real text, so the content is there without JavaScript.
- **One easing language** (`src/core/util.js`): arrivals are fast then soft, and wipes ease in and out.
- **Shared runners:** shader backgrounds use `src/core/shader-canvas.js`, and canvas-2D ones use `src/core/canvas-loop.js`. Both handle sizing, the pointer, pausing and reduced motion, so a new background is mostly its drawing code.
- **Heavier pieces:** Glass Blobs (raymarched 3D) and Nebula (layered noise) cost the most GPU. Use one per page, in a hero, and they pause when scrolled away.
- **WebGL limit:** browsers allow about 16 live WebGL canvases per page. The gallery mounts previews only while they're on screen; on a real site you'll usually use one or two.

## Credits

The simplex noise in `src/core/shader-canvas.js` is by Ashima Arts and Stefan Gustavson (MIT). The ferrofluid shader is adapted from "Ferrofluid Harmonics" in `D:\motion designs`.
