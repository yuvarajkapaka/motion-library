/* Font pairings — free Google Fonts, each a display face for headings and a
   text face for reading. `href` is the stylesheet link; `css` is ready to
   paste. Load one with loadPairing(pairing).

   import { PAIRINGS, loadPairing } from "./src/fonts/pairings.js";
   const p = PAIRINGS.find(p => p.id === "editorial");
   loadPairing(p);   // adds the <link> and sets --font-display / --font-text   */
const G = "https://fonts.googleapis.com/css2?";
const fam = f => "family=" + f.replace(/ /g, "+");

export const PAIRINGS = [
  { id: "editorial", name: "Editorial", use: "Magazines, portfolios, long reads",
    display: { family: "Archivo", stack: "\"Archivo\", \"Arial Narrow\", sans-serif", weight: 900, stretch: "62%", upper: true },
    text: { family: "Newsreader", stack: "\"Newsreader\", Georgia, serif", weight: 400 },
    query: [fam("Archivo:wdth,wght@62..100,400..900"), fam("Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400")] },
  { id: "warm-serif", name: "Warm serif", use: "Studios, food, culture, personal sites",
    display: { family: "Fraunces", stack: "\"Fraunces\", Georgia, serif", weight: 700, italic: true },
    text: { family: "Commissioner", stack: "\"Commissioner\", system-ui, sans-serif", weight: 400 },
    query: [fam("Fraunces:ital,opsz,wght@0,9..144,400..800;1,9..144,400..800"), fam("Commissioner:wght@400..600")] },
  { id: "instrument", name: "Quiet luxury", use: "Agencies, architecture, fashion",
    display: { family: "Instrument Serif", stack: "\"Instrument Serif\", Georgia, serif", weight: 400 },
    text: { family: "Instrument Sans", stack: "\"Instrument Sans\", system-ui, sans-serif", weight: 400 },
    query: [fam("Instrument Serif:ital@0;1"), fam("Instrument Sans:wght@400..600")] },
  { id: "startup", name: "Bold product", use: "Startups, launches, landing pages",
    display: { family: "Unbounded", stack: "\"Unbounded\", system-ui, sans-serif", weight: 700 },
    text: { family: "Onest", stack: "\"Onest\", system-ui, sans-serif", weight: 400 },
    query: [fam("Unbounded:wght@400..800"), fam("Onest:wght@400..600")] },
  { id: "poster", name: "Poster", use: "Events, sport, music, big statements",
    display: { family: "Anton", stack: "\"Anton\", Impact, sans-serif", weight: 400, upper: true },
    text: { family: "Work Sans", stack: "\"Work Sans\", system-ui, sans-serif", weight: 400 },
    query: [fam("Anton"), fam("Work Sans:wght@400..600")] },
  { id: "classic", name: "Classic contrast", use: "Law, finance, publishing, weddings",
    display: { family: "DM Serif Display", stack: "\"DM Serif Display\", Georgia, serif", weight: 400 },
    text: { family: "DM Sans", stack: "\"DM Sans\", system-ui, sans-serif", weight: 400 },
    query: [fam("DM Serif Display:ital@0;1"), fam("DM Sans:opsz,wght@9..40,400..600")] },
  { id: "gallery", name: "Art gallery", use: "Exhibitions, creative studios, experimental",
    display: { family: "Syne", stack: "\"Syne\", system-ui, sans-serif", weight: 800 },
    text: { family: "Hanken Grotesk", stack: "\"Hanken Grotesk\", system-ui, sans-serif", weight: 400 },
    query: [fam("Syne:wght@400..800"), fam("Hanken Grotesk:wght@400..600")] },
  { id: "elegant", name: "Elegant", use: "Hotels, beauty, jewellery, invitations",
    display: { family: "Cormorant Garamond", stack: "\"Cormorant Garamond\", Garamond, serif", weight: 500, italic: true },
    text: { family: "Karla", stack: "\"Karla\", system-ui, sans-serif", weight: 400 },
    query: [fam("Cormorant Garamond:ital,wght@0,400..700;1,400..700"), fam("Karla:wght@400..600")] },
  { id: "developer", name: "Developer", use: "Docs, dev tools, technical blogs",
    display: { family: "JetBrains Mono", stack: "\"JetBrains Mono\", ui-monospace, monospace", weight: 800 },
    text: { family: "IBM Plex Sans", stack: "\"IBM Plex Sans\", system-ui, sans-serif", weight: 400 },
    query: [fam("JetBrains Mono:wght@400..800"), fam("IBM Plex Sans:wght@400;500;600")] },
  { id: "industrial", name: "Industrial", use: "Sport, automotive, construction, gaming",
    display: { family: "Big Shoulders Display", stack: "\"Big Shoulders Display\", Impact, sans-serif", weight: 900, upper: true },
    text: { family: "Barlow", stack: "\"Barlow\", system-ui, sans-serif", weight: 400 },
    query: [fam("Big Shoulders Display:wght@400..900"), fam("Barlow:wght@400;500;600")] },
  { id: "friendly", name: "Friendly", use: "Education, kids, community, health",
    display: { family: "Young Serif", stack: "\"Young Serif\", Georgia, serif", weight: 400 },
    text: { family: "Figtree", stack: "\"Figtree\", system-ui, sans-serif", weight: 400 },
    query: [fam("Young Serif"), fam("Figtree:wght@400..600")] },
  { id: "newsroom", name: "Newsroom", use: "News, journals, research, essays",
    display: { family: "Gloock", stack: "\"Gloock\", Georgia, serif", weight: 400 },
    text: { family: "Schibsted Grotesk", stack: "\"Schibsted Grotesk\", system-ui, sans-serif", weight: 400 },
    query: [fam("Gloock"), fam("Schibsted Grotesk:wght@400..600")] },
  { id: "telugu", name: "Telugu and English", use: "Bilingual Telugu sites; both faces cover Telugu and Latin",
    display: { family: "Anek Telugu", stack: "\"Anek Telugu\", system-ui, sans-serif", weight: 800, stretch: "80%" },
    text: { family: "Noto Sans Telugu", stack: "\"Noto Sans Telugu\", system-ui, sans-serif", weight: 400 },
    query: [fam("Anek Telugu:wdth,wght@75..125,400..800"), fam("Noto Sans Telugu:wght@400..600")],
    sample: { head: "తెలుగు డబ్బింగ్ స్టూడియో", body: "ఒక వీడియో పెట్టండి, తెలుగులో వినండి. Drop in a video and hear it in Telugu." } },
];
PAIRINGS.forEach(p => { p.href = G + p.query.join("&") + "&display=swap"; });

/** CSS for a pairing: the @import line plus the two variables. */
export function pairingCSS(p) {
  return `@import url("${p.href}");\n\n:root {\n  --font-display: ${p.display.stack};\n  --font-text: ${p.text.stack};\n}`;
}

/** Adds the pairing's stylesheet (once) and, optionally, sets the variables on an element. Resolves when the fonts are ready. */
export function loadPairing(p, { el = document.documentElement, setVars = true } = {}) {
  if (!document.querySelector(`link[data-pairing="${p.id}"]`)) {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = p.href; l.dataset.pairing = p.id;
    document.head.append(l);
  }
  if (setVars) { el.style.setProperty("--font-display", p.display.stack); el.style.setProperty("--font-text", p.text.stack); }
  return Promise.all([document.fonts.load(`${p.display.weight} 40px "${p.display.family}"`), document.fonts.load(`${p.text.weight} 16px "${p.text.family}"`)]);
}
