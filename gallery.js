/* Gallery wiring: builds the background cards, mounts each background only
   while its card is on screen (browsers cap live WebGL canvases), and runs
   every effect demo. */
import { liquidGradient } from "./src/backgrounds/liquid-gradient.js";
import { aurora } from "./src/backgrounds/aurora.js";
import { topography } from "./src/backgrounds/topography.js";
import { metaballs } from "./src/backgrounds/metaballs.js";
import { dotWave } from "./src/backgrounds/dot-wave.js";
import { flowField } from "./src/backgrounds/flow-field.js";
import { ferrofluid } from "./src/backgrounds/ferrofluid.js";
import { filmGrain } from "./src/backgrounds/film-grain.js";
import { gradientMesh } from "./src/backgrounds/gradient-mesh.js";
import { silk } from "./src/backgrounds/silk.js";
import { caustics } from "./src/backgrounds/caustics.js";
import { voronoi } from "./src/backgrounds/voronoi.js";
import { warpStars } from "./src/backgrounds/warp-stars.js";
import { horizonGrid } from "./src/backgrounds/horizon-grid.js";
import { constellation } from "./src/backgrounds/constellation.js";
import { waterRipples } from "./src/backgrounds/water-ripples.js";
import { lineTerrain } from "./src/backgrounds/line-terrain.js";
import { holographic } from "./src/backgrounds/holographic.js";
import { fireflies } from "./src/backgrounds/fireflies.js";
import { tunnel } from "./src/backgrounds/tunnel.js";
import { dither } from "./src/backgrounds/dither.js";
import { smoke } from "./src/backgrounds/smoke.js";
import { liquidChrome } from "./src/backgrounds/liquid-chrome.js";
import { halftone } from "./src/backgrounds/halftone.js";
import { moire } from "./src/backgrounds/moire.js";
import { gradientBlob } from "./src/backgrounds/gradient-blob.js";
import { ascii } from "./src/backgrounds/ascii.js";
import { pointSphere } from "./src/backgrounds/point-sphere.js";
import { glassBlobs } from "./src/backgrounds/glass-blobs.js";
import { neonWaves } from "./src/backgrounds/neon-waves.js";
import { flutedGlass } from "./src/backgrounds/fluted-glass.js";
import { lightBeams } from "./src/backgrounds/light-beams.js";
import { eventHorizon } from "./src/backgrounds/event-horizon.js";
import { oceanSunset } from "./src/backgrounds/ocean-sunset.js";
import { nebula } from "./src/backgrounds/nebula.js";
import { particleText } from "./src/backgrounds/particle-text.js";
import { plasmaGlobe } from "./src/backgrounds/plasma-globe.js";
import { rainGlass } from "./src/backgrounds/rain-glass.js";
import { mistyPeaks } from "./src/backgrounds/misty-peaks.js";
import { kaleidoscope } from "./src/backgrounds/kaleidoscope.js";
import { soapBubbles } from "./src/backgrounds/soap-bubbles.js";
import { spiralGalaxy } from "./src/backgrounds/spiral-galaxy.js";
import { cloudSky } from "./src/backgrounds/cloud-sky.js";
import { inkBloom } from "./src/backgrounds/ink-bloom.js";
import { circuit } from "./src/backgrounds/circuit.js";
import { lava } from "./src/backgrounds/lava.js";
import { marble } from "./src/backgrounds/marble.js";
import { dunes } from "./src/backgrounds/dunes.js";
import { truchet } from "./src/backgrounds/truchet.js";
import { sunburst } from "./src/backgrounds/sunburst.js";
import { codeRain } from "./src/backgrounds/code-rain.js";
import { snowfall } from "./src/backgrounds/snowfall.js";
import { pixelGrid } from "./src/backgrounds/pixel-grid.js";
import { opArt } from "./src/backgrounds/op-art.js";
import { julia } from "./src/backgrounds/julia.js";
import { hexPulse } from "./src/backgrounds/hex-pulse.js";
import { chladni } from "./src/backgrounds/chladni.js";
import { radar } from "./src/backgrounds/radar.js";
import { murmuration } from "./src/backgrounds/murmuration.js";
import { fireworks } from "./src/backgrounds/fireworks.js";
import { warpGrid } from "./src/backgrounds/warp-grid.js";
import { harmonograph } from "./src/backgrounds/harmonograph.js";
import { isoCity } from "./src/backgrounds/iso-city.js";
import { sakura } from "./src/backgrounds/sakura.js";
import { lightning } from "./src/backgrounds/lightning.js";
import { paperWaves } from "./src/backgrounds/paper-waves.js";
import { bauhaus } from "./src/backgrounds/bauhaus.js";
import { plasma } from "./src/backgrounds/plasma.js";
import { shoreline } from "./src/backgrounds/shoreline.js";
import { preloader } from "./src/loaders/preloader.js";
import { pageTransition } from "./src/loaders/page-transition.js";
import { textRise } from "./src/effects/text-rise.js";
import { textScramble } from "./src/effects/text-scramble.js";
import { splitFlap } from "./src/effects/split-flap.js";
import { marquee } from "./src/effects/marquee.js";
import { magnetic } from "./src/effects/magnetic.js";
import { cursor } from "./src/effects/cursor.js";
import { reveal } from "./src/effects/reveal.js";
import { wordLight } from "./src/effects/word-light.js";
import { counter } from "./src/effects/counter.js";
import { glitch } from "./src/effects/glitch.js";
import { tilt } from "./src/effects/tilt.js";
import { parallax } from "./src/effects/parallax.js";
import { imageTrail } from "./src/effects/image-trail.js";
import { typewriter } from "./src/effects/typewriter.js";
import { stagger } from "./src/effects/stagger.js";
import { highlight } from "./src/effects/highlight.js";
import { scrollProgress } from "./src/effects/scroll-progress.js";
import { spotlight } from "./src/effects/spotlight.js";
import { ripple } from "./src/effects/ripple.js";
import { stackCards } from "./src/effects/stack-cards.js";
import { svgDraw } from "./src/effects/svg-draw.js";
import { textWave } from "./src/effects/text-wave.js";
import { odometer } from "./src/effects/odometer.js";
import { horizontalScroll } from "./src/effects/horizontal-scroll.js";
import { skewScroll } from "./src/effects/skew-scroll.js";
import { buttonFill } from "./src/effects/button-fill.js";
import { textPath } from "./src/effects/text-path.js";
import { pixelReveal } from "./src/effects/pixel-reveal.js";
import { variableProximity } from "./src/effects/variable-proximity.js";
import { flipGrid } from "./src/effects/flip-grid.js";
import { dragGallery } from "./src/effects/drag-gallery.js";
import { tabIndicator } from "./src/effects/tab-indicator.js";
import { blurIn } from "./src/effects/blur-in.js";
import { accordion } from "./src/effects/accordion.js";
import { liquidImage } from "./src/effects/liquid-image.js";
import { scatterText } from "./src/effects/scatter-text.js";
import { carousel3d } from "./src/effects/carousel-3d.js";
import { cardSwipe } from "./src/effects/card-swipe.js";
import { revealLens } from "./src/effects/reveal-lens.js";
import { burst } from "./src/effects/burst.js";
import { hoverPreview } from "./src/effects/hover-preview.js";
import { expandPanels } from "./src/effects/expand-panels.js";
import { dock } from "./src/effects/dock.js";
import { scrollZoom } from "./src/effects/scroll-zoom.js";
import { morphText } from "./src/effects/morph-text.js";
import { shineText } from "./src/effects/shine-text.js";
import { rollLink } from "./src/effects/roll-link.js";
import { elasticLine } from "./src/effects/elastic-line.js";
import { cursorTrail } from "./src/effects/cursor-trail.js";
import { infiniteCanvas } from "./src/effects/infinite-canvas.js";
import { imageSlider } from "./src/effects/image-slider.js";
import { compareSlider } from "./src/effects/compare-slider.js";
import { flipCard } from "./src/effects/flip-card.js";
import { borderBeam } from "./src/effects/border-beam.js";
import { columnParallax } from "./src/effects/column-parallax.js";
import { tileReveal } from "./src/effects/tile-reveal.js";
import { scrollSteps } from "./src/effects/scroll-steps.js";
import { circleText } from "./src/effects/circle-text.js";
import { magnifier } from "./src/effects/magnifier.js";
import { menuOverlay } from "./src/effects/menu-overlay.js";
import { backToTop } from "./src/effects/back-to-top.js";
import { timeline } from "./src/effects/timeline.js";
import { echoText } from "./src/effects/echo-text.js";
import { fallText } from "./src/effects/fall-text.js";
import { stickers } from "./src/effects/stickers.js";
import { squiggleLink } from "./src/effects/squiggle-link.js";
import { wordCube } from "./src/effects/word-cube.js";
import { toastStack } from "./src/effects/toast-stack.js";
import { cardExpand } from "./src/effects/card-expand.js";
import { morphPill } from "./src/effects/morph-pill.js";
import { holdButton } from "./src/effects/hold-button.js";
import { reorderList } from "./src/effects/reorder-list.js";
import { checkList } from "./src/effects/check-list.js";
import { chatBubbles } from "./src/effects/chat-bubbles.js";
import { blobMorph } from "./src/effects/blob-morph.js";
import { eyes } from "./src/effects/eyes.js";
import { buddies } from "./src/effects/buddies.js";
import { likeButton } from "./src/effects/like-button.js";
import { themeToggle } from "./src/effects/theme-toggle.js";
import { starRating } from "./src/effects/star-rating.js";
import { floatLabel } from "./src/effects/float-label.js";
import { rangeSlider } from "./src/effects/range-slider.js";
import { sparkles } from "./src/effects/sparkles.js";
import { submitButton } from "./src/effects/submit-button.js";
import { smartNav } from "./src/effects/smart-nav.js";
import { glideTooltip } from "./src/effects/glide-tooltip.js";
import { PALETTES } from "./src/palettes/palettes.js";
import { MODELS, harmony, scale, rolePalette, contrast, grade, toCSS } from "./src/palettes/color.js";
import { PAIRINGS, pairingCSS } from "./src/fonts/pairings.js";
import { RATIOS, typeScale, typeScaleCSS } from "./src/fonts/type-scale.js";

