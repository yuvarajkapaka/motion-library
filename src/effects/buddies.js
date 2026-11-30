/* Buddies — a cast of little characters that live on the page: a jelly
   blob, a ghost, a cat, a robot, a chick, a cloud, a mushroom, a frog, a
   bunny, a panda, a penguin, a whale, a cactus, an owl, an octopus and an
   onigiri.
   They watch the cursor (eyes, face and body all turn toward it, the eyes
   converging when it comes close), breathe, blink, and react:
     hover   — a happy face and a little hop
     click   — a gasp, then a squash-and-stretch jump and a pop of hearts
     stroke  — rub the cursor back and forth over one to pet it
     idle    — leave the page alone and they nod off one by one, with Zs;
               the next move startles them awake
   When the pointer leaves the window they glance around and at each other.

   buddies(container, { cast: "[data-buddy]", sleep: 15, hearts: true })
   Each [data-buddy="cat"] element becomes that character (any name above,
   e.g. "octopus" or "onigiri"); size it with CSS width. Add
   data-color="#2340D9" to repaint one in your brand colour.
   Returns { destroy(), mood(el, name) } — name: idle, happy, wow, sleep.   */
import { reduced } from "../core/util.js";

const INK = "#1E1A2E", MOUTH = "#5B1F33", TONGUE = "#FF7D96", BLUSH = "#FF7FA3", LED = "#7DF9FF";

/* ---------- colour ---------- */
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mix = (a, b, t) => "#" + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const tone = base => [base, mix(base, "#FFFFFF", .45), mix(base, "#000000", .24)];

/* ---------- face parts ---------- */
// An eye: the open eye (white + pupil, or one glossy dark oval, or an LED), plus a happy arc and a closed arc
// that the mood swaps in. Pupils carry their centre and reach so the loop can aim each one on its own.
function eye(x, y, r, look = "white", ink = INK, lid) {
  const w = (r * .3).toFixed(1);
  let open;
  if (look === "dark") {
    open = `<g class="bd-pupil" data-x="${x}" data-y="${y}" data-reach="${(r * .38).toFixed(1)}"><g class="bd-iris">
      <ellipse cx="${x}" cy="${y}" rx="${r * .74}" ry="${r}" fill="${ink}"/>
      <ellipse cx="${x - r * .24}" cy="${y - r * .42}" rx="${r * .26}" ry="${r * .3}" fill="#fff"/>
      <circle cx="${x + r * .24}" cy="${y + r * .34}" r="${r * .12}" fill="#fff" opacity=".7"/></g></g>`;
  } else if (look === "led") {
    open = `<g class="bd-pupil" data-x="${x}" data-y="${y}" data-reach="${(r * .55).toFixed(1)}"><g class="bd-iris">
      <circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="url(#bdLed)"/>
      <rect x="${x - r * .5}" y="${y - r * .8}" width="${r}" height="${r * 1.6}" rx="${r * .5}" fill="${LED}"/>
      <rect x="${x - r * .22}" y="${y - r * .5}" width="${r * .28}" height="${r * .5}" rx="${r * .14}" fill="#E9FEFF"/></g></g>`;
    ink = LED;
  } else if (look === "owl") {                                           // big amber eyes with a dark rim
    const p = r * .5;
    open = `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bdAmber)" stroke="#6B4423" stroke-width="${(r * .12).toFixed(1)}"/>
      <g class="bd-pupil" data-x="${x}" data-y="${y}" data-reach="${(r - p - r * .18).toFixed(1)}"><g class="bd-iris">
      <circle cx="${x}" cy="${y}" r="${p}" fill="${ink}"/>
      <circle cx="${x - p * .34}" cy="${y - p * .38}" r="${p * .36}" fill="#fff"/>
      <circle cx="${x + p * .36}" cy="${y + p * .34}" r="${p * .15}" fill="#fff" opacity=".75"/></g></g>`;
  } else {
    const p = r * .62;
    open = `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bdWhite)"/>
      <g class="bd-pupil" data-x="${x}" data-y="${y}" data-reach="${(r - p - r * .06).toFixed(1)}"><g class="bd-iris">
      <circle cx="${x}" cy="${y}" r="${p}" fill="${ink}"/>
      <circle cx="${x - p * .34}" cy="${y - p * .38}" r="${p * .34}" fill="#fff"/>
      <circle cx="${x + p * .34}" cy="${y + p * .34}" r="${p * .15}" fill="#fff" opacity=".75"/></g></g>`;
  }
  return `<g class="bd-eye"><g class="bd-open">${open}</g>
    <path class="bd-happy" d="M${x - r * .72} ${y + r * .3}Q${x} ${y - r * .9} ${x + r * .72} ${y + r * .3}" fill="none" stroke="${lid || ink}" stroke-width="${w}" stroke-linecap="round"/>
    <path class="bd-shut" d="M${x - r * .7} ${y + r * .05}Q${x} ${y + r * .62} ${x + r * .7} ${y + r * .05}" fill="none" stroke="${lid || ink}" stroke-width="${w}" stroke-linecap="round"/></g>`;
}

// A mouth in four moods: smile (idle), open grin with tongue (happy), small o (wow), soft line (asleep).
function mouth(id, x, y, w, { d = w * .42, ink = INK, fill = MOUTH, tongue = TONGUE, smile } = {}) {
  const sw = Math.min(4, Math.max(2.4, w * .13)).toFixed(1), gx = w * .58, gd = d * 2.1;
  const grin = `M${x - gx} ${y - 1}Q${x} ${y + gd} ${x + gx} ${y - 1}Z`;
  return `<g class="bd-m">
    ${smile || `<path class="bd-m-smile" d="M${x - w / 2} ${y}Q${x} ${y + d} ${x + w / 2} ${y}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>`}
    <g class="bd-m-grin"><clipPath id="${id}-g"><path d="${grin}"/></clipPath>
      <path d="${grin}" fill="${fill}"/>${tongue ? `<ellipse clip-path="url(#${id}-g)" cx="${x}" cy="${y + gd * .5}" rx="${gx * .55}" ry="${gd * .22}" fill="${tongue}"/>` : ""}
      <path d="${grin}" fill="none" stroke="${ink}" stroke-width="${(sw * .8).toFixed(1)}" stroke-linejoin="round"/></g>
    <ellipse class="bd-m-o" cx="${x}" cy="${y + d * .35}" rx="${w * .17}" ry="${w * .22}" fill="${fill}" stroke="${ink}" stroke-width="${(sw * .8).toFixed(1)}"/>
    <path class="bd-m-flat" d="M${x - w * .22} ${y + d * .3}Q${x} ${y + d * .45} ${x + w * .22} ${y + d * .3}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/></g>`;
}
const cheeks = (pts, rx = 12, ry = 7.5) => pts.map(([x, y]) => `<ellipse class="bd-cheek" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#bdBlush)"/>`).join("");
const shine = (x, y, rx, ry, rot = -32) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="url(#bdShine)"/>`;
const petals = (x, y, d, r, fill) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + d * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(y - d * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="${r}" fill="${fill}"/>`).join("");
const grains = (fill, pts) => `<g fill="${fill}" opacity=".3">${pts.map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.6" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>`;

/* ---------- the cast ----------
   Each character is drawn in a 200 × 200 box standing on y ≈ 184. `draw` returns the body with the face
   slotted in; `at` is the face centre the head turns around; `zz` is where the sleeping Zs rise from. */
