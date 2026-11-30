/* Builds standalone/: every background, effect, loader, palette and font
   pairing as its own single HTML file. Each file carries its code, styles and
   images inside it, so it opens with a double-click (no server) and can be
   copied or sent on its own.

     node tools/build-standalone.mjs

   It reads the gallery (gallery.js, index.html, gallery.css), so anything
   added to the gallery shows up here on the next run. */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "standalone");
// Normalise line endings: a Windows checkout (core.autocrlf) gives CRLF, and the block markers below expect LF.
const lf = s => s.replace(/\r\n/g, "\n");
const read = p => lf(readFileSync(join(ROOT, p), "utf8"));
const gallery = read("gallery.js"), page = read("index.html"), css = read("gallery.css");
const FONTS = page.match(/<link rel="preconnect"[^>]*>\s*<link rel="preconnect"[^>]*>\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0];
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const kebab = s => s.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
const write = (rel, text) => { const p = join(OUT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); };

/* ---------- a tiny bundler: each module becomes a scoped block ---------- */
const IMPORT_RE = /^import\s*\{([^}]*)\}\s*from\s*"([^"]+)";?[ \t]*$/gm;
const names = list => list.split(",").map(s => s.trim()).filter(Boolean);
const modules = new Map();
function load(abs) {
  if (modules.has(abs)) return modules.get(abs);
  const src = lf(readFileSync(abs, "utf8"));
  const deps = [...src.matchAll(IMPORT_RE)].map(m => ({ names: names(m[1]), path: resolve(dirname(abs), m[2]) }));
  const exports = [...src.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
  const id = "__" + relative(join(ROOT, "src"), abs).replace(/\\/g, "/").replace(/\.js$/, "").replace(/\W/g, "_");
  const mod = { id, deps, exports, body: src.replace(IMPORT_RE, "").replace(/^export\s+/gm, "").trim() };
  modules.set(abs, mod);
  deps.forEach(d => load(d.path));
  return mod;
}
function bundle(entries) {
  const order = [], seen = new Set();
  const visit = abs => { if (seen.has(abs)) return; seen.add(abs); const m = load(abs); m.deps.forEach(d => visit(d.path)); order.push(m); };
  entries.forEach(visit);
  return order.map(m => `const ${m.id} = (() => {\n${m.deps.map(d => `const { ${d.names.join(", ")} } = ${load(d.path).id};\n`).join("")}${m.body}\nreturn { ${m.exports.join(", ")} };\n})();`).join("\n\n");
}
// Which library functions does a piece of gallery code use? Bundle exactly those.
const imported = new Map();
for (const m of gallery.matchAll(IMPORT_RE)) names(m[1]).forEach(n => imported.set(n, resolve(ROOT, m[2])));
function scriptFor(code) {
  const used = [...imported.keys()].filter(n => new RegExp(`\\b${n}\\b`).test(code));
  const byFile = new Map();
  used.forEach(n => { const f = imported.get(n); byFile.set(f, [...(byFile.get(f) || []), n]); });
  const lib = bundle([...byFile.keys()]);
  const pre = [...byFile].map(([f, ns]) => `const { ${ns.join(", ")} } = ${load(f).id};`).join("\n");
  return `${lib}\n\n${pre}\n\n${code}`.replace(/<\/script/gi, "<\\/script");
}

/* ---------- images go inside the file ---------- */
const dataUris = new Map();
const inlineAssets = text => text.replace(/assets\/([\w-]+)\.(webp|png|jpe?g|svg)/g, (m, name, ext) => {
  if (!dataUris.has(m)) dataUris.set(m, `data:image/${ext === "jpg" ? "jpeg" : ext === "svg" ? "svg+xml" : ext};base64,` + readFileSync(join(ROOT, m)).toString("base64"));
  return dataUris.get(m);
});

/* ---------- pull pieces out of the gallery ---------- */
function element(tag, marker) {                     // nesting-aware: returns the whole element containing `marker`
  const at = page.indexOf(marker); if (at < 0) throw new Error("not found: " + marker);
  const start = page.lastIndexOf(`<${tag}`, at), re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = start; let depth = 0, m;
  while ((m = re.exec(page))) { depth += m[0].startsWith("</") ? -1 : 1; if (depth === 0) return page.slice(start, m.index + m[0].length); }
  throw new Error("unclosed: " + marker);
}
const blocks = Object.fromEntries([...gallery.matchAll(/\/\* @block (\w+) \*\/\n([\s\S]*?)\/\* @end \*\//g)].map(m => [m[1], m[2]]));
const BG = [...gallery.matchAll(/^\s*\{ name: "([^"]+)", desc: "([^"]+)", run: (.+?), code: `([^`]*)`(.*?)\},?$/gm)]
  .map(m => ({ name: m[1], desc: m[2], run: m[3], code: m[4], square: /square: true/.test(m[5]), overlay: /overlay: true/.test(m[5]) }));
const FX = [...gallery.matchAll(/^  (\w+): (\(\) => \{.*\}),$/gm)].map(m => ({ key: m[1], code: m[2] }));

/* ---------- page shells ---------- */
const head = (title, style) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${FONTS}
<style>
${style}
</style>
</head>`;
const BACK = `<a class="back" href="../index.html">All motions</a>`;

const BG_STYLE = `html, body { margin: 0; height: 100%; background: #0E0E0E; color: #fff; }
#stage { position: fixed; inset: 0; }
.overlay-demo { background: linear-gradient(135deg, #1b1b1b, #0b0b0b); display: grid; place-items: center; font: italic 400 26px "Newsreader", Georgia, serif; color: rgba(255,255,255,.7); }
.info { position: fixed; left: 20px; bottom: 20px; z-index: 5; width: min(560px, calc(100% - 40px)); box-sizing: border-box; padding: 16px 18px; border-radius: 12px; background: rgba(10,10,12,.6); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); font: 400 14px/1.5 "Archivo", system-ui, sans-serif; transition: opacity .3s, translate .45s cubic-bezier(.16,1,.3,1); }
.info.hide { opacity: 0; translate: 0 14px; pointer-events: none; }
.info h1 { margin: 0 0 6px; font: 900 36px/.9 "Archivo", "Arial Narrow", sans-serif; font-stretch: 62%; text-transform: uppercase; }
.info p { margin: 0 0 10px; color: rgba(255,255,255,.75); }
.info code { display: block; padding: 8px 10px; border-radius: 6px; background: rgba(255,255,255,.08); color: #FFB7A6; font: 500 12.5px/1.4 ui-monospace, Consolas, monospace; overflow-x: auto; white-space: nowrap; }
.bar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.bar a, .bar button { padding: 7px 13px; border: 1px solid rgba(255,255,255,.28); border-radius: 999px; background: none; color: #fff; font: 600 13px "Archivo", system-ui, sans-serif; text-decoration: none; cursor: pointer; }
.bar a:hover, .bar button:hover { border-color: #fff; }
.show { position: fixed; right: 20px; bottom: 20px; z-index: 5; padding: 8px 14px; border: 0; border-radius: 999px; background: rgba(10,10,12,.6); color: #fff; font: 600 13px "Archivo", system-ui, sans-serif; cursor: pointer; opacity: 0; pointer-events: none; transition: opacity .3s; }
.info.hide ~ .show { opacity: 1; pointer-events: auto; }
#stage.motion-no-gl::after { content: "WebGL is off in this browser, so this background can't draw. Turn on graphics acceleration in your browser settings and reload."; position: absolute; inset: 0; display: grid; place-items: center; padding: 24px; text-align: center; font: 500 16px/1.5 "Archivo", system-ui, sans-serif; color: rgba(255,255,255,.7); }`;

function backgroundPage(b) {
  const mount = b.square
    ? `const box = document.createElement("div"); box.style.cssText = "position:absolute;left:50%;top:50%;width:min(90vh,90vw);aspect-ratio:1;translate:-50% -50%"; stage.append(box); (${b.run})(box);`
    : `(${b.run})(stage);`;
  const js = `const stage = document.getElementById("stage");
${mount}
const info = document.getElementById("info"), toggle = () => info.classList.toggle("hide");
document.getElementById("hide").addEventListener("click", toggle);
document.getElementById("show").addEventListener("click", toggle);
addEventListener("keydown", e => { if (e.key.toLowerCase() === "h" && !e.metaKey && !e.ctrlKey) toggle(); });`;
  return `${head(b.name + " · Motion Library", BG_STYLE)}
<body>
<div id="stage"${b.overlay ? ' class="overlay-demo"' : ""}>${b.overlay ? "Film grain sits over your content" : ""}</div>
<div class="info" id="info">
  <h1>${esc(b.name)}</h1>
  <p>${esc(b.desc)}</p>
  <code>${esc(b.code)}</code>
  <div class="bar"><a href="../index.html">All motions</a><button type="button" id="hide">Hide panel (H)</button></div>
</div>
<button class="show" type="button" id="show">Show info</button>
<script>
${inlineAssets(scriptFor(js))}
</script>
</body>
</html>
`;
}

const SOLO_STYLE = css + `
.solo { border-top: 0; }
.solo .fx-grid { grid-template-columns: minmax(0, 1fr); max-width: 1100px; margin: 0 auto; }
.back { color: var(--mute); text-decoration: none; font-size: 14px; }
.back:hover { color: var(--paper); }
.scroll-hint { display: grid; place-items: center; min-height: 70vh; color: var(--mute); font: italic 400 22px var(--text); }
.after { min-height: 60vh; }`;
const SCROLL_DRIVEN = new Set(["wordLight", "stackCards", "skewScroll", "horizontalScroll", "textPath", "scrollProgress"]);

function effectPage(fx) {
  const article = element("article", `data-fx="${fx.key}"`);
  const title = article.match(/<h3>([^<]+)<\/h3>/)?.[1] || fx.key;
  const js = `const demo = name => document.querySelector(\`[data-fx="\${name}"] [data-demo]\`);
const handles = {};
(${fx.code})();
document.querySelectorAll(".fx").forEach(card => card.querySelector(".replay")?.addEventListener("click", () => handles[card.dataset.fx]?.play()));`;
  return { title, html: `${head(title + " · Motion Library", SOLO_STYLE)}
<body>
<header class="top"><span class="mark">${title}</span><nav>${BACK}</nav></header>
${SCROLL_DRIVEN.has(fx.key) ? '<div class="scroll-hint">Scroll down</div>\n' : ""}<section class="sec solo"><div class="fx-grid">
${inlineAssets(article)}
</div></section>
<div class="after"></div>
<script>
${inlineAssets(scriptFor(js))}
</script>
</body>
</html>
` };
}

function sectionPage(title, id, code) {
  return `${head(title + " · Motion Library", SOLO_STYLE)}
<body>
<header class="top"><span class="mark">Motion library</span><nav>${BACK}</nav></header>
${element("section", `id="${id}"`)}
<script>
${scriptFor(code)}
</script>
</body>
</html>
`;
}

/* ---------- build ---------- */
rmSync(OUT, { recursive: true, force: true });
const made = { backgrounds: [], effects: [], loaders: [], colours: [], fonts: [] };

for (const b of BG) { const f = `backgrounds/${slug(b.name)}.html`; write(f, backgroundPage(b)); made.backgrounds.push({ f, name: b.name, desc: b.desc }); }
for (const fx of FX) { const { title, html } = effectPage(fx); const f = `effects/${kebab(fx.key)}.html`; write(f, html); made.effects.push({ f, name: title }); }

write("loaders/loaders-and-transitions.html", sectionPage("Loaders and transitions", "loaders", blocks.loaders));
made.loaders.push({ f: "loaders/loaders-and-transitions.html", name: "Preloaders and page transitions", desc: "Seven preloaders (counter, split, stroke, bars, fill, ring, liquid) and eleven page transitions (wipe, circle, stack, blinds, pixels, curve, doors, slices, diamond, wave, shutter). Press a button to play each." });

write("colours/palette-tools.html", sectionPage("Colour palettes", "colours", blocks.copy + blocks.colours));
const { PALETTES } = await import(pathToFileURL(join(ROOT, "src/palettes/palettes.js")));
const { toCSS, contrast } = await import(pathToFileURL(join(ROOT, "src/palettes/color.js")));
for (const p of PALETTES) {
  const c = p.colors;
  write(`colours/palettes/${p.id}.css`, `/* ${p.name} (${p.mode}): ${p.mood}
   Text ${contrast(c.ink, c.bg)}:1, muted ${contrast(c.muted, c.bg)}:1, accent ${contrast(c.accent, c.bg)}:1 on the background. */
${toCSS(c)}
`);
}
made.colours.push({ f: "colours/palette-tools.html", name: "Palette generator and curated palettes", desc: `Build a palette from one colour, or browse the ${PALETTES.length} curated ones. Click a swatch to copy it.` });
made.colours.push({ f: "colours/palettes/", name: `${PALETTES.length} palettes as CSS files`, desc: "One file per palette with the six roles as CSS variables. Link one and your site takes its colours." });

write("fonts/font-pairings.html", sectionPage("Font pairings", "fonts", blocks.copy + blocks.fonts));
const { PAIRINGS, pairingCSS } = await import(pathToFileURL(join(ROOT, "src/fonts/pairings.js")));
for (const p of PAIRINGS) write(`fonts/pairings/${p.id}.css`, `/* ${p.name}: ${p.display.family} with ${p.text.family}. ${p.use}. */\n${pairingCSS(p)}\n`);
made.fonts.push({ f: "fonts/font-pairings.html", name: "Font pairings and type scale", desc: `${PAIRINGS.length} pairings as live specimens, plus a fluid type scale you can tune and copy.` });
made.fonts.push({ f: "fonts/pairings/", name: `${PAIRINGS.length} pairings as CSS files`, desc: "One file per pairing: the Google Fonts import plus --font-display and --font-text." });

/* ---------- the whole gallery as one file: a preview that opens with a double-click ---------- */
{
  const app = bundle([join(ROOT, "gallery.js")]).replace(/<\/script/gi, "<\\/script");
  const html = page                                                           // function replacers: the code is full of "$"
    .replace('<link rel="stylesheet" href="gallery.css">', () => `<style>\n${css}\n</style>`)
    .replace('<script type="module" src="gallery.js"></script>', () => "")
    .replace('<nav><a href="#backgrounds">', () => '<nav><a href="index.html">Files</a><a href="#backgrounds">')
    .replace("</body>", () => `<script>\n${app}\n</script>\n</body>`);
  // Images are linked from ../assets rather than inlined: they repeat across the page, and inlining
  // them made this one file several megabytes. So this page needs the repo's assets folder beside it.
  write("gallery.html", html.replace(/assets\/([\w-]+)\.(webp|png|jpe?g|svg)/g, "../assets/$1.$2"));
}

/* ---------- the index ---------- */
const list = (items, cls = "") => `<ul class="list ${cls}">${items.map(i => `<li><a href="${i.f.replace(/\/$/, "/")}">${esc(i.name)}</a>${i.desc ? `<span>${esc(i.desc)}</span>` : ""}</li>`).join("")}</ul>`;
write("index.html", `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Motion Library · all files</title>
${FONTS}
<style>
:root { --ink: #0E0E0E; --paper: #fff; --red: #EE4B2B; --mute: rgba(255,255,255,.6); --hair: rgba(255,255,255,.12); --g: clamp(16px, 3vw, 44px); }
* { box-sizing: border-box; }
body { margin: 0; background: var(--ink); color: var(--paper); font: 400 16px/1.5 "Archivo", system-ui, sans-serif; }
header { padding: clamp(60px, 9vw, 120px) var(--g) 40px; }
h1 { margin: 0 0 18px; font: 900 clamp(52px, 8vw, 128px)/.86 "Archivo", "Arial Narrow", sans-serif; font-stretch: 62%; text-transform: uppercase; }
header p { margin: 0; max-width: 40em; color: rgba(255,255,255,.8); font: italic 400 20px/1.45 "Newsreader", Georgia, serif; }
header .all { margin-top: 22px; font: 800 16px "Archivo", sans-serif; }
header .all a { display: inline-block; padding: 12px 22px; border-radius: 999px; background: var(--red); color: var(--ink); text-decoration: none; }
section { padding: 36px var(--g); border-top: 1px solid var(--hair); }
h2 { margin: 0 0 18px; font: 900 clamp(34px, 4vw, 56px)/.9 "Archivo", sans-serif; font-stretch: 62%; text-transform: uppercase; }
h2 small { font: 600 14px "Archivo", sans-serif; color: var(--mute); text-transform: none; margin-left: 10px; }
.list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 2px 28px; }
.list li { display: grid; gap: 2px; padding: 12px 0; border-bottom: 1px solid var(--hair); }
.list a { color: var(--paper); font: 800 18px "Archivo", sans-serif; text-decoration: none; }
.list a:hover { color: var(--red); }
.list span { color: var(--mute); font-size: 14px; }
.list.compact span { display: none; }
footer { padding: 28px var(--g); border-top: 1px solid var(--hair); color: var(--mute); font-size: 14px; }
code { color: #FFB7A6; font: 500 13px ui-monospace, Consolas, monospace; }
</style>
</head>
<body>
<header><h1>Motion library, file by file</h1>
<p>Every piece as its own file. Double-click any of them to open it; no server or install needed. Each file has its code, styles and images inside, so you can copy one anywhere or send it to someone.</p>
<p class="all"><a href="gallery.html">Open the whole gallery in one page</a></p></header>
<section><h2>Backgrounds <small>${made.backgrounds.length}</small></h2>${list(made.backgrounds)}</section>
<section><h2>Effects <small>${made.effects.length}</small></h2>${list(made.effects, "compact")}</section>
<section><h2>Loaders and transitions</h2>${list(made.loaders)}</section>
<section><h2>Colour palettes</h2>${list(made.colours)}</section>
<section><h2>Fonts</h2>${list(made.fonts)}</section>
<footer>Made from the gallery by <code>node tools/build-standalone.mjs</code>. To use a piece in a real site, import it from <code>src/</code> (see the README).</footer>
</body>
</html>
`);
console.log(`backgrounds ${made.backgrounds.length}, effects ${made.effects.length}, palettes ${PALETTES.length}, pairings ${PAIRINGS.length} → ${relative(ROOT, OUT)}`);