const BACKGROUNDS = [
  { name: "Liquid Gradient", desc: "A silky colour field that folds into itself. The cursor pulls the folds.", run: el => liquidGradient(el), code: `liquidGradient(el, { colors: ["#0B0B10", "#EE4B2B", "#F6D5C8", "#2B0B07"] })` },
  { name: "Aurora", desc: "Curtains of light rippling over a night sky with faint stars. The cursor brightens the curtain it's near.", run: el => aurora(el), code: `aurora(el, { colors: ["#3CFFB0", "#7A5CFF"] })` },
  { name: "Topography", desc: "A living contour map. The terrain breathes; the cursor raises a hill.", run: el => topography(el), code: `topography(el, { line: "#EE4B2B", density: 14 })` },
  { name: "Metaballs", desc: "Blobs that drift, meet and merge like mercury. One follows your cursor.", run: el => metaballs(el), code: `metaballs(el, { color: "#EE4B2B", count: 7 })` },
  { name: "Dot Wave", desc: "A halftone grid; dots swell as waves pass. The cursor sends out ripples.", run: el => dotWave(el), code: `dotWave(el, { gap: 18, accent: "#EE4B2B" })` },
  { name: "Flow Field", desc: "Thousands of particles drifting along an invisible current, leaving silky threads. The cursor stirs it.", run: el => flowField(el), code: `flowField(el, { colors: ["#EE4B2B", "#F2F0EB"], count: 1800 })` },
  { name: "Ferrofluid", desc: "A liquid-metal sphere rippled by harmonic waves; ripples lean toward the cursor.", run: el => ferrofluid(el, { accent: "#EE4B2B", accent2: "#F4F1EC" }), code: `ferrofluid(el, { accent: "#EE4B2B" })`, square: true },
  { name: "Film Grain", desc: "Moving 16mm grain and warm light leaks. A transparent texture you lay over any section.", run: el => filmGrain(el), code: `filmGrain(overlayEl, { grain: .09, leakStrength: .5 })`, overlay: true },
  { name: "Gradient Mesh", desc: "Big soft blobs of colour drifting and blending. Calm, bright, polished.", run: el => gradientMesh(el), code: `gradientMesh(el, { colors: ["#EE4B2B", "#FFB199", "#7A5CFF", "#00C2FF"] })` },
  { name: "Silk", desc: "Folds of satin flowing slowly, catching a sheen on each ridge. The cursor calms the folds.", run: el => silk(el), code: `silk(el, { color: "#B8321C", sheen: "#FFD2C4" })` },
  { name: "Caustics", desc: "The shifting web of light on the floor of a pool. The cursor bends the water.", run: el => caustics(el), code: `caustics(el, { water: "#05303B", light: "#C4FFF6" })` },
  { name: "Voronoi", desc: "Drifting cells like frosted glass tiles with glowing seams; cells near the cursor light up.", run: el => voronoi(el), code: `voronoi(el, { edge: "#EE4B2B", size: 6 })` },
  { name: "Warp Stars", desc: "A starfield streaming toward you; near stars stretch into streaks. The cursor steers.", run: el => warpStars(el), code: `warpStars(el, { tint: "#FF8A6B" })` },
  { name: "Horizon Grid", desc: "A glowing perspective grid rolling toward a striped sun. The cursor tilts the view.", run: el => horizonGrid(el), code: `horizonGrid(el, { line: "#FF3D7F", sun: "#FFB347" })` },
  { name: "Constellation", desc: "Drifting points joined by fine lines; nearby points reach out to your cursor.", run: el => constellation(el), code: `constellation(el, { line: "#EE4B2B", count: 90 })` },
  { name: "Water Ripples", desc: "A real wave simulation: drag the cursor to make ripples that spread, bounce and fade.", run: el => waterRipples(el), code: `waterRipples(el, { color: "#08262E", rain: true })` },
  { name: "Line Terrain", desc: "Stacked ridge lines of a landscape rolling toward you, each hiding the ones behind. The cursor lifts a ridge.", run: el => lineTerrain(el), code: `lineTerrain(el, { lines: 46, accent: "#EE4B2B" })` },
  { name: "Holographic Foil", desc: "Iridescent film shifting through the spectrum as it ripples. The cursor is the light.", run: el => holographic(el), code: `holographic(el, { intensity: 1 })` },
  { name: "Fireflies", desc: "Soft lights at different depths; near ones blur into bokeh. They scatter from your cursor.", run: el => fireflies(el), code: `fireflies(el, { colors: ["#FFD27A", "#EE4B2B"], count: 70 })` },
  { name: "Infinite Tunnel", desc: "Flying down a ringed tube forever. The cursor shifts the vanishing point.", run: el => tunnel(el), code: `tunnel(el, { ring: "#EE4B2B", rings: 10 })` },
  { name: "Dither Gradient", desc: "A moving gradient drawn with a 1-bit dither pattern, like a risograph print.", run: el => dither(el), code: `dither(el, { ink: "#0E0E0E", paper: "#EE4B2B", pixel: 3 })` },
  { name: "Smoke", desc: "Plumes curling upward, lit warm from below. The cursor stirs a swirl.", run: el => smoke(el), code: `smoke(el, { glow: "#EE4B2B" })` },
  { name: "Liquid Chrome", desc: "Molten polished metal folding slowly, with reflections sliding along each fold. The cursor presses a dent.", run: el => liquidChrome(el), code: `liquidChrome(el, { tint: "#EE4B2B" })` },
  { name: "Halftone", desc: "A print-style dot screen; shapes drift across it as the dots grow and shrink. The cursor swells the dots.", run: el => halftone(el), code: `halftone(el, { ink: "#EE4B2B", paper: "#0E0E0E", cell: 12 })` },
  { name: "Moiré", desc: "Two sets of fine rings drifting over each other, making large ghostly patterns. The cursor holds one centre.", run: el => moire(el), code: `moire(el, { ink: "#F2F0EB", freq: 150 })` },
  { name: "Gradient Blob", desc: "One soft organic shape, breathing and shifting colour, with fine grain. The cursor pulls it.", run: el => gradientBlob(el), code: `gradientBlob(el, { colors: ["#EE4B2B", "#FF9A62", "#7A5CFF"] })` },
  { name: "ASCII Field", desc: "A moving landscape drawn in characters; bright spots turn red. The cursor sends a ripple through the text.", run: el => ascii(el), code: `ascii(el, { accent: "#EE4B2B", cell: 14 })` },
  { name: "Point Sphere", desc: "A 3D cloud of points turning slowly as waves ripple through it. Move across it to tilt. Also comes as a torus.", run: el => pointSphere(el), code: `pointSphere(el, { shape: "sphere" | "torus", count: 1600 })` },
  { name: "Glass Blobs", desc: "Glossy 3D drops of liquid glass that drift, merge and split under studio lights, with a soap-film sheen. A drop follows your cursor.", run: el => glassBlobs(el), code: `glassBlobs(el, { tint: "#FF5A36", glow: "#8A7CFF" })` },
  { name: "Neon Waves", desc: "A ribbon of glowing lines flowing and twisting across the screen; crossings burn brighter. The ribbon leans to your cursor.", run: el => neonWaves(el), code: `neonWaves(el, { colors: ["#FF4D2E", "#8B6CFF"], lines: 18 })` },
  { name: "Fluted Glass", desc: "Soft colour blooms seen through reeded glass, each reed a little lens with a rainbow edge. One bloom follows your cursor.", run: el => flutedGlass(el), code: `flutedGlass(el, { colors: ["#EE4B2B", "#FF9A62", "#7A5CFF", "#FFD2C4"], reeds: 18 })` },
  { name: "Light Beams", desc: "Shafts of light pouring through haze, slowly sweeping, with dust that only shows inside the beams. The cursor moves the light.", run: el => lightBeams(el), code: `lightBeams(el, { light: "#FFD9A8" })` },
  { name: "Event Horizon", desc: "A black hole with a blazing accretion disk bent over the top by gravity, a photon ring and lensed stars. The cursor tilts the view.", run: el => eventHorizon(el), code: `eventHorizon(el, { warm: "#FF8A3D", size: .1 })` },
  { name: "Ocean Sunset", desc: "An endless sea under a low sun; the waves glitter in a path toward you and fade into haze. The cursor moves the sun.", run: el => oceanSunset(el), code: `oceanSunset(el, { horizon: "#FF8A5B", sun: "#FFB36B" })` },
  { name: "Nebula", desc: "Churning clouds of glowing gas with bright cores, dark dust lanes and twinkling stars, with gentle parallax under the cursor.", run: el => nebula(el), code: `nebula(el, { colors: ["#4A2BC2", "#E8406A", "#FFC39A"] })` },
  { name: "Particle Text", desc: "Thousands of particles assemble into a word, hold, burst and re-form as the next. The cursor pushes them like sand.", run: el => particleText(el, { words: ["Motion", "Library", "Yuvaraj"] }), code: `particleText(el, { words: ["Your", "Name"] })` },
  { name: "Plasma Globe", desc: "Electric tendrils crackle from a glowing core to the glass. Hover and two arcs reach for your cursor.", run: el => plasmaGlobe(el), code: `plasmaGlobe(el, { arc: "#B78CFF", core: "#FF5AA8" })` },
  { name: "Rain on Glass", desc: "A rainy window at night: city lights in bokeh, clinging drops, and drops sliding down. The cursor wipes the fog.", run: el => rainGlass(el), code: `rainGlass(el, { fog: "#9AA3B5" })` },
  { name: "Misty Peaks", desc: "Layer after layer of ridges at dawn, each sinking into valley mist, drifting past slowly. The cursor adds parallax.", run: el => mistyPeaks(el), code: `mistyPeaks(el, { horizon: "#F4C7A5", near: "#262238" })` },
  { name: "Kaleidoscope", desc: "Flowing colour mirrored into a turning rosette with stained-glass leading. The cursor shifts what the mirrors see.", run: el => kaleidoscope(el), code: `kaleidoscope(el, { colors: ["#1B1446", "#EE4B2B", "#FFD27A"], mirrors: 8 })` },
  { name: "Soap Bubbles", desc: "Bubbles drift upward with swirling rainbow skins and a window of light. They edge away from your cursor.", run: el => soapBubbles(el), code: `soapBubbles(el, { count: 10 })` },
  { name: "Spiral Galaxy", desc: "A turning spiral galaxy: golden core, blue arms with pink star-forming knots and dark dust lanes. The cursor tilts it.", run: el => spiralGalaxy(el), code: `spiralGalaxy(el, { arms: "#9CC4FF", armCount: 2 })` },
  { name: "Cloud Sky", desc: "Soft clouds drift across a bright sky, silver on the sun side and blue-grey underneath. Calm and friendly.", run: el => cloudSky(el), code: `cloudSky(el, { cover: .5 })` },
  { name: "Ink Bloom", desc: "Drops of ink bloom in feathery tendrils on paper-white, then fade as new ones land. Hover to drop ink at the cursor.", run: el => inkBloom(el), code: `inkBloom(el, { ink: "#1B1F3B", accent: "#EE4B2B" })` },
  { name: "Circuit", desc: "Fine circuit traces with pulses of light racing along them; pads flash on arrival. Pulses fire from traces near the cursor.", run: el => circuit(el), code: `circuit(el, { pulse: "#EE4B2B", grid: 22 })` },
  { name: "Lava", desc: "A slow river of magma under a cooling crust: dark plates drift and crack, and the seams glow orange to white-hot. The cursor heats the crust.", run: el => lava(el), code: `lava(el, { hot: "#FF4A12", core: "#FFE08A", scale: 2.4 })` },
  { name: "Marble", desc: "Polished stone with veins that swirl very slowly, and threads of gold catching a moving light. The cursor stirs the stone.", run: el => marble(el), code: `marble(el, { stone: "#EEEAE3", gold: "#C9A35B" })` },
  { name: "Sand Dunes", desc: "Rows of dunes rolling past under a warm sky; each crest splits a sunlit face from a shadowed one, with wind ripples up close and haze far off. The cursor adds parallax.", run: el => dunes(el), code: `dunes(el, { light: "#F2B27A", shade: "#9A4E35" })` },
  { name: "Truchet", desc: "Quarter-circle tiles join into endless winding paths; tiles keep turning, so the maze re-routes itself as a colour wave passes. Tiles under the cursor spin.", run: el => truchet(el), code: `truchet(el, { accent: "#EE4B2B", tiles: 9 })` },
  { name: "Sunburst", desc: "Retro rays turning around a glowing sun, with a spiral twist and a little print grain. The cursor moves the centre.", run: el => sunburst(el, { twist: .5 }), code: `sunburst(el, { rays: 24, twist: .5 })` },
  { name: "Code Rain", desc: "Columns of glyphs falling at their own speeds, bright heads and fading tails, flickering as they fall. Columns near the cursor speed up and turn red.", run: el => codeRain(el), code: `codeRain(el, { color: "#3CFF8F", accent: "#EE4B2B", chars: "01" })` },
  { name: "Snowfall", desc: "Flakes at three depths drifting down a night sky; near ones blur into soft bokeh. The cursor sets the wind.", run: el => snowfall(el), code: `snowfall(el, { sky: ["#0B1426", "#2B3C5E"], count: 220 })` },
  { name: "Pixel Grid", desc: "A field of small squares breathing in a slow wave, with cells sparkling at random. The cursor lights the squares it passes and leaves a cooling trail.", run: el => pixelGrid(el), code: `pixelGrid(el, { on: "#EE4B2B", cell: 16, gap: 3 })` },
  { name: "Op Art", desc: "Bold black and white bands bent by slow invisible lenses, so the page seems to bulge and breathe; the bulges warm to red. The cursor is a third lens.", run: el => opArt(el), code: `opArt(el, { ink: "#0E0E0E", paper: "#F2F0EB", bands: 16 })` },
  { name: "Julia Set", desc: "A fractal that never holds still: spirals, sea-horse tails and lightning branches grow and melt into each other as colour flows out through the bands. The cursor nudges its seed.", run: el => julia(el), code: `julia(el, { colors: ["#0B0614", "#EE4B2B", "#FFD27A"], zoom: 1 })` },
  { name: "Hex Pulse", desc: "A honeycomb with slow waves of light rolling across it and single cells flickering on. Cells under the cursor glow, then cool off.", run: el => hexPulse(el), code: `hexPulse(el, { accent: "#EE4B2B", size: 9 })` },
  { name: "Chladni", desc: "Sand on a vibrating plate: when the tone changes the grains shiver loose and gather along new still lines, drawing one symmetric figure after another. Touch the plate to send a ripple.", run: el => chladni(el), code: `chladni(el, { plate: "#16130F", sand: "#F2D9A6" })` },
  { name: "Radar", desc: "A sweeping beam with a phosphor afterglow over range rings; blips flare as it passes, then fade. The cursor is a contact it picks up in red.", run: el => radar(el), code: `radar(el, { line: "#2BFF88", contact: "#EE4B2B", rpm: 11 })` },
  { name: "Murmuration", desc: "A flock of starlings at dusk. Each bird only follows its neighbours, and the flock pours and folds across the sky as one. The cursor is a hawk: they split around it.", run: el => murmuration(el), code: `murmuration(el, { sky: ["#F6C49A", "#5B4A7A"], count: 420 })` },
  { name: "Fireworks", desc: "Rockets climb and burst into peonies, rings and drooping willows that fall through their own smoke. Shells aim toward the cursor; click to launch one right there.", run: el => fireworks(el), code: `fireworks(el, { colors: ["#EE4B2B", "#FFD27A", "#7A5CFF"], rate: 1 })` },
  { name: "Warp Grid", desc: "Grid lines bent by wandering gravity wells, like a spacetime diagram. The mesh is on springs, so it wobbles before it settles; the cursor is a heavy well.", run: el => warpGrid(el), code: `warpGrid(el, { accent: "#EE4B2B", gap: 34, pull: 1 })` },
  { name: "Harmonograph", desc: "A pen on swinging pendulums draws looping figures in light that slowly wind down, fade, and give way to the next. The cursor detunes the pendulums.", run: el => harmonograph(el), code: `harmonograph(el, { colors: ["#EE4B2B", "#FFD27A"], decay: 1 })` },
  { name: "Iso City", desc: "An isometric field of blocks rising and falling in slow waves, like a city breathing; tall ones warm to red. Blocks under the cursor lift up.", run: el => isoCity(el), code: `isoCity(el, { accent: "#EE4B2B", tile: 64 })` },
  { name: "Sakura", desc: "Cherry blossom petals tumbling through a dusk sky, each one spinning and flipping as it falls, far ones faint and near ones large. The cursor is a breeze that blows them aside.", run: el => sakura(el), code: `sakura(el, { sky: ["#241B47", "#F0A9BC"], count: 120 })` },
  { name: "Lightning Storm", desc: "Heavy clouds rolling through a night of rain; now and then a jagged bolt forks down and lights the clouds from inside, flickering as it fades. Hover and the bolts strike at the cursor.", run: el => lightning(el), code: `lightning(el, { bolt: "#CFE0FF", every: 2.6, rain: 1 })` },
  { name: "Paper Waves", desc: "Layers of cut paper stacked to the horizon, each edge a slow wave of its own, each casting a soft shadow on the one behind, under a low sun. The cursor lifts the paper.", run: el => paperWaves(el), code: `paperWaves(el, { from: "#FFC9A8", to: "#2E1846", layers: 7 })` },
  { name: "Bauhaus", desc: "A grid of bold tiles in primary colours: quarter circles, half moons, rings, triangles and bars. A few turn or swap shape on every beat, and the tile under the cursor turns as you pass.", run: el => bauhaus(el), code: `bauhaus(el, { colors: ["#D7261E", "#1F4E9C", "#F2B705", "#111111"], tiles: 7 })` },
  { name: "Plasma", desc: "The classic demoscene plasma in a modern palette: rolling sums of waves mapped to three colours. Add bands for a posterised retro look. The cursor drops a ripple.", run: el => plasma(el), code: `plasma(el, { colors: ["#1B0B3A", "#FF3D7F", "#FFC857"], bands: 0 })` },
  { name: "Shoreline", desc: "A beach from above: turquoise water deepening out to sea, swell rolling in, and each wave washing up the sand in a lace of foam before sliding back and leaving the sand wet. The cursor pulls the water.", run: el => shoreline(el), code: `shoreline(el, { sand: "#EBD3A8", shallow: "#47D6C8", deep: "#0B4F7A" })` },
];