const KINDS = {
  blob: {
    color: ["#FF6A4D", "#FFB59C", "#D63A1F"], motion: "jelly", pop: "heart", at: [100, 132], zz: [148, 56],
    draw: (c, id) => `
      <path d="M104 28C100 42 108 52 122 62C150 80 168 104 168 136C168 168 138 184 100 184C62 184 32 168 32 136C32 98 60 74 84 58C96 50 102 42 104 28Z" fill="url(#${id}-b)"/>
      ${shine(68, 96, 17, 10)}<circle cx="92" cy="74" r="4.5" fill="#fff" opacity=".55"/>
      ${face(id, [[80, 124, 15], [120, 124, 15]], [100, 150, 20], [[60, 146], [140, 146]])}`,
  },
  ghost: {
    color: ["#EEE9FF", "#FFFFFF", "#A797E8"], motion: "float", pop: "heart", at: [100, 104], zz: [152, 40],
    draw: (c, id) => `
      <g class="bd-flap" style="--bd-s:1;transform-origin:100% 50%"><ellipse cx="40" cy="118" rx="14" ry="8.5" transform="rotate(-28 40 118)" fill="url(#${id}-b)"/></g>
      <g class="bd-flap" style="--bd-s:-1;transform-origin:0% 50%"><ellipse cx="160" cy="118" rx="14" ry="8.5" transform="rotate(28 160 118)" fill="url(#${id}-b)"/></g>
      <path d="M100 30C138 30 160 60 160 100L160 154C160 178 130 178 130 156C130 178 100 178 100 156C100 178 70 178 70 156C70 178 40 178 40 154L40 100C40 60 62 30 100 30Z" fill="url(#${id}-b)"/>
      ${shine(70, 60, 15, 9)}
      ${face(id, [[84, 98, 11, "dark"], [116, 98, 11, "dark"]], [100, 120, 14], [[68, 116], [132, 116]])}`,
  },
  cat: {
    color: ["#F7A64F", "#FFDCA6", "#CF7326"], motion: "breathe", pop: "heart", at: [100, 132], zz: [152, 62],
    draw: (c, id) => `
      <g class="bd-swing" style="transform-origin:0% 100%"><path d="M146 174C184 174 192 138 172 116" fill="none" stroke="${c[2]}" stroke-width="16" stroke-linecap="round"/>
        <path d="M146 174C184 174 192 138 172 116" fill="none" stroke="${c[0]}" stroke-width="11" stroke-linecap="round"/></g>
      <g class="bd-twitch" style="transform-origin:70% 100%"><path d="M42 110C37 82 41 56 52 40C56 34 63 34 68 39L100 74Z" fill="url(#${id}-b)"/>
        <path d="M51 98C49 80 52 64 58 54C60 51 63 51 65 54L85 77Z" fill="#FF9DB4" opacity=".9"/></g>
      <g><path d="M158 110C163 82 159 56 148 40C144 34 137 34 132 39L100 74Z" fill="url(#${id}-b)"/>
        <path d="M149 98C151 80 148 64 142 54C140 51 137 51 135 54L115 77Z" fill="#FF9DB4" opacity=".9"/></g>
      <path d="M100 64C148 64 168 98 168 136C168 168 146 184 100 184C54 184 32 168 32 136C32 98 52 64 100 64Z" fill="url(#${id}-b)"/>
      <g stroke="${c[2]}" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M100 70V84"/><path d="M87 72L89 83"/><path d="M113 72L111 83"/></g>
      ${shine(62, 96, 13, 8)}
      ${face(id, [[76, 124, 14], [124, 124, 14]], [100, 151, 18], [[60, 146], [140, 146]], {
        smile: `<path class="bd-m-smile" d="M89 147Q94.5 153 100 148Q105.5 153 111 147" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        extra: `<ellipse cx="100" cy="147" rx="22" ry="13" fill="#FFF3E2" opacity=".55"/>
          <path d="M95 138.5H105Q100 145.5 100 145.5Q100 145.5 95 138.5Z" fill="#FF7F98" stroke="#FF7F98" stroke-width="3" stroke-linejoin="round"/>
          <g stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity=".35"><path d="M58 139L37 134"/><path d="M58 146L36 148"/><path d="M142 139L163 134"/><path d="M142 146L164 148"/></g>`,
        under: true })}`,
  },
  robot: {
    color: ["#8FE1D1", "#DAFFF7", "#43A797"], motion: "breathe", pop: "star", at: [100, 116], zz: [160, 50],
    draw: (c, id) => `
      <path d="M100 64V42" stroke="${c[2]}" stroke-width="5" stroke-linecap="round"/>
      <g class="bd-glow"><circle cx="100" cy="36" r="17" fill="url(#${id}-r)"/><circle cx="100" cy="36" r="8" fill="#FF6B6B"/><circle cx="97.5" cy="33" r="2.6" fill="#fff" opacity=".8"/></g>
      <rect x="28" y="100" width="16" height="36" rx="8" fill="${c[2]}"/><rect x="156" y="100" width="16" height="36" rx="8" fill="${c[2]}"/>
      <rect x="38" y="62" width="124" height="120" rx="36" fill="url(#${id}-b)"/>
      ${shine(62, 76, 14, 7, -24)}
      <rect x="52" y="80" width="96" height="70" rx="22" fill="#132530"/>
      <rect x="52" y="80" width="96" height="70" rx="22" fill="url(#${id}-scr)"/>
      <path d="M118 80H126L96 150H88Z" fill="#fff" opacity=".05"/>
      <circle cx="84" cy="166" r="4.5" fill="#FFD447"/><circle cx="100" cy="166" r="4.5" fill="#FF6B6B"/><circle cx="116" cy="166" r="4.5" fill="${LED}"/>
      ${face(id, [[82, 110, 11, "led"], [118, 110, 11, "led"]], [100, 132, 18], [[66, 128], [134, 128]], { ink: LED, fill: LED, tongue: false, rx: 8, ry: 4.5 })}`,
  },
  chick: {
    color: ["#FFD54A", "#FFF4B0", "#F0A215"], motion: "breathe", pop: "note", at: [100, 118], zz: [150, 52],
    draw: (c, id) => `
      <g class="bd-swing" style="transform-origin:50% 100%"><path d="M100 54C94 38 84 31 74 35C84 40 92 46 100 54Z" fill="${c[2]}"/><path d="M100 54C100 36 109 25 120 27C111 34 104 44 100 54Z" fill="${c[0]}"/></g>
      <ellipse cx="82" cy="182" rx="11" ry="5" fill="#FF8A3D"/><ellipse cx="118" cy="182" rx="11" ry="5" fill="#FF8A3D"/>
      <path d="M100 48C142 48 164 92 164 132C164 166 136 184 100 184C64 184 36 166 36 132C36 92 58 48 100 48Z" fill="url(#${id}-b)"/>
      <ellipse cx="100" cy="158" rx="38" ry="21" fill="#FFF8D6" opacity=".55"/>
      ${shine(68, 80, 15, 9)}
      <g class="bd-flap" style="--bd-s:1;transform-origin:90% 10%"><path d="M44 120C31 126 28 146 38 156C47 152 53 138 51 122Z" fill="${c[2]}"/></g>
      <g class="bd-flap" style="--bd-s:-1;transform-origin:10% 10%"><path d="M156 120C169 126 172 146 162 156C153 152 147 138 149 122Z" fill="${c[2]}"/></g>
      ${face(id, [[80, 112, 12.5], [120, 112, 12.5]], [100, 130, 14], [[63, 130], [137, 130]], {
        beak: true })}`,
  },
  cloud: {
    color: ["#DCEAFF", "#FFFFFF", "#8FAEE6"], motion: "float", pop: "heart", at: [102, 138], zz: [160, 70],
    draw: (c, id) => `
      <g fill="url(#${id}-b)"><circle cx="64" cy="134" r="30"/><circle cx="98" cy="112" r="38"/><circle cx="136" cy="120" r="31"/><circle cx="152" cy="146" r="22"/><circle cx="48" cy="152" r="20"/><rect x="48" y="130" width="106" height="42" rx="21"/></g>
      ${shine(78, 92, 16, 9)}
      ${face(id, [[84, 134, 13], [120, 134, 13]], [102, 154, 16], [[66, 152], [138, 152]])}`,
  },
  mushroom: {
    color: ["#9C7DFF", "#D6C8FF", "#6443D6"], stem: ["#FFF0DA", "#FFFFFF", "#DDBB8E"], motion: "breathe", pop: "heart", at: [100, 152], zz: [162, 38],
    draw: (c, id) => `
      <path d="M64 114C58 146 60 182 100 182C140 182 142 146 136 114Z" fill="url(#${id}-s)"/>
      <ellipse cx="100" cy="121" rx="40" ry="8" fill="#6B4A2A" opacity=".16"/>
      <g class="bd-sway" style="transform-origin:50% 100%">
        <path d="M26 104C26 56 60 30 100 30C140 30 174 56 174 104C174 118 162 122 148 118C120 110 80 110 52 118C38 122 26 118 26 104Z" fill="url(#${id}-b)"/>
        <g fill="#FFF6EA"><circle cx="66" cy="68" r="11"/><circle cx="108" cy="50" r="9"/><circle cx="144" cy="80" r="10.5"/><circle cx="96" cy="88" r="6.5"/><circle cx="46" cy="98" r="6"/><circle cx="160" cy="104" r="4.5"/></g>
        ${shine(60, 48, 14, 7, -28)}</g>
      ${face(id, [[85, 144, 10], [115, 144, 10]], [100, 162, 13], [[71, 159], [129, 159]], { rx: 9, ry: 6 })}`,
  },
  frog: {
    color: ["#76D35F", "#BDF39A", "#3D9A3B"], motion: "breathe", pop: "heart", at: [100, 110], zz: [172, 54],
    draw: (c, id) => `
      <ellipse cx="64" cy="182" rx="17" ry="7" fill="${c[2]}"/><ellipse cx="136" cy="182" rx="17" ry="7" fill="${c[2]}"/>
      <g fill="url(#${id}-b)"><circle cx="66" cy="82" r="26"/><circle cx="134" cy="82" r="26"/>
        <path d="M100 76C150 76 174 110 174 142C174 172 144 184 100 184C56 184 26 172 26 142C26 110 50 76 100 76Z"/></g>
      <ellipse cx="100" cy="160" rx="48" ry="21" fill="#E9F9C2" opacity=".5"/>
      ${shine(52, 72, 9, 6)}${shine(122, 70, 9, 6)}
      <circle cx="93" cy="108" r="2.6" fill="${c[2]}"/><circle cx="107" cy="108" r="2.6" fill="${c[2]}"/>
      ${face(id, [[66, 81, 16], [134, 81, 16]], [100, 124, 50, 15], [[52, 128], [148, 128]])}`,
  },
  bunny: {
    color: ["#FFB9CD", "#FFE6EE", "#E5859F"], motion: "breathe", pop: "heart", at: [100, 132], zz: [152, 60],
    draw: (c, id) => `
      <g class="bd-twitch" style="transform-origin:50% 100%"><path d="M62 84C48 62 46 26 58 13C68 4 81 15 83 36C85 55 83 72 81 84Z" fill="url(#${id}-b)"/>
        <path d="M65 74C57 57 56 32 62 22C67 16 74 24 75 38C76 52 75 64 74 74Z" fill="#FF8DAE" opacity=".85"/></g>
      <g class="bd-flop" style="transform-origin:20% 100%"><path d="M138 84C152 62 154 26 142 13C132 4 119 15 117 36C115 55 117 72 119 84Z" fill="url(#${id}-b)"/>
        <path d="M135 74C143 57 144 32 138 22C133 16 126 24 125 38C124 52 125 64 126 74Z" fill="#FF8DAE" opacity=".85"/></g>
      <ellipse cx="80" cy="182" rx="14" ry="6" fill="${c[1]}"/><ellipse cx="120" cy="182" rx="14" ry="6" fill="${c[1]}"/>
      <path d="M100 66C146 66 166 100 166 138C166 168 144 184 100 184C56 184 34 168 34 138C34 100 54 66 100 66Z" fill="url(#${id}-b)"/>
      ${shine(64, 98, 13, 8)}
      ${face(id, [[78, 126, 13], [122, 126, 13]], [100, 151, 16], [[60, 147], [140, 147]], {
        smile: `<path class="bd-m-smile" d="M91 147Q95.5 152 100 147.5Q104.5 152 109 147" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        extra: `<ellipse cx="100" cy="146" rx="19" ry="11" fill="#FFF4F7" opacity=".6"/><path d="M95.5 139H104.5Q100 145 100 145Q100 145 95.5 139Z" fill="#FF6F96" stroke="#FF6F96" stroke-width="3" stroke-linejoin="round"/>`,
        under: true })}`,
  },
  panda: {
    color: ["#F6F5F1", "#FFFFFF", "#C4C0B6"], motion: "breathe", pop: "leaf", at: [100, 128], zz: [154, 56],
    draw: (c, id) => `
      <circle cx="54" cy="76" r="20" fill="#26252E"/><circle cx="146" cy="76" r="20" fill="#26252E"/>
      <circle cx="56" cy="78" r="9" fill="#3C3A47"/><circle cx="144" cy="78" r="9" fill="#3C3A47"/>
      <path d="M100 62C150 62 170 98 170 136C170 168 146 184 100 184C54 184 30 168 30 136C30 98 50 62 100 62Z" fill="url(#${id}-b)"/>
      <ellipse cx="64" cy="180" rx="19" ry="10" fill="#26252E"/><ellipse cx="136" cy="180" rx="19" ry="10" fill="#26252E"/>
      ${shine(62, 92, 14, 8)}
      ${face(id, [[77, 123, 10], [123, 123, 10]], [100, 153, 14], [[56, 148], [144, 148]], { lid: "#F6F5F1",
        smile: `<path class="bd-m-smile" d="M92 150Q96 154.5 100 150.5Q104 154.5 108 150" fill="none" stroke="#26252E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
        extra: `<ellipse cx="75" cy="125" rx="18" ry="14" transform="rotate(-28 75 125)" fill="#26252E"/><ellipse cx="125" cy="125" rx="18" ry="14" transform="rotate(28 125 125)" fill="#26252E"/>
          <path d="M94 139H106Q100 146 100 146Q100 146 94 139Z" fill="#26252E" stroke="#26252E" stroke-width="3" stroke-linejoin="round"/>`,
        under: true })}`,
  },
  penguin: {
    color: ["#3E5096", "#7088D8", "#222C5C"], stem: ["#FFFFFF", "#FFFFFF", "#D3DAEA"], stemAt: [90, 110, 90], motion: "breathe", pop: "snow", at: [100, 118], zz: [152, 44],
    draw: (c, id) => `
      <ellipse cx="82" cy="182" rx="13" ry="5.5" fill="#FF9F43"/><ellipse cx="118" cy="182" rx="13" ry="5.5" fill="#FF9F43"/>
      <path d="M100 40C142 40 164 88 164 132C164 166 136 184 100 184C64 184 36 166 36 132C36 88 58 40 100 40Z" fill="url(#${id}-b)"/>
      <path d="M100 86C108 72 136 72 140 98C143 118 134 130 133 140C140 160 128 180 100 180C72 180 60 160 67 140C66 130 57 118 60 98C64 72 92 72 100 86Z" fill="url(#${id}-s)"/>
      ${shine(70, 64, 14, 8)}
      <g class="bd-flap" style="--bd-s:1;transform-origin:90% 8%"><path d="M42 108C28 122 25 148 33 160C42 157 48 140 48 114Z" fill="${c[2]}"/></g>
      <g class="bd-flap" style="--bd-s:-1;transform-origin:10% 8%"><path d="M158 108C172 122 175 148 167 160C158 157 152 140 152 114Z" fill="${c[2]}"/></g>
      ${face(id, [[82, 110, 11], [118, 110, 11]], [100, 128, 14], [[68, 128], [132, 128]], { beak: .78 })}`,
  },
  whale: {
    color: ["#4C9BFF", "#A3CEFF", "#2A62D4"], stem: ["#EAF4FF", "#FFFFFF", "#BCD6F5"], stemAt: [90, 150, 90], motion: "float", pop: "drop", at: [118, 128], zz: [166, 58],
    draw: (c, id) => `
      <path d="M54 126C42 114 36 100 36 86C26 86 16 78 12 66C24 66 32 70 38 76C38 64 44 56 56 52C56 66 50 78 46 88C48 102 56 114 66 122Z" fill="url(#${id}-b)"/>
      <path d="M30 128C30 92 64 74 104 74C148 74 172 100 172 132C172 166 142 182 100 182C56 182 30 164 30 128Z" fill="url(#${id}-b)"/>
      <path d="M42 146C66 166 140 170 170 142C166 168 138 182 100 182C68 182 48 168 42 146Z" fill="url(#${id}-s)"/>
      <g stroke="${c[2]}" stroke-width="2.2" stroke-linecap="round" opacity=".22" fill="none"><path d="M84 166Q100 170 116 166"/><path d="M92 174Q104 177 118 173"/></g>
      ${shine(86, 88, 16, 8, -14)}
      <g class="bd-spout" style="transform-origin:50% 100%"><g fill="none" stroke="#9FD3FF" stroke-width="4" stroke-linecap="round"><path d="M114 70C110 56 102 50 92 50"/><path d="M114 70V44"/><path d="M114 70C118 56 126 50 136 50"/></g>
        <circle cx="88" cy="52" r="4" fill="#9FD3FF"/><circle cx="114" cy="38" r="4" fill="#9FD3FF"/><circle cx="140" cy="52" r="4" fill="#9FD3FF"/></g>
      ${face(id, [[100, 122, 12], [138, 122, 12]], [120, 142, 20], [[84, 140], [154, 140]])}`,
  },
  cactus: {
    color: ["#56C08B", "#A2EBC0", "#2C8A5F"], stem: ["#E2774E", "#F6A887", "#B5502C"], stemAt: [80, 140, 80], motion: "breathe", pop: "flower", at: [100, 102], zz: [150, 40],
    draw: (c, id) => `
      <path d="M66 114H54C47 114 44 110 44 103V88" fill="none" stroke="url(#${id}-b)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="bd-flap" style="--bd-s:-1;transform-origin:0% 100%"><path d="M134 104H146C153 104 156 100 156 93V78" fill="none" stroke="url(#${id}-b)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/></g>
      <path d="M100 42C126 42 136 60 136 82V140H64V82C64 60 74 42 100 42Z" fill="url(#${id}-b)"/>
      <g stroke="${c[2]}" stroke-width="2" stroke-linecap="round" opacity=".28"><path d="M84 52V136"/><path d="M116 52V136"/></g>
      <g stroke="#F1FFF6" stroke-width="1.7" stroke-linecap="round" opacity=".9" fill="none"><path d="M74 70l-4-3M74 70l-4 3"/><path d="M127 64l4-3M127 64l4 3"/><path d="M71 122l-4-3M71 122l-4 3"/><path d="M129 122l4-3M129 122l4 3"/><path d="M47 96l-4-2M153 84l4-2"/></g>
      ${shine(78, 64, 8, 14, -10)}
      <g class="bd-sway" style="transform-origin:50% 100%">${petals(100, 38, 6.5, 6, "#FF8FB8")}<circle cx="100" cy="38" r="4.5" fill="#FFD447"/></g>
      <path d="M57 144H143L136 179Q135 186 128 186H72Q65 186 64 179Z" fill="url(#${id}-s)"/>
      <rect x="50" y="130" width="100" height="18" rx="7" fill="url(#${id}-s)"/>
      <path d="M56 148H144" stroke="#9E4526" stroke-width="2" opacity=".35"/>
      ${face(id, [[86, 96, 9.5], [114, 96, 9.5]], [100, 112, 12], [[75, 108], [125, 108]], { rx: 8, ry: 5 })}`,
  },
  owl: {
    color: ["#BC875B", "#E8BE93", "#7C5333"], stem: ["#F7E9D6", "#FFFFFF", "#DDC3A0"], stemAt: [88, 96, 70], motion: "breathe", pop: "star", at: [100, 112], zz: [154, 46],
    draw: (c, id) => `
      <g class="bd-twitch" style="transform-origin:80% 100%"><path d="M56 78L46 40L82 62Z" fill="url(#${id}-b)" stroke="url(#${id}-b)" stroke-width="8" stroke-linejoin="round"/></g>
      <path d="M144 78L154 40L118 62Z" fill="url(#${id}-b)" stroke="url(#${id}-b)" stroke-width="8" stroke-linejoin="round"/>
      <ellipse cx="84" cy="182" rx="10" ry="5" fill="#F2A23A"/><ellipse cx="116" cy="182" rx="10" ry="5" fill="#F2A23A"/>
      <path d="M100 50C146 50 166 92 166 134C166 166 140 184 100 184C60 184 34 166 34 134C34 92 54 50 100 50Z" fill="url(#${id}-b)"/>
      <ellipse cx="100" cy="158" rx="36" ry="23" fill="${c[1]}" opacity=".45"/>
      <g fill="none" stroke="${c[2]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".45"><path d="M86 150l5 4 5-4"/><path d="M104 150l5 4 5-4"/><path d="M95 162l5 4 5-4"/></g>
      ${shine(64, 76, 12, 7)}
      <g class="bd-flap" style="--bd-s:1;transform-origin:80% 5%"><path d="M40 112C30 134 34 162 52 176C57 158 55 132 46 110Z" fill="${c[2]}"/></g>
      <g class="bd-flap" style="--bd-s:-1;transform-origin:20% 5%"><path d="M160 112C170 134 166 162 148 176C143 158 145 132 154 110Z" fill="${c[2]}"/></g>
      ${face(id, [[77, 104, 17, "owl"], [123, 104, 17, "owl"]], [100, 126, 12], [[54, 128], [146, 128]], {
        beak: .62, under: true, extra: `<circle cx="77" cy="104" r="25" fill="url(#${id}-s)"/><circle cx="123" cy="104" r="25" fill="url(#${id}-s)"/>` })}`,
  },
  octopus: {
    color: ["#E07BEF", "#F8C6FF", "#A848C2"], motion: "float", pop: "bubble", at: [100, 110], zz: [158, 40],
    draw: (c, id) => `
      <g fill="none" stroke="url(#${id}-b)" stroke-width="17" stroke-linecap="round">
        ${["M60 136C46 148 40 164 50 174", "M80 142C74 156 72 168 82 176", "M100 144C100 158 96 168 104 178", "M120 142C126 156 128 168 118 176", "M140 136C154 148 160 164 150 174"].map((d, i) => `<path class="bd-wave" style="--i:${i}" d="${d}"/>`).join("")}</g>
      <path d="M100 34C142 34 166 66 166 102C166 132 140 150 100 150C60 150 34 132 34 102C34 66 58 34 100 34Z" fill="url(#${id}-b)"/>
      <g fill="${c[1]}" opacity=".55"><circle cx="126" cy="56" r="7"/><circle cx="144" cy="78" r="4.5"/><circle cx="112" cy="44" r="3.5"/></g>
      ${shine(66, 62, 15, 9)}
      ${face(id, [[80, 106, 13], [120, 106, 13]], [100, 127, 16], [[62, 122], [138, 122]])}`,
  },
  onigiri: {
    color: ["#FBF8F0", "#FFFFFF", "#D6CCB6"], motion: "jelly", pop: "heart", at: [100, 118], zz: [152, 50],
    draw: (c, id) => `
      <path d="M100 30C112 30 120 38 128 50L166 118C178 142 168 182 132 182H68C32 182 22 142 34 118L72 50C80 38 88 30 100 30Z" fill="url(#${id}-b)"/>
      ${grains(c[2], [[62, 140, 30], [142, 130, -20], [124, 84, 40], [76, 90, -35], [150, 156, 10], [50, 160, -15], [104, 46, 0], [140, 106, 60], [58, 118, -50]])}
      ${shine(84, 60, 12, 7, -55)}
      <g fill="#2B2B2B"><ellipse cx="94" cy="58" rx="1.8" ry="3" transform="rotate(-30 94 58)"/><ellipse cx="109" cy="66" rx="1.8" ry="3" transform="rotate(25 109 66)"/></g>
      <path d="M72 150Q72 143 79 143H121Q128 143 128 150V182H72Z" fill="#22302E"/>
      <path d="M79 150H121" stroke="#3D504C" stroke-width="2" stroke-linecap="round"/>
      ${face(id, [[82, 110, 11], [118, 110, 11]], [100, 126, 14], [[66, 126], [134, 126]])}`,
  },
};

// The face: eyes, mouth and cheeks in one group that turns toward the cursor.
function face(id, eyes, [mx, my, mw, md], cks, o = {}) {
  const m = o.beak ? beak(mx, my, o.beak === true ? 1 : o.beak) : mouth(id, mx, my, mw, { d: md, ...o });
  return `<g class="bd-face">${o.under ? o.extra : ""}${cheeks(cks, o.rx, o.ry)}${eyes.map(([x, y, r, look]) => eye(x, y, r, look, o.ink === LED ? LED : INK, o.lid)).join("")}${m}${o.under ? "" : o.extra || ""}</g>`;
}
// Birds' beaks open instead of smiling.
function beak(x, y, s = 1) {
  const top = dy => `<path d="M${x - 13} ${y - 4 + dy}Q${x} ${y - 11 + dy} ${x + 13} ${y - 4 + dy}Q${x + 6} ${y + 6 + dy} ${x} ${y + 8 + dy}Q${x - 6} ${y + 6 + dy} ${x - 13} ${y - 4 + dy}Z" fill="#FF8F3F"/>
    <path d="M${x - 7} ${y - 6 + dy}Q${x} ${y - 9 + dy} ${x + 5} ${y - 6.5 + dy}" fill="none" stroke="#FFC48A" stroke-width="2.2" stroke-linecap="round"/>`;
  const low = (dy, s) => `<path d="M${x - 9 * s} ${y + dy}Q${x} ${y + dy + 3} ${x + 9 * s} ${y + dy}Q${x + 4} ${y + dy + 9 * s} ${x} ${y + dy + 10 * s}Q${x - 4} ${y + dy + 9 * s} ${x - 9 * s} ${y + dy}Z" fill="#E8692A"/>`;
  return `<g class="bd-m"${s !== 1 ? ` transform="translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})"` : ""}>
    <g class="bd-m-smile">${low(2, .8)}${top(0)}</g>
    <g class="bd-m-grin"><path d="M${x - 10} ${y}Q${x} ${y - 3} ${x + 10} ${y}Q${x + 9} ${y + 13} ${x} ${y + 15}Q${x - 9} ${y + 13} ${x - 10} ${y}Z" fill="${MOUTH}"/>
      <ellipse cx="${x}" cy="${y + 10}" rx="5" ry="3" fill="${TONGUE}"/>${low(11, 1)}${top(-3)}</g>
    <g class="bd-m-o"><ellipse cx="${x}" cy="${y + 7}" rx="6" ry="7" fill="${MOUTH}"/>${low(9, .8)}${top(-2)}</g>
    <g class="bd-m-flat">${low(2, .8)}${top(0)}</g></g>`;
}

// What pops out on a click (or a pet): each character has its own.
const POPS = {
  heart: `<svg viewBox="0 0 24 24"><path d="M12 21.2C5.6 16.6 2 13.2 2 8.9 2 5.9 4.3 3.6 7.2 3.6c1.9 0 3.6 1 4.8 2.6 1.2-1.6 2.9-2.6 4.8-2.6 2.9 0 5.2 2.3 5.2 5.3 0 4.3-3.6 7.7-10 12.3z" fill="#FF5C8A"/><ellipse cx="7.4" cy="8.2" rx="2.2" ry="1.4" transform="rotate(-35 7.4 8.2)" fill="#fff" opacity=".6"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5C7.1 11.3 11.3 7.1 12 1.5z" fill="#FFD447"/></svg>`,
  note: `<svg viewBox="0 0 24 24"><path d="M9 4.5l11-2.5v13.2a3.3 3 0 1 1-2.2-2.8V6.6L11.2 8.1v9.6A3.3 3 0 1 1 9 14.9z" fill="#8FE8FF"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24"><path d="M4 20C4 10 10 3.5 20.5 3.5 20.5 14 14 20 4 20z" fill="#7BD88F"/><path d="M4.5 19.5L14 10" stroke="#3E9B55" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  snow: `<svg viewBox="0 0 24 24" fill="none" stroke="#CFEAFF" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4.5L12 6.8l2.5-2.3M9.5 19.5L12 17.2l2.5 2.3"/></svg>`,
  drop: `<svg viewBox="0 0 24 24"><path d="M12 2.5S5 10.4 5 15.2a7 7 0 0 0 14 0C19 10.4 12 2.5 12 2.5z" fill="#62B6FF"/><path d="M8.6 15.5a3.4 3.4 0 0 0 2.6 3.3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/></svg>`,
  flower: `<svg viewBox="0 0 24 24">${petals(12, 12, 5.6, 4.6, "#FF8FB8")}<circle cx="12" cy="12" r="3.4" fill="#FFD447"/></svg>`,
  bubble: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#BDEBFF" fill-opacity=".18" stroke="#BDEBFF" stroke-width="1.6"/><path d="M7.5 9.5a5 5 0 0 1 3.5-3.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
};

