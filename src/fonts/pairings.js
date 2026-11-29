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
  { id: "swiss", name: "Swiss", use: "Product sites, dashboards, design systems",
    display: { family: "Inter Tight", stack: "\"Inter Tight\", system-ui, sans-serif", weight: 800 },
    text: { family: "Inter", stack: "\"Inter\", system-ui, sans-serif", weight: 400 },
    query: [fam("Inter Tight:wght@400..900"), fam("Inter:opsz,wght@14..32,400..600")] },
  { id: "brutalist", name: "Brutalist", use: "Studios, zines, dev portfolios, raw and honest",
    display: { family: "Space Grotesk", stack: "\"Space Grotesk\", system-ui, sans-serif", weight: 700 },
    text: { family: "Space Mono", stack: "\"Space Mono\", ui-monospace, monospace", weight: 400 },
    query: [fam("Space Grotesk:wght@400..700"), fam("Space Mono:ital,wght@0,400;0,700;1,400")] },
  { id: "expressive", name: "Expressive", use: "Creative agencies, brands with personality",
    display: { family: "Bricolage Grotesque", stack: "\"Bricolage Grotesque\", system-ui, sans-serif", weight: 800, stretch: "80%" },
    text: { family: "Albert Sans", stack: "\"Albert Sans\", system-ui, sans-serif", weight: 400 },
    query: [fam("Bricolage Grotesque:opsz,wdth,wght@12..96,75..100,400..800"), fam("Albert Sans:wght@400..600")] },
  { id: "bookish", name: "Bookish", use: "Authors, publishers, libraries, long essays",
    display: { family: "EB Garamond", stack: "\"EB Garamond\", Garamond, serif", weight: 500, italic: true },
    text: { family: "Libre Franklin", stack: "\"Libre Franklin\", system-ui, sans-serif", weight: 400 },
    query: [fam("EB Garamond:ital,wght@0,400..800;1,400..800"), fam("Libre Franklin:wght@400..600")] },
  { id: "rounded", name: "Rounded", use: "Apps for kids, games, food delivery, playful brands",
    display: { family: "Fredoka", stack: "\"Fredoka\", system-ui, sans-serif", weight: 600 },
    text: { family: "Nunito", stack: "\"Nunito\", system-ui, sans-serif", weight: 400 },
    query: [fam("Fredoka:wdth,wght@75..125,400..700"), fam("Nunito:wght@400..700")] },
  { id: "hindi", name: "Hindi and English", use: "Bilingual Hindi sites; both faces cover Devanagari and Latin",
    display: { family: "Rozha One", stack: "\"Rozha One\", Georgia, serif", weight: 400 },
    text: { family: "Mukta", stack: "\"Mukta\", system-ui, sans-serif", weight: 400 },
    query: [fam("Rozha One"), fam("Mukta:wght@400;500;600")],
    sample: { head: "कहानी जो दिल छू ले", body: "हर अच्छी वेबसाइट एक कहानी सुनाती है। Every good website tells a story, in both languages." } },
  { id: "high-fashion", name: "High fashion", use: "Fashion, beauty, magazines, editorial covers",
    display: { family: "Playfair Display", stack: "\"Playfair Display\", Georgia, serif", weight: 800, italic: true },
    text: { family: "Source Serif 4", stack: "\"Source Serif 4\", Georgia, serif", weight: 400 },
    query: [fam("Playfair Display:ital,wght@0,400..900;1,400..900"), fam("Source Serif 4:opsz,wght@8..60,400..600")] },
  { id: "headline", name: "Headline", use: "News, sport, campaigns, anything loud and tall",
    display: { family: "Oswald", stack: "\"Oswald\", \"Arial Narrow\", sans-serif", weight: 600, upper: true },
    text: { family: "Merriweather", stack: "\"Merriweather\", Georgia, serif", weight: 400 },
    query: [fam("Oswald:wght@400..700"), fam("Merriweather:wght@400;700")] },
  { id: "retro-diner", name: "Retro diner", use: "Cafés, records, food trucks, retro brands",
    display: { family: "Shrikhand", stack: "\"Shrikhand\", Georgia, serif", weight: 400 },
    text: { family: "Rubik", stack: "\"Rubik\", system-ui, sans-serif", weight: 400 },
    query: [fam("Shrikhand"), fam("Rubik:wght@400..600")] },
  { id: "handwritten", name: "Handwritten", use: "Personal blogs, notes, workshops, invitations to something informal",
    display: { family: "Caveat", stack: "\"Caveat\", \"Comic Sans MS\", cursive", weight: 700 },
    text: { family: "Atkinson Hyperlegible", stack: "\"Atkinson Hyperlegible\", system-ui, sans-serif", weight: 400 },
    query: [fam("Caveat:wght@400..700"), fam("Atkinson Hyperlegible:wght@400;700")] },
  { id: "sci-fi", name: "Sci-fi", use: "Games, hardware, AI launches, space and future things",
    display: { family: "Orbitron", stack: "\"Orbitron\", system-ui, sans-serif", weight: 800, upper: true },
    text: { family: "Sora", stack: "\"Sora\", system-ui, sans-serif", weight: 400 },
    query: [fam("Orbitron:wght@400..900"), fam("Sora:wght@400..600")] },
  { id: "geometric", name: "Geometric", use: "SaaS, fintech, mobile apps, clean product marketing",
    display: { family: "Outfit", stack: "\"Outfit\", system-ui, sans-serif", weight: 700 },
    text: { family: "Manrope", stack: "\"Manrope\", system-ui, sans-serif", weight: 400 },
    query: [fam("Outfit:wght@400..800"), fam("Manrope:wght@400..700")] },
  { id: "poster-serif", name: "Poster serif", use: "Restaurants, theatre, wine lists, event posters",
    display: { family: "Abril Fatface", stack: "\"Abril Fatface\", Georgia, serif", weight: 400 },
    text: { family: "Lato", stack: "\"Lato\", system-ui, sans-serif", weight: 400 },
    query: [fam("Abril Fatface"), fam("Lato:wght@400;700")] },
  { id: "tamil", name: "Tamil and English", use: "Bilingual Tamil sites; both faces cover Tamil and Latin",
    display: { family: "Arima", stack: "\"Arima\", system-ui, sans-serif", weight: 700 },
    text: { family: "Hind Madurai", stack: "\"Hind Madurai\", system-ui, sans-serif", weight: 400 },
    query: [fam("Arima:wght@400..700"), fam("Hind Madurai:wght@400;500;600")],
    sample: { head: "கதை சொல்லும் இணையம்", body: "ஒவ்வொரு நல்ல இணையதளமும் ஒரு கதை சொல்கிறது. Every good website tells a story, in both languages." } },
  { id: "kannada", name: "Kannada and English", use: "Bilingual Kannada sites; both faces cover Kannada and Latin",
    display: { family: "Baloo Tamma 2", stack: "\"Baloo Tamma 2\", system-ui, sans-serif", weight: 700 },
    text: { family: "Noto Sans Kannada", stack: "\"Noto Sans Kannada\", system-ui, sans-serif", weight: 400 },
    query: [fam("Baloo Tamma 2:wght@400..800"), fam("Noto Sans Kannada:wght@400..600")],
    sample: { head: "ಕಥೆ ಹೇಳುವ ಜಾಲತಾಣ", body: "ಪ್ರತಿಯೊಂದು ಒಳ್ಳೆಯ ಜಾಲತಾಣವೂ ಒಂದು ಕಥೆ ಹೇಳುತ್ತದೆ. Every good website tells a story, in both languages." } },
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