/* ---------- Background cards ---------- */
const grid = document.getElementById("bgGrid");
// Most backgrounds are WebGL shaders. If the browser has WebGL off, say so once instead of showing blank cards.
if (!document.createElement("canvas").getContext("webgl")) {
  const note = document.createElement("p"); note.className = "gl-note"; note.setAttribute("role", "note");
  note.innerHTML = "<b>WebGL is switched off in this browser</b>, so most backgrounds can't draw. In Chrome or Edge, turn on <b>Settings → System → Use graphics acceleration when available</b> and relaunch; <code>chrome://gpu</code> should then list WebGL as hardware accelerated. The canvas backgrounds (Flow Field, Constellation, Code Rain, Snowfall and others) still work.";
  grid.before(note);
}
/* Backgrounds mount one at a time, a few frames apart, cards on screen first. Each one creates a WebGL context and
   compiles a shader; starting a whole row in one frame (a fast scroll, a jump from the nav) froze the page. */
const queue = new Map();             // card element -> mount job
let pumping = false;
const pump = () => {
  if (!queue.size) { pumping = false; return; }
  const vh = innerHeight, all = [...queue.keys()];
  const next = all.find(el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh; }) || all[0];
  const job = queue.get(next); queue.delete(next); job();
  setTimeout(() => requestAnimationFrame(pump), 60);
};
const enqueue = (el, job) => { queue.set(el, job); if (!pumping) { pumping = true; requestAnimationFrame(pump); } };
BACKGROUNDS.forEach((b, i) => {
  const card = document.createElement("article");
  card.className = "card";
  card.id = "bg-" + b.name.toLowerCase().replace(/[^a-z]+/g, "-");
  card.innerHTML = `
    <div class="stage${b.overlay ? " overlay-demo" : ""}"><span class="label">${b.name}</span><button class="open" type="button">Full screen</button></div>
    <h3>${b.name}</h3><p>${b.desc}</p><code>${b.code.replace(/</g, "&lt;")}</code>`;
  grid.append(card);
  const stage = card.querySelector(".stage");
  let fx = null;
  // Mount while visible, destroy when far away: keeps live WebGL contexts low.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!fx) enqueue(stage, () => { fx = b.run(stage); }); }
    else { queue.delete(stage); if (fx) { fx.destroy(); fx = null; } }
  }, { rootMargin: "200px 0px" }).observe(stage);
  card.querySelector(".open").addEventListener("click", () => openFull(i));
});

