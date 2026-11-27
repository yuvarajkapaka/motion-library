# Motion library

Live background motions and animation effects for websites. Every piece is one plain-JavaScript ES module with no dependencies, so it works in a static site, Vite, Next.js or React.

## See them

```bash
cd D:\motion-library
python -m http.server 8091
```

Open http://127.0.0.1:8091. The gallery previews every piece live. Backgrounds can be opened full screen, and effects have a Replay button.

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

## Loaders and page transitions (`src/loaders/`)

| File | What it does | Call |
|---|---|---|
| `preloader.js` | Covers the page while it loads (follows real image and font loading, capped at `maxWait`), once per session. Styles: `counter`, `split`, `stroke` | `preloader({ style, label, color, accent, svgPath })` returns `{ done }` |
| `page-transition.js` | Cover, navigate, reveal between pages of a multi-page site. Styles: `wipe`, `circle` (grows from the click point), `stack`. Put it on every page. | `pageTransition({ style, color, accent })` returns `{ cover(x, y), uncover() }` |

Effects that play once return `{ play() }` for replaying; continuous ones return `{ destroy() }`.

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
- **WebGL limit:** browsers allow about 16 live WebGL canvases per page. The gallery mounts previews only while they're on screen; on a real site you'll usually use one or two.

## Credits

The simplex noise in `src/core/shader-canvas.js` is by Ashima Arts and Stefan Gustavson (MIT). The ferrofluid shader is adapted from "Ferrofluid Harmonics" in `D:\motion designs`.
