/* Curated palettes. Every one uses the same six roles, so any of them can
   be swapped into a site that reads these CSS variables:

     bg       page background          ink      main text
     surface  cards, panels, inputs    muted    secondary text (4.5:1 on bg)
     accent   buttons, links, focus    accent2  a second, sparing highlight

   import { PALETTES } from "./src/palettes/palettes.js";
   import { applyPalette } from "./src/palettes/color.js";
   applyPalette(PALETTES.find(p => p.id === "issue-red"));                    */
export const PALETTES = [
  { id: "issue-red",    name: "Issue Red",     mood: "Editorial, confident. One loud accent on white.", mode: "light",
    colors: { bg: "#FFFFFF", surface: "#F3F1EE", ink: "#0E0E0E", muted: "#636363", accent: "#EE4B2B", accent2: "#0E0E0E" } },
  { id: "ink-cobalt",   name: "Ink and Cobalt", mood: "Paper, ink and a printer's blue. Calm and literary.", mode: "light",
    colors: { bg: "#F4F1EA", surface: "#E8E3D7", ink: "#1A1A1A", muted: "#625E55", accent: "#2340D9", accent2: "#D94F23" } },
  { id: "midnight",     name: "Midnight Studio", mood: "Dark product UI with a soft periwinkle.", mode: "dark",
    colors: { bg: "#0B0D12", surface: "#161A24", ink: "#E8EAF0", muted: "#8E94A4", accent: "#7C9CFF", accent2: "#FFB86B" } },
  { id: "mono-lime",    name: "Mono Lime",     mood: "Black, white and one acid green. Loud, technical.", mode: "dark",
    colors: { bg: "#0E0E0E", surface: "#1A1A1A", ink: "#F2F2F2", muted: "#8F8F8F", accent: "#C6F432", accent2: "#FFFFFF" } },
  { id: "forest",       name: "Forest",        mood: "Moss and brass on oat. Natural, grown-up.", mode: "light",
    colors: { bg: "#F1F0E8", surface: "#E3E2D4", ink: "#1F2A1F", muted: "#5A6656", accent: "#2F6B3B", accent2: "#A9851B" } },
  { id: "terracotta",   name: "Terracotta",    mood: "Clay, sand and slate. Warm and handmade.", mode: "light",
    colors: { bg: "#F6EFE7", surface: "#EBDDCD", ink: "#2A1D16", muted: "#735E50", accent: "#C4552D", accent2: "#2F4F4F" } },
  { id: "ocean",        name: "Ocean",         mood: "Deep teal and coral on a pale sea.", mode: "light",
    colors: { bg: "#F3F7F8", surface: "#E1ECEF", ink: "#0B2530", muted: "#4E6B78", accent: "#0F7C8C", accent2: "#E8613F" } },
  { id: "plum-night",   name: "Plum Night",    mood: "Velvet dark with pink and gold. Nightlife, music.", mode: "dark",
    colors: { bg: "#160E1A", surface: "#241829", ink: "#F3E9F5", muted: "#A794AC", accent: "#E05DAA", accent2: "#F7C948" } },
  { id: "nordic",       name: "Nordic",        mood: "Cool greys, frost blue and a berry red.", mode: "light",
    colors: { bg: "#ECEFF4", surface: "#DCE2EB", ink: "#2E3440", muted: "#4C566A", accent: "#4C6F9E", accent2: "#BF616A" } },
  { id: "retro-pop",    name: "Retro Pop",     mood: "Cream, navy, tomato and teal. Playful, 70s print.", mode: "light",
    colors: { bg: "#FFF4E0", surface: "#FFE4BD", ink: "#1E1B4B", muted: "#555182", accent: "#F2502E", accent2: "#1E9E94" } },
  { id: "graphite",     name: "Graphite",      mood: "Neutral dark UI with a clear blue. Safe for apps.", mode: "dark",
    colors: { bg: "#1C1C1E", surface: "#2C2C2E", ink: "#F5F5F7", muted: "#9C9CA1", accent: "#3D9BFF", accent2: "#34D399" } },
  { id: "rose-quartz",  name: "Rose Quartz",   mood: "Blush, wine and dusty blue. Soft, fashion.", mode: "light",
    colors: { bg: "#FBF1F1", surface: "#F2DEDE", ink: "#3A1F24", muted: "#7E5D64", accent: "#C24F66", accent2: "#5D7FA0" } },
  { id: "saffron",      name: "Saffron",       mood: "Turmeric, saffron and leaf green on warm white.", mode: "light",
    colors: { bg: "#FFF8EC", surface: "#FBE7C6", ink: "#2A1A0E", muted: "#755B43", accent: "#D9730D", accent2: "#137A2E" } },
  { id: "cherry-cola",  name: "Cherry Cola",   mood: "Dark brown-black, cherry red and caramel.", mode: "dark",
    colors: { bg: "#1A0B0B", surface: "#2A1515", ink: "#F8EDE7", muted: "#B39A93", accent: "#F0443B", accent2: "#F2C14E" } },
  { id: "matcha",       name: "Matcha",        mood: "Tea green and charcoal. Quiet, wellness.", mode: "light",
    colors: { bg: "#F2F4EC", surface: "#E2E7D3", ink: "#23281D", muted: "#5D6551", accent: "#5E7F22", accent2: "#3B3B3B" } },
  { id: "deep-space",   name: "Deep Space",    mood: "Near-black navy, cyan and violet. Sci-fi, AI.", mode: "dark",
    colors: { bg: "#070A14", surface: "#111628", ink: "#E6ECFF", muted: "#8B95B8", accent: "#35D6F0", accent2: "#9B7BFF" } },
];