/* ---------- Full-screen preview ---------- */
const full = document.getElementById("full"), fullStage = document.getElementById("fullStage"), fullName = document.getElementById("fullName");
let fullFx = null, lastFocus = null;
const openFull = i => {
  lastFocus = document.activeElement;
  full.hidden = false; document.body.style.overflow = "hidden";
  fullName.textContent = BACKGROUNDS[i].name;
  fullStage.innerHTML = "";
  fullStage.style.background = BACKGROUNDS[i].overlay ? "linear-gradient(135deg,#1b1b1b,#0b0b0b)" : "";
  if (BACKGROUNDS[i].square) { const box = document.createElement("div"); box.style.cssText = "position:absolute;left:50%;top:50%;width:min(90vh,90vw);aspect-ratio:1;translate:-50% -50%"; fullStage.append(box); fullFx = BACKGROUNDS[i].run(box); fullStage.style.background = "#0E0E0E"; }
  else fullFx = BACKGROUNDS[i].run(fullStage);
  document.getElementById("fullClose").focus();
};
const closeFull = () => { fullFx?.destroy(); fullFx = null; full.hidden = true; document.body.style.overflow = ""; lastFocus?.focus(); };
document.getElementById("fullClose").addEventListener("click", closeFull);
addEventListener("keydown", e => { if (e.key === "Escape" && !full.hidden) closeFull(); });