/* ---------- styles (added once) ---------- */
let styled = false;
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `
[data-buddy] { position: relative; display: block; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }
.bd-svg { display: block; width: 100%; height: auto; overflow: visible; }
.bd-svg :is(.bd-hop, .bd-breathe, .bd-eye, .bd-open, .bd-iris, .bd-happy, .bd-shut, .bd-m > *, .bd-cheek, .bd-shadow, .bd-z, .bd-glow) { transform-box: fill-box; transform-origin: center; }
.bd-svg :is(.bd-hop, .bd-breathe) { transform-origin: 50% 100%; }
.bd-svg :is(.bd-flap, .bd-swing, .bd-twitch, .bd-sway, .bd-flop, .bd-spout) { transform-box: fill-box; }
.bd-svg .bd-wave { transform-box: fill-box; transform-origin: 50% 0%; animation: bd-wave 1.9s ease-in-out infinite alternate; animation-delay: calc(var(--bd-d, 0s) + var(--i, 0) * -.38s); }
@keyframes bd-wave { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
.bd-flop { transform: rotate(18deg); transition: transform .5s cubic-bezier(.34, 1.56, .64, 1); }
:is([data-mood="happy"], [data-mood="wow"]) .bd-flop { transform: rotate(3deg); }
.bd-spout { opacity: 0; transform: translateY(14px) scale(.3); transition: opacity .15s ease-out, transform .45s cubic-bezier(.34, 1.56, .64, 1); }
[data-mood="happy"] .bd-spout { opacity: 1; transform: none; }
.bd-breathe { animation: bd-breathe 3.6s cubic-bezier(.45, 0, .55, 1) var(--bd-d, 0s) infinite alternate; }
@keyframes bd-breathe { to { transform: scale(1.022, .976); } }
.bd-jelly .bd-breathe { animation: bd-jelly 3.4s ease-in-out var(--bd-d, 0s) infinite; }
@keyframes bd-jelly { 0%, 100% { transform: none; } 30% { transform: scale(1.035, .965) skewX(-1.6deg); } 70% { transform: scale(.975, 1.025) skewX(1.4deg); } }
.bd-float .bd-breathe { animation: bd-float 2.9s cubic-bezier(.45, 0, .55, 1) var(--bd-d, 0s) infinite alternate; }
.bd-float .bd-shadow { animation: bd-shade 2.9s cubic-bezier(.45, 0, .55, 1) var(--bd-d, 0s) infinite alternate; }
@keyframes bd-float { to { transform: translateY(-10px); } }
@keyframes bd-shade { to { transform: scale(.8); opacity: .55; } }
.bd-swing { animation: bd-swing 2.8s ease-in-out var(--bd-d, 0s) infinite alternate; }
@keyframes bd-swing { from { transform: rotate(-5deg); } to { transform: rotate(7deg); } }
.bd-sway { animation: bd-sway 4.2s ease-in-out var(--bd-d, 0s) infinite alternate; }
@keyframes bd-sway { from { transform: rotate(-2deg); } to { transform: rotate(2.4deg); } }
.bd-twitch { animation: bd-twitch 6.5s linear var(--bd-d, 0s) infinite; }
@keyframes bd-twitch { 0%, 86%, 100% { transform: none; } 88.5% { transform: rotate(-13deg); } 91% { transform: none; } 93% { transform: rotate(-7deg); } 95.5% { transform: none; } }
.bd-glow { animation: bd-led 5s steps(1) var(--bd-d, 0s) infinite; }
@keyframes bd-led { 0%, 100% { opacity: 1; } 80% { opacity: .35; } 83% { opacity: 1; } 86% { opacity: .35; } 89% { opacity: 1; } }
[data-mood="happy"] .bd-flap { animation: bd-flap .2s ease-in-out infinite alternate; }
@keyframes bd-flap { to { transform: rotate(calc(var(--bd-s, 1) * -26deg)); } }

.bd-svg :is(.bd-open, .bd-happy, .bd-shut, .bd-m > *, .bd-cheek, .bd-iris) { transition: opacity .14s ease-out, transform .38s cubic-bezier(.34, 1.56, .64, 1); }
.bd-svg :is(.bd-happy, .bd-shut, .bd-m-grin, .bd-m-o, .bd-m-flat) { opacity: 0; transform: scale(.7, .35); }
.bd-cheek { opacity: .7; }
[data-mood="happy"] .bd-open { opacity: 0; transform: scaleY(.2); }
[data-mood="happy"] .bd-happy, [data-mood="happy"] .bd-m-grin { opacity: 1; transform: none; }
[data-mood="happy"] .bd-cheek { opacity: 1; transform: scale(1.25); }
[data-mood="wow"] .bd-open { transform: scale(1.14); }
[data-mood="wow"] .bd-iris { transform: scale(.78); }
[data-mood="wow"] .bd-m-o { opacity: 1; transform: none; }
[data-mood="sleep"] .bd-open { opacity: 0; transform: scaleY(.1); }
[data-mood="sleep"] .bd-shut, [data-mood="sleep"] .bd-m-flat { opacity: 1; transform: none; }
[data-mood="sleep"] .bd-cheek { opacity: .4; }
:is([data-mood="happy"], [data-mood="wow"], [data-mood="sleep"]) .bd-m-smile { opacity: 0; transform: scale(.6); }
.bd-z { opacity: 0; font: 800 26px/1 system-ui, sans-serif; fill: currentColor; }
.bd-z:nth-child(2) { font-size: 20px; } .bd-z:nth-child(3) { font-size: 15px; }
[data-mood="sleep"] .bd-z { animation: bd-z 2.8s cubic-bezier(.25, .6, .35, 1) infinite; }
[data-mood="sleep"] .bd-z:nth-child(2) { animation-delay: .93s; } [data-mood="sleep"] .bd-z:nth-child(3) { animation-delay: 1.86s; }
@keyframes bd-z { 0% { opacity: 0; transform: translate(0, 0) scale(.5); } 22% { opacity: .85; } 100% { opacity: 0; transform: translate(18px, -38px) scale(1.2); } }
.bd-pop { position: absolute; left: 50%; top: 14%; width: 20%; margin-left: -10%; pointer-events: none; z-index: 2; }
.bd-pop svg { display: block; width: 100%; height: auto; filter: drop-shadow(0 3px 6px rgba(0, 0, 0, .25)); }
.bd-off, .bd-off * { animation-play-state: paused !important; }
@media (prefers-reduced-motion: reduce) { .bd-svg, .bd-svg * { animation: none !important; transition: none !important; } }`;
  document.head.append(s);
}

