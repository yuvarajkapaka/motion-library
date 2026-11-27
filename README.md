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