/* ---------- Effects ---------- */
textRise(document.querySelector(".fx-rise-now"), { by: "words", trigger: "now", stagger: 70, delay: 150 });
const demo = name => document.querySelector(`[data-fx="${name}"] [data-demo]`);
const handles = {};
/* One entry per effect card (its data-fx name). Keep each entry on one line:
   tools/build-standalone.mjs reads them to make the single-file pages. */
const FX = {
  textRise: () => { handles.textRise = textRise(demo("textRise"), { by: "chars" }); },
  textRiseLines: () => { handles.textRiseLines = textRise(demo("textRiseLines"), { by: "lines" }); },
  textScramble: () => { handles.textScramble = textScramble(demo("textScramble")); },
  splitFlap: () => { handles.splitFlap = splitFlap(demo("splitFlap")); },
  marquee: () => { marquee(demo("marquee"), { speed: 70 }); },
  magnetic: () => { magnetic(demo("magnetic")); },
  cursor: () => { cursor({ color: "#EE4B2B" }); },
  revealCurtain: () => { handles.revealCurtain = reveal(demo("revealCurtain"), { mode: "curtain" }); },
  revealMask: () => { handles.revealMask = reveal(demo("revealMask"), { mode: "mask" }); },
  wordLight: () => { wordLight(demo("wordLight")); },
  counter: () => { handles.counter = counter(demo("counter")); },
  glitch: () => { handles.glitch = glitch(demo("glitch"), { trigger: "hover" }); },
  tilt: () => { tilt(demo("tilt"), { max: 12 }); },
  parallax: () => { parallax(demo("parallax"), { pointer: 40 }); },
  imageTrail: () => { imageTrail(demo("imageTrail"), { images: ["assets/sample.webp", "assets/campus-board.webp", "assets/dub-review.webp", "assets/finova.webp", "assets/dukaan-studio.webp"], size: 240 }); },
  typewriter: () => { typewriter(demo("typewriter"), { phrases: ["build apps.", "ship AI tools.", "design with motion.", "love good type."] }); },
  stagger: () => { handles.stagger = stagger(demo("stagger")); },
  highlight: () => { highlight(document.querySelectorAll('[data-fx="highlight"] mark')); },
  scrollProgress: () => { scrollProgress({ color: "#EE4B2B" }); },
  spotlight: () => { spotlight(demo("spotlight"), { color: "#EE4B2B" }); },
  ripple: () => { ripple(demo("ripple"), { color: "rgba(255,255,255,.55)" }); },
  stackCards: () => { stackCards(demo("stackCards"), { top: 90 }); },
  svgDraw: () => { handles.svgDraw = svgDraw(demo("svgDraw")); },
  textWave: () => { textWave(demo("textWave")); },
  odometer: () => { const odo = odometer(demo("odometer"), { value: 2026 }); handles.odometer = { play: () => odo.set(Math.floor(1000 + Math.random() * 98000)) }; },
  buttonFill: () => { buttonFill(demo("buttonFill"), { fill: "#EE4B2B", text: "#0E0E0E" }); },
  skewScroll: () => { skewScroll(document.querySelectorAll('[data-fx="skewScroll"] img'), { max: 7 }); },
  horizontalScroll: () => { horizontalScroll(demo("horizontalScroll"), { track: ".hs-track" }); },
  textPath: () => { textPath(demo("textPath"), { mode: "scroll", from: 4, to: -48 }); },
  pixelReveal: () => { const a = pixelReveal(demo("pixelReveal"), { mode: "depixel" }), b = pixelReveal(document.querySelector('[data-fx="pixelReveal"] [data-demo2]'), { mode: "blocks", block: 34 }); handles.pixelReveal = { play: () => { a.play(); b.play(); } }; },
  variableProximity: () => { variableProximity(demo("variableProximity"), { from: { wght: 300, wdth: 100 }, to: { wght: 900, wdth: 62 }, radius: 220 }); },
  blurIn: () => { handles.blurIn = blurIn(demo("blurIn")); },
  flipGrid: () => { const flip = flipGrid(demo("flipGrid")); const bar = [...document.querySelectorAll(".flip-bar button")]; bar.forEach(b => b.addEventListener("click", () => { if (b.dataset.f === "shuffle") return flip.shuffle(); bar.forEach(x => x.classList.toggle("on", x === b)); flip.filter(el => b.dataset.f === "all" || el.dataset.tag === b.dataset.f); })); },
  dragGallery: () => { dragGallery(demo("dragGallery"), { track: ".drag-track" }); },
  tabIndicator: () => { tabIndicator(demo("tabIndicator"), { color: "#EE4B2B" }); demo("tabIndicator").addEventListener("click", e => e.preventDefault()); },
  accordion: () => { accordion(demo("accordion"), { single: true }); },
  liquidImage: () => { liquidImage(demo("liquidImage"), { strength: 1 }); },
  scatterText: () => { scatterText(demo("scatterText"), { radius: 140 }); },
  carousel3d: () => { carousel3d(demo("carousel3d"), { speed: 9 }); },
  cardSwipe: () => { const deck = cardSwipe(demo("cardSwipe")); document.querySelectorAll('[data-fx="cardSwipe"] [data-dir]').forEach(b => b.addEventListener("click", () => deck.next(b.dataset.dir))); },
  revealLens: () => { revealLens(demo("revealLens"), { size: 150 }); },
  burst: () => { burst(demo("burst")); },
  hoverPreview: () => { hoverPreview(demo("hoverPreview"), { width: 360 }); },
  expandPanels: () => { expandPanels(demo("expandPanels"), { grow: 4.5 }); },
  dock: () => { dock(demo("dock"), { max: 1.8 }); demo("dock").addEventListener("click", e => e.preventDefault()); },
  scrollZoom: () => { scrollZoom(demo("scrollZoom"), { start: .34 }); },
  morphText: () => { morphText(demo("morphText")); },
  shineText: () => { shineText(demo("shineText"), { every: 2600 }); },
  rollLink: () => { const nav = demo("rollLink"); rollLink(nav.querySelectorAll("a"), { color: "#EE4B2B" }); nav.addEventListener("click", e => e.preventDefault()); },
  infiniteCanvas: () => { infiniteCanvas(demo("infiniteCanvas"), { images: ["assets/art-ocean-sunset.webp", "assets/art-event-horizon.webp", "assets/art-fluted-glass.webp", "assets/art-glass-blobs.webp", "assets/art-nebula.webp", "assets/art-light-beams.webp", "assets/art-neon-waves.webp", "assets/finova.webp", "assets/dub-review.webp", "assets/dukaan-studio.webp", "assets/campus-board.webp"], size: 200 }); },
  elasticLine: () => { demo("elasticLine").querySelectorAll(":scope > div").forEach(d => elasticLine(d, { height: 50 })); },
  cursorTrail: () => { cursorTrail(demo("cursorTrail")); },
  tileReveal: () => { handles.tileReveal = tileReveal(demo("tileReveal"), { cols: 8, rows: 5 }); },
  imageSlider: () => { const s = imageSlider(demo("imageSlider")); const ui = document.querySelector('[data-fx="imageSlider"] .slider-ui'); ui.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.s; if (k === "prev") return s.prev(); if (k === "next") return s.next(); s.setStyle(k); ui.querySelectorAll(".seg button").forEach(x => x.classList.toggle("on", x === b)); s.next(); }); },
  compareSlider: () => { compareSlider(demo("compareSlider"), { start: 45 }); },
  flipCard: () => { flipCard(demo("flipCard").querySelectorAll(".flip")); },
  borderBeam: () => { borderBeam(demo("borderBeam").querySelectorAll(".beam-card")); },
  columnParallax: () => { columnParallax(demo("columnParallax"), { distance: 160 }); },
  scrollSteps: () => { scrollSteps(demo("scrollSteps")); },
  circleText: () => { circleText(demo("circleText"), { speed: 16 }); },
  magnifier: () => { magnifier(demo("magnifier"), { zoom: 2.6 }); },
  menuOverlay: () => { const card = document.querySelector('[data-fx="menuOverlay"]'), panel = card.querySelector(".menu-panel"); menuOverlay(card.querySelector(".menu-btn"), panel); panel.addEventListener("click", e => e.preventDefault()); },
  backToTop: () => { backToTop(demo("backToTop"), { show: 0 }); },
  timeline: () => { timeline(demo("timeline"), { color: "#EE4B2B" }); },
  echoText: () => { echoText(demo("echoText")); },
  fallText: () => { handles.fallText = fallText(demo("fallText")); },
  stickers: () => { stickers(demo("stickers")); },
  squiggleLink: () => { const nav = demo("squiggleLink"); squiggleLink(nav.querySelectorAll("a"), { color: "#EE4B2B" }); nav.addEventListener("click", e => e.preventDefault()); },
  wordCube: () => { wordCube(demo("wordCube")); },
  toastStack: () => { const t = toastStack(demo("toastStack"), { max: 3 }), msgs = [["Saved", "Your changes are live."], ["Invite sent", "Sam will get an email."], ["Uploaded", "3 photos added to Trips."], ["Copied", "Link copied to the clipboard."]]; let n = 0; document.querySelector('[data-fx="toastStack"] .toast-btn').addEventListener("click", () => { const [title, text] = msgs[n++ % msgs.length]; t.push(text, { title }); }); },
  morphPill: () => { const card = document.querySelector('[data-fx="morphPill"]'), pill = morphPill(demo("morphPill"), { states: { idle: '<span class="pill-dot"></span>', call: '<span class="pill-row"><b class="pill-av">AK</b><span>Incoming call</span><i class="pill-no">&#10005;</i><i class="pill-ok">&#10003;</i></span>', timer: '<span class="pill-row"><span class="pill-ring"></span><b class="pill-num">04:59</b></span>', music: '<span class="pill-music"><b class="pill-art"></b><span class="pill-song"><b>Midnight Drive</b><small>Neon Waves</small></span><span class="pill-bars"><i></i><i></i><i></i><i></i></span></span>' } }); card.querySelectorAll("[data-pill]").forEach(b => b.addEventListener("click", () => { pill.set(b.dataset.pill); card.querySelectorAll("[data-pill]").forEach(x => x.classList.toggle("on", x === b)); })); },
  cardExpand: () => { cardExpand(demo("cardExpand")); },
  holdButton: () => { holdButton(demo("holdButton"), { duration: 1400, resetAfter: 2200, doneLabel: "Deleted" }); },
  submitButton: () => { let n = 0; submitButton(demo("submitButton"), { success: "Sent", error: "Failed, try again", action: () => new Promise((ok, no) => setTimeout(++n % 3 ? ok : no, 1400)) }); },
  reorderList: () => { reorderList(demo("reorderList")); },
  checkList: () => { checkList(demo("checkList"), { color: "#EE4B2B" }); },
  chatBubbles: () => { handles.chatBubbles = chatBubbles(demo("chatBubbles"), { messages: [{ from: "them", text: "Is the new site live yet?" }, { from: "me", text: "Going up tonight" }, { from: "them", text: "Does the background still follow the cursor?" }, { from: "me", text: "It does, and it pauses off-screen now." }, { from: "them", text: "Perfect. Ship it." }] }); },
  smartNav: () => { const phone = demo("smartNav"); smartNav(phone.querySelector(".sn-bar"), { scroller: phone, offset: 40 }); },
  glideTooltip: () => { const bar = demo("glideTooltip"); glideTooltip(bar.querySelectorAll("[data-tip]"), { container: bar.parentElement }); },
  blobMorph: () => { blobMorph(demo("blobMorph")); },
  eyes: () => { eyes(demo("eyes")); },
  buddies: () => { buddies(demo("buddies"), { sleep: 12 }); },
  likeButton: () => { likeButton(demo("likeButton"), { count: 128 }); },
  themeToggle: () => { const card = document.querySelector('[data-fx="themeToggle"] .demo-theme'); themeToggle(demo("themeToggle"), { onChange: dark => card.classList.toggle("is-dark", dark) }); },
  starRating: () => { starRating(demo("starRating"), { labels: ["Awful", "Meh", "Okay", "Good", "Loved it"] }); },
  floatLabel: () => { floatLabel(demo("floatLabel").querySelectorAll(".fl"), { color: "#EE4B2B" }); },
  rangeSlider: () => { const r = demo("rangeSlider"); rangeSlider(r.querySelector('[name="volume"]'), { format: v => v + "%" }); rangeSlider(r.querySelector('[name="budget"]'), { color: "#7A5CFF", format: v => "₹" + Number(v).toLocaleString("en-IN") }); },
  sparkles: () => { sparkles(demo("sparkles")); },
};
/* Each demo is set up only as its card comes within a screen or so, not all ~70 on first load. Effects that
   work page-wide, or that change the page's height (pinned sections), start at once so nothing jumps. */