/* ---------- building one ---------- */
let uid = 0;
function build(el) {
  const kind = KINDS[el.dataset.buddy] ? el.dataset.buddy : "blob", k = KINDS[kind];
  const c = el.dataset.color ? tone(el.dataset.color) : k.color, stem = k.stem || c, id = "bd" + ++uid;
  const grad = (gid, [base, light, shade], cx = 76, cy = 56, r = 160) => `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${light}"/><stop offset=".48" stop-color="${base}"/><stop offset="1" stop-color="${shade}"/></radialGradient>`;
  const [zx, zy] = k.zz;
  const svg = `<svg class="bd-svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false" data-mood="idle">
    <defs>${grad(id + "-b", c)}${grad(id + "-s", stem, ...(k.stemAt || [80, 120, 90]))}
      <radialGradient id="${id}-r"><stop offset="0" stop-color="#FF6B6B" stop-opacity=".55"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-scr" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="${LED}" stop-opacity=".16"/><stop offset="1" stop-color="${LED}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-glow"><stop offset="0" stop-color="${c[0]}" stop-opacity=".3"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="bd-shadow"><ellipse cx="100" cy="186" rx="80" ry="15" fill="url(#${id}-glow)"/><ellipse cx="100" cy="186" rx="50" ry="7.5" fill="url(#bdShadow)"/></g>
    <g class="bd-lean"><g class="bd-hop"><g class="bd-breathe">${k.draw(c, id)}</g></g></g>
    <g class="bd-zz"><text class="bd-z" x="${zx}" y="${zy}">z</text><text class="bd-z" x="${zx + 4}" y="${zy - 4}">z</text><text class="bd-z" x="${zx + 7}" y="${zy - 7}">z</text></g>
  </svg>`;
  el.insertAdjacentHTML("beforeend", svg);
  const root = el.lastElementChild;
  root.classList.add("bd-" + k.motion);
  root.style.setProperty("--bd-d", (-Math.random() * 6).toFixed(2) + "s");
  const spring = () => ({ x: 0, v: 0, t: 0 });
  return {
    el, svg: root, kind: k,
    lean: root.querySelector(".bd-lean"), hop: root.querySelector(".bd-hop"), face: root.querySelector(".bd-face"), shadow: root.querySelector(".bd-shadow"),
    eyes: [...root.querySelectorAll(".bd-eye")],
    pupils: [...root.querySelectorAll(".bd-pupil")].map(p => ({ el: p, x: +p.dataset.x, y: +p.dataset.y, reach: +p.dataset.reach, sx: spring(), sy: spring() })),
    fx: spring(), fy: spring(), a: spring(),
    mood: "idle", hover: false, pressed: false, asleep: false, until: 0, wowUntil: 0, glance: null, doze: Math.random() < .5 ? -1 : 1,
  };
}