const EAGER = new Set(["cursor", "scrollProgress", "horizontalScroll", "scrollZoom", "stackCards", "scrollSteps"]);
const lazyFx = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  lazyFx.unobserve(e.target); FX[e.target.dataset.fx]();
}), { rootMargin: "1200px 0px" });
Object.entries(FX).forEach(([key, setup]) => {
  const card = document.querySelector(`.fx[data-fx="${key}"]`);
  if (EAGER.has(key) || !card) setup(); else lazyFx.observe(card);
});
document.querySelectorAll(".fx").forEach(card => {
  card.querySelector(".replay")?.addEventListener("click", () => handles[card.dataset.fx]?.play());
});

/* @block loaders */
/* Loaders and transitions, played on demand */
document.querySelectorAll("[data-loader]").forEach(b => b.addEventListener("click", () =>
  preloader({ style: b.dataset.loader, label: "Yuvaraj Kapaka", once: false, minTime: 1600 })));
const PT_COLOR = { stack: "#0E0E0E", blinds: "#F2F0EB" };
const transitions = Object.fromEntries(["wipe", "circle", "stack", "blinds", "pixels", "curve", "doors", "slices", "diamond", "wave", "shutter"].map(s => [s, pageTransition({ style: s, intercept: false, color: PT_COLOR[s] || "#EE4B2B", accent: "#EE4B2B" })]));
document.querySelectorAll("[data-pt]").forEach(b => b.addEventListener("click", async e => {
  const t = transitions[b.dataset.pt];
  await t.cover(e.clientX, e.clientY);
  await new Promise(r => setTimeout(r, 350));          // stands in for the next page loading
  await t.uncover();
}));
/* @end */