// Shared gradients every buddy uses (eye whites, blush, highlights, shadow), added to the page once.
let shared = false;
function sharedDefs() {
  if (shared) return; shared = true;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  s.innerHTML = `<defs>
    <radialGradient id="bdWhite" cx=".42" cy=".34" r=".7"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#E4E0F0"/></radialGradient>
    <radialGradient id="bdBlush"><stop offset="0" stop-color="${BLUSH}" stop-opacity=".85"/><stop offset="1" stop-color="${BLUSH}" stop-opacity="0"/></radialGradient>
    <radialGradient id="bdShine"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="bdShadow"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="bdAmber" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFE68A"/><stop offset=".7" stop-color="#FFC233"/><stop offset="1" stop-color="#E8961C"/></radialGradient>
    <radialGradient id="bdLed"><stop offset="0" stop-color="${LED}" stop-opacity=".45"/><stop offset="1" stop-color="${LED}" stop-opacity="0"/></radialGradient></defs>`;
  document.body.prepend(s);
}

/* ---------- the cast comes alive ---------- */
export function buddies(root, { cast = "[data-buddy]", sleep = 15, hearts = true } = {}) {
  style(); sharedDefs();
  const still = reduced();
  const list = (root.matches?.(cast) ? [root] : [...root.querySelectorAll(cast)]).map(build);
  let raf = 0, prev = 0, visible = false, mx = null, my = null, last = performance.now(), asleep = false;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };

  /* mood: what the face shows, worked out from what is happening to this buddy */
  const refresh = b => {
    const now = performance.now();
    const m = b.wowUntil > now || b.pressed ? "wow" : b.asleep ? "sleep" : b.hover || b.until > now ? "happy" : "idle";
    if (m !== b.mood) { b.mood = m; b.svg.dataset.mood = m; }
    kick();
  };

  /* motion: springs for the pupils, the face and the lean, run only while something is still moving */
  const K = 190, C = 15;
  const step = (s, dt) => { s.v += ((s.t - s.x) * K - s.v * C) * dt; s.x += s.v * dt; return Math.abs(s.t - s.x) + Math.abs(s.v) > .02; };
  const frame = now => {
    raf = 0;
    const dt = Math.min(1 / 30, prev ? (now - prev) / 1000 : 1 / 60); prev = now;
    const rects = list.map(b => b.svg.getBoundingClientRect());          // read everything first, then write
    let busy = false;
    list.forEach((b, i) => {
      const r = rects[i], s = r.width / 200;
      const tx = mx ?? b.glance?.x, ty = my ?? b.glance?.y;
      if (b.asleep) {                                                     // head droops, body slumps to one side
        b.pupils.forEach(p => { p.sx.t = 0; p.sy.t = p.reach * .4; });
        b.fx.t = 0; b.fy.t = 5; b.a.t = b.doze * 4;
      } else if (tx == null) {
        b.pupils.forEach(p => { p.sx.t = p.sy.t = 0; }); b.fx.t = b.fy.t = b.a.t = 0;
      } else {
        b.pupils.forEach(p => {                                           // each eye aims on its own, so they converge up close
          const dx = tx - (r.left + p.x * s), dy = ty - (r.top + p.y * s), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (r.width * .7));
          p.sx.t = dx / d * p.reach * k; p.sy.t = dy / d * p.reach * k;
        });
        const [ax, ay] = b.kind.at, dx = tx - (r.left + ax * s), dy = ty - (r.top + ay * s), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (r.width * 1.4));
        b.fx.t = dx / d * 7 * k; b.fy.t = dy / d * 6 * k;
        b.a.t = Math.max(-1, Math.min(1, dx / (r.width * 2.5))) * 6;
      }
      b.pupils.forEach(p => { busy = step(p.sx, dt) | step(p.sy, dt) | busy; });
      busy = step(b.fx, dt) | step(b.fy, dt) | step(b.a, dt) | busy;
    });
    list.forEach(b => {
      b.pupils.forEach(p => p.el.setAttribute("transform", `translate(${p.sx.x.toFixed(2)} ${p.sy.x.toFixed(2)})`));
      b.face.setAttribute("transform", `translate(${b.fx.x.toFixed(2)} ${b.fy.x.toFixed(2)})`);
      b.lean.setAttribute("transform", `rotate(${b.a.x.toFixed(2)} 100 184)`);
    });
    if (busy && visible) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible && !still) { prev = 0; raf = requestAnimationFrame(frame); } };

  /* reactions */
  const anim = (el, frames, opts) => { if (!still) el.animate(frames, opts); };
  const hop = b => {
    anim(b.hop, [{ transform: "none" }, { transform: "translateY(-8px) scale(.97, 1.04)", offset: .4, easing: "cubic-bezier(.6, 0, .9, .5)" }, { transform: "scale(1.04, .96)", offset: .72, easing: "cubic-bezier(.3, 1.5, .6, 1)" }, { transform: "none" }],
      { duration: 460, easing: "cubic-bezier(.2, .8, .3, 1)" });
  };
  const jump = b => {
    const ease = ["cubic-bezier(.3, 0, .3, 1)", "cubic-bezier(.15, .7, .3, 1)", "cubic-bezier(.6, 0, .9, .45)", "cubic-bezier(.3, 1.6, .6, 1)"];
    anim(b.hop, [{ transform: "none", easing: ease[0] }, { transform: "scale(1.1, .86)", offset: .16, easing: ease[1] }, { transform: "translateY(-30px) scale(.93, 1.09)", offset: .48, easing: ease[2] },
      { transform: "scale(1.09, .9)", offset: .76, easing: ease[3] }, { transform: "none" }], { duration: 760 });
    anim(b.shadow, [{ transform: "none", easing: ease[0] }, { transform: "scale(1.06)", offset: .16, easing: ease[1] }, { transform: "scale(.66)", opacity: .45, offset: .48, easing: ease[2] },
      { transform: "scale(1.08)", offset: .76, easing: ease[3] }, { transform: "none" }], { duration: 760 });
  };
  const wiggle = b => anim(b.hop, [{ transform: "none" }, { transform: "rotate(-6deg) scale(1.03, .97)" }, { transform: "rotate(5deg)" }, { transform: "rotate(-3deg)" }, { transform: "none" }], { duration: 520, easing: "ease-in-out" });
  const pop = (b, n = 1) => {
    if (!hearts || still) return;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span"), side = n === 1 ? (Math.random() - .5) * .6 : i - (n - 1) / 2;
      p.className = "bd-pop"; p.innerHTML = POPS[b.kind.pop]; b.el.append(p);
      const w = b.el.clientWidth, x = side * w * .32, size = n > 1 && i !== (n - 1) / 2 ? .75 : 1, rot = side * 22;
      p.animate([{ transform: `translate(0, 10px) scale(.3) rotate(0deg)`, opacity: 0 },
        { transform: `translate(${x * .55}px, ${-w * .2}px) scale(${size * 1.15}) rotate(${rot * .5}deg)`, opacity: 1, offset: .25 },
        { transform: `translate(${x}px, ${-w * .62}px) scale(${size * .85}) rotate(${rot}deg)`, opacity: 0 }],
        { duration: 1100 + i * 90, delay: i * 70, easing: "cubic-bezier(.2, .7, .3, 1)", fill: "backwards" }).finished.then(() => p.remove(), () => p.remove());
    }
  };

  /* blinking: each buddy on its own clock, now and then a double blink */
  const blink = b => {
    if (visible && !document.hidden && (b.mood === "idle" || b.mood === "wow")) {
      const twice = Math.random() < .2;
      b.eyes.forEach(e => e.animate(twice ? [{ transform: "none" }, { transform: "scaleY(.1)" }, { transform: "none" }, { transform: "scaleY(.1)" }, { transform: "none" }] : [{ transform: "none" }, { transform: "scaleY(.1)" }, { transform: "none" }],
        { duration: twice ? 340 : 170, easing: "ease-in-out" }));
    }
    later(() => blink(b), 2200 + Math.random() * 4400);
  };
  if (!still) list.forEach(b => later(() => blink(b), 600 + Math.random() * 3000));

  /* glancing: with no pointer on the page they look around, often at a neighbour */
  const glance = () => {
    if (mx === null && visible && !still) list.forEach(b => {
      const r = b.svg.getBoundingClientRect(), other = list[Math.floor(Math.random() * list.length)];
      if (other !== b && Math.random() < .55) { const o = other.svg.getBoundingClientRect(); b.glance = { x: o.left + o.width / 2, y: o.top + o.height * .5 }; }
      else b.glance = Math.random() < .25 ? null : { x: r.left + r.width / 2 + (Math.random() - .5) * r.width * 4, y: r.top + r.height / 2 + (Math.random() - .5) * r.height * 2 };
    });
    kick();
    later(glance, 1400 + Math.random() * 1600);
  };
  later(glance, 1200);

  /* sleep: after `sleep` seconds of nothing they nod off one by one; any activity startles them awake */
  const wake = () => {
    last = performance.now();
    if (!asleep) return;
    asleep = false;
    list.forEach(b => later(() => { if (!b.asleep) return; b.asleep = false; b.wowUntil = performance.now() + 650; hop(b); refresh(b); later(() => refresh(b), 700); }, Math.random() * 220));
  };
  const nap = setInterval(() => {
    if (!sleep || asleep || !visible || document.hidden || list.some(b => b.hover)) return;
    if (performance.now() - last < sleep * 1000) return;
    asleep = true;
    list.forEach(b => later(() => { if (asleep) { b.asleep = true; b.doze = Math.random() < .5 ? -1 : 1; refresh(b); } }, Math.random() * 2600));
  }, 1000);

  /* pointer */
  const onMove = e => { mx = e.clientX; my = e.clientY; wake(); kick(); };
  const onOut = e => { if (!e.relatedTarget) { mx = my = null; kick(); } };
  const onScroll = () => { last = performance.now(); kick(); };
  addEventListener("pointermove", onMove, { passive: true }); addEventListener("pointerdown", onMove, { passive: true });
  document.addEventListener("pointerout", onOut); addEventListener("scroll", onScroll, { passive: true }); addEventListener("keydown", wake);

  const off = list.map(b => {
    let dir = 0, lastX = null, turns = [], petT = 0;
    const enter = () => { b.hover = true; if (!b.asleep) hop(b); refresh(b); };
    const leave = () => { b.hover = false; b.pressed = false; refresh(b); };
    const down = e => { if (e.button > 0) return; b.pressed = true; refresh(b); };
    const up = () => {
      if (!b.pressed) return;
      b.pressed = false; b.until = performance.now() + 900;
      jump(b); later(() => pop(b, 3), 260);
      refresh(b); later(() => refresh(b), 950);
    };
    const pet = e => {                                                    // stroking: count quick changes of direction
      if (e.pointerType !== "mouse" || b.pressed) return;
      if (lastX !== null) {
        const d = Math.sign(e.clientX - lastX);
        if (d && d !== dir) { const now = performance.now(); turns = turns.filter(t => now - t < 900); turns.push(now); dir = d;
          if (turns.length >= 4 && now - petT > 700) { petT = now; turns = []; b.until = now + 1200; wiggle(b); pop(b); refresh(b); later(() => refresh(b), 1250); } }
      }
      lastX = e.clientX;
    };
    b.el.addEventListener("pointerenter", enter); b.el.addEventListener("pointerleave", leave);
    b.el.addEventListener("pointerdown", down); b.el.addEventListener("pointerup", up); b.el.addEventListener("pointermove", pet);
    return () => { ["pointerenter", "pointerleave", "pointerdown", "pointerup", "pointermove"].forEach((t, i) => b.el.removeEventListener(t, [enter, leave, down, up, pet][i])); };
  });

  /* only alive while on screen */
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    list.forEach(b => b.svg.classList.toggle("bd-off", !visible));
    if (visible) { last = performance.now(); kick(); } else { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(root);

  return {
    mood(el, name) {
      const b = list.find(x => x.el === el || x.svg === el); if (!b) return;
      b.wowUntil = 0; b.until = 0; b.asleep = name === "sleep";
      if (name === "happy") b.until = performance.now() + 1e9;
      if (name === "wow") b.wowUntil = performance.now() + 1e9;
      refresh(b);
    },
    destroy() {
      cancelAnimationFrame(raf); clearInterval(nap); timers.forEach(clearTimeout); io.disconnect(); off.forEach(f => f());
      removeEventListener("pointermove", onMove); removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerout", onOut); removeEventListener("scroll", onScroll); removeEventListener("keydown", wake);
      list.forEach(b => { b.svg.remove(); b.el.querySelectorAll(".bd-pop").forEach(p => p.remove()); });
    },
  };
}