/* ---------- Copy helper ---------- */
/* @block copy */
const toast = document.createElement("div");
toast.className = "toast"; toast.setAttribute("role", "status"); document.body.append(toast);
let toastT = 0;
async function copy(text, msg = "Copied") {
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
  toast.textContent = msg; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 1400);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-copy]"); if (b) copy(b.dataset.copy, `Copied ${b.dataset.copy.length > 9 ? "CSS" : b.dataset.copy}`); });
/* @end */

/* ---------- Colour palettes ---------- */
/* @block colours */
const onColor = hex => (contrast(hex, "#FFFFFF") >= contrast(hex, "#0E0E0E") ? "#FFFFFF" : "#0E0E0E");
const sw = (hex, label = "") => `<button type="button" class="sw" style="--c:${hex};--on:${onColor(hex)}" data-copy="${hex}" title="Copy ${hex}"><i></i><span>${label ? `<b>${label}</b>` : ""}${hex}</span></button>`;
const vars = c => Object.entries(c).map(([k, v]) => `--${k}:${v}`).join(";") + `;--on-accent:${onColor(c.accent)}`;
const miniSite = c => `<div class="mini-site" style="${vars(c)}">
  <div class="ms-nav"><b>Studio</b><span>Work</span><span>About</span></div>
  <p class="ms-h">Make the page feel alive.</p>
  <p class="ms-p">Muted text for captions and the second line of a thought.</p>
  <div class="ms-row"><span class="ms-btn">Get started</span><span class="ms-link">Read more</span></div>
  <div class="ms-card"><i></i><span>Surface card</span><em>New</em></div></div>`;
const badges = c => [["Text", c.ink], ["Muted", c.muted], ["Accent", c.accent]].map(([n, v]) => { const r = contrast(v, c.bg), g = grade(r);
  return `<span class="badge ${g === "fail" ? "bad" : ""}" title="${n} on background">${n} ${r}:1 <b>${g}</b></span>`; }).join("");

document.getElementById("palGrid").innerHTML = PALETTES.map(p => `
  <article class="pal">
    ${miniSite(p.colors)}
    <div class="pal-meta"><h3>${p.name}</h3><p>${p.mood}</p></div>
    <div class="pal-strip">${Object.entries(p.colors).map(([k, v]) => sw(v, k)).join("")}</div>
    <div class="pal-foot"><div class="badges">${badges(p.colors)}</div><button type="button" class="replay" data-copy="${toCSS(p.colors).replace(/"/g, "&quot;")}">Copy CSS</button></div>
  </article>`).join("");

const gen = { base: "#EE4B2B", model: "analogous", mode: "light" };
const modelBar = document.getElementById("genModel");
modelBar.innerHTML = Object.entries(MODELS).map(([k, m]) => `<button type="button" data-model="${k}"${k === gen.model ? ' class="on"' : ""}>${m.label}</button>`).join("");
function renderGen() {
  document.getElementById("genHarmony").innerHTML = harmony(gen.base, gen.model).map(h => sw(h)).join("");
  const sc = scale(gen.base);
  document.getElementById("genScale").innerHTML = Object.entries(sc).map(([k, v]) => sw(v, k)).join("");
  const roles = rolePalette(gen.base, { mode: gen.mode });
  document.getElementById("genPreview").innerHTML = miniSite(roles);
  document.getElementById("genRoles").innerHTML = Object.entries(roles).map(([k, v]) => sw(v, k)).join("") + `<div class="badges">${badges(roles)}</div>`;
  document.getElementById("copyRoles").dataset.copy = toCSS(roles);
  document.getElementById("copyScale").dataset.copy = toCSS(Object.fromEntries(Object.entries(sc).map(([k, v]) => ["accent-" + k, v])));
}
const genColor = document.getElementById("genColor"), genHex = document.getElementById("genHex");
genColor.addEventListener("input", () => { gen.base = genColor.value.toUpperCase(); genHex.value = gen.base; renderGen(); });
genHex.addEventListener("change", () => { const v = genHex.value.trim().replace(/^#?/, "#"); if (/^#[0-9a-f]{6}$/i.test(v)) { gen.base = v.toUpperCase(); genColor.value = v; genHex.value = gen.base; renderGen(); } else genHex.value = gen.base; });
modelBar.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; gen.model = b.dataset.model; modelBar.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); renderGen(); });
document.getElementById("genMode").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; gen.mode = b.dataset.mode; b.parentElement.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); renderGen(); });
renderGen();
/* @end */

/* ---------- Fonts ---------- */
/* @block fonts */
const DEFAULT_SAMPLE = { head: "Make the page feel alive", body: "Good type does most of the work before any motion starts. The quick brown fox jumps over the lazy dog, 0123456789." };
const headStyle = d => `font-family:${d.stack};font-weight:${d.weight};${d.stretch ? `font-stretch:${d.stretch};` : ""}${d.upper ? "text-transform:uppercase;" : ""}${d.italic ? "font-style:italic;" : ""}`;
document.getElementById("fontGrid").innerHTML = PAIRINGS.map(p => { const s = p.sample || DEFAULT_SAMPLE; return `
  <article class="font-card">
    <div class="spec"><p class="spec-h" style='${headStyle(p.display)}'>${s.head}</p><p class="spec-t" style='font-family:${p.text.stack}'>${s.body}</p></div>
    <div class="font-meta"><div><h3>${p.name}</h3><p><b>${p.display.family}</b> with <b>${p.text.family}</b>. ${p.use}.</p></div>
      <button type="button" class="replay" data-copy="${pairingCSS(p).replace(/"/g, "&quot;")}">Copy CSS</button></div>
  </article>`; }).join("");
// Load the specimen fonts only when the section comes near, not on first paint.
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return; io.disconnect();
  PAIRINGS.forEach(p => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = p.href; document.head.append(l); });
}, { rootMargin: "900px 0px" }).observe(document.getElementById("fonts"));

const tsPair = document.getElementById("tsPair"), tsR0 = document.getElementById("tsR0"), tsR1 = document.getElementById("tsR1"), tsBase = document.getElementById("tsBase");
tsPair.innerHTML = PAIRINGS.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
const ratioOpts = sel => Object.entries(RATIOS).map(([n, v]) => `<option value="${v}"${v === sel ? " selected" : ""}>${n} (${v})</option>`).join("");
tsR0.innerHTML = ratioOpts(1.2); tsR1.innerHTML = ratioOpts(1.333);
function renderScale() {
  const p = PAIRINGS.find(x => x.id === tsPair.value), opts = { base: tsBase.value.split(",").map(Number), ratio: [+tsR0.value, +tsR1.value], steps: [-2, 6] };
  document.getElementById("tsRows").innerHTML = typeScale(opts).reverse().map(s => `
    <div class="ts-row"><span class="ts-lab">Step ${s.step}<small>${Math.round(s.min)} to ${Math.round(s.max)}px</small></span>
      <p style='font-size:${s.css};${s.step >= 2 ? headStyle(p.display) : `font-family:${p.text.stack}`};line-height:${s.step >= 2 ? 1 : 1.4}'>${s.step >= 2 ? (p.sample?.head || "Make it feel alive") : (p.sample?.body || DEFAULT_SAMPLE.body)}</p></div>`).join("");
  document.getElementById("copyScaleType").dataset.copy = typeScaleCSS(opts);
}
[tsPair, tsR0, tsR1, tsBase].forEach(x => x.addEventListener("change", renderScale));
renderScale();
/* @end */
