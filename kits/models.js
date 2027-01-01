// The premade jerseys: brands, and in each the shirts it has (2026-12-28, the user: "user gets another selection of brands and inside these
// brands you have another selection of clothing based on real models which you can customize after").
// A new shirt: draw its pattern (macora.js, brands.js, teamwear.js), then one line here. marks: where the maker's own logo sits on it. It belongs to the shirt:
// nobody can move it, take it off or cover it.
// Macora is a made-up brand (2026-12-31, the user: "we should focus on not having that many real brands, but knockoffs"); the mark is our own drawing.
//   colors = shirt, second colour, collar and details, shorts. also = other sets of colours the same shirt comes in (each gets a card of its own)
const MACORA = [["torso", 68, 372, 27], ["ra", 58, 272, 25], ["la", 279, 272, 25], ["ll", 196.5, 341.5, 23]]; // chest, both sleeves, and the left leg of the shorts across from the number
const WORN = (w, sleeves, y = 372) => [["torso", 68, y, w], ...(sleeves ? [["ra", 58, 272, w * .86], ["la", 279, 272, w * .86]] : []), ["ll", 196.5, 341.5, w * .84]]; // chest and shorts, some on the sleeves too: where the real ones have it
const BRANDS = [
  { id: "macora", name: "Macora", shirts: [
    { name: "Wyvern Eco", design: "contour", colors: ["#16275a", "#4d79d6", "#ffffff", "#0d1533"], marks: MACORA },
    { name: "Wisp", design: "wisp", colors: ["#c3aed0", "#3c4047", "#3c4047", "#c3aed0"], marks: MACORA },
    { name: "Totem", design: "totem", colors: ["#6f9fd8", "#3b5f94", "#10141c", "#6f9fd8"], marks: MACORA },
    { name: "Arcane", design: "arcane", colors: ["#c01430", "#6d0a1e", "#ffffff", "#c01430"], marks: MACORA },
    { name: "Golem", design: "golem", colors: ["#f5824f", "#4a4d57", "#ffffff", "#4a4d57"], marks: MACORA },
    { name: "Themis", design: "themis", colors: ["#4b1a94", "#6a35c4", "#ffffff", "#4b1a94"], marks: MACORA },
    { name: "Alioth", design: "alioth", colors: ["#f4f5f8", "#c01f35", "#c01f35", "#f4f5f8"], marks: MACORA },
    { name: "Sceptrum", design: "sceptrum", colors: ["#f6f6f4", "#121214", "#121214", "#f6f6f4"], marks: [["torso", 93, 366, 25], ...MACORA.slice(1)] },
    { name: "Skat", design: "skat", colors: ["#6b2a24", "#ffffff", "#ffffff", "#6b2a24"], marks: MACORA },
    { name: "Wyrm", design: "wyrm", colors: ["#9ad8ef", "#14233f", "#14233f", "#9ad8ef"], marks: MACORA },
    { name: "Polis", design: "polis", colors: ["#5a211c", "#7cc0e6", "#7cc0e6", "#5a211c"], marks: MACORA },
  ] },
  { id: "errela", name: "Errela", shirts: [
    { name: "Finale", design: "finale", colors: ["#0d0d13", "#17c8bb", "#dc3a84", "#0d0d13"], marks: WORN(34) },
    { name: "Speranza", design: "speranza", colors: ["#121c37", "#195750", "#d9b23a", "#121c37"], marks: WORN(34) },
    { name: "Arco", design: "arco", colors: ["#191f38", "#2f3cb0", "#ffffff", "#191f38"], marks: WORN(34) },
    { name: "Ombra", design: "ombra", colors: ["#f4f5f7", "#c5c9cf", "#22316a", "#f4f5f7"], marks: WORN(34) },
    { name: "Riva", design: "riva", colors: ["#151d3d", "#f6f7fa", "#f6f7fa", "#151d3d"], marks: WORN(34, false, 359) },
    { name: "Puro", design: "puro", colors: ["#f5f6f8", "#8d94a3", "#8d94a3", "#f5f6f8"], marks: WORN(34) },
    { name: "Ala", design: "ala", colors: ["#f5f6f8", "#1f2f6b", "#1f2f6b", "#f5f6f8"], marks: WORN(34) },
    { name: "Ponte", design: "ponte", colors: ["#eef1f3", "#26336b", "#26336b", "#eef1f3"], marks: WORN(34, false, 350) },
    { name: "Graffito", design: "graffito", colors: ["#1b5a66", "#d5de1e", "#ffffff", "#1b5a66"], marks: WORN(34) },
    { name: "Fianco", design: "fianco", colors: ["#0b2a52", "#ffffff", "#ffffff", "#0b2a52"], marks: WORN(34) },
    { name: "Tuono", design: "tuono", colors: ["#45484f", "#17181c", "#ffffff", "#17181c"], marks: WORN(34) },
    { name: "Levante", design: "levante", colors: ["#c4122f", "#15161c", "#ffffff", "#15161c"], marks: WORN(34, true) },
    { name: "Pineta", design: "pineta", colors: ["#5b9be0", "#2a68b4", "#14234f", "#14234f"], marks: WORN(34, true) },
    { name: "Onda", design: "onda", colors: ["#b3132b", "#ef8c8c", "#ffffff", "#b3132b"], marks: WORN(34, true) },
    { name: "Pennello", design: "pennello", colors: ["#131c63", "#2a5fe0", "#c52a52", "#131c63"], marks: WORN(34, true) },
  ] },
  { id: "mizora", name: "Mizora", shirts: [
    { name: "Obi", design: "obi", colors: ["#06274b", "#ffffff", "#ffffff", "#06274b"], marks: WORN(44) },
    { name: "Hayate", design: "hayate", colors: ["#1f69ba", "#1b2878", "#ffffff", "#1b2878"], marks: WORN(44) },
    { name: "Kasumi", design: "kasumi", colors: ["#f7f7f8", "#cf2c4c", "#cdd1d7", "#f7f7f8"], marks: WORN(44) },
    { name: "Kawa", design: "kawa", colors: ["#f6f7f8", "#a4adaf", "#15161c", "#f6f7f8"], marks: WORN(44) },
    { name: "Kata", design: "kata", colors: ["#b91d32", "#ffffff", "#ffffff", "#b91d32"], marks: WORN(44) },
    { name: "Homura", design: "homura", colors: ["#d8201c", "#ff8a3a", "#e9d27a", "#d8201c"], marks: WORN(44) },
    { name: "Kumo", design: "kumo", colors: ["#ee5a1f", "#16306e", "#ffffff", "#16306e"], marks: WORN(44) },
  ] },
  { id: "adimar", name: "Adimar", shirts: [
    { name: "Bogen", design: "bogen", colors: ["#dccaa6", "#40639c", "#7d1c2c", "#dccaa6"], marks: WORN(30) },
    { name: "Streifen", design: "streifen", colors: ["#f7f8fa", "#3d9a5f", "#3d9a5f", "#f7f8fa"], also: [["#56585d", "#15161a", "#15161a", "#56585d"]], marks: WORN(30) },
    { name: "Ringel", design: "ringel", colors: ["#f7f8fb", "#2a58b8", "#2a58b8", "#f7f8fb"], marks: WORN(30, false, 366) },
    { name: "Nadel", design: "nadel", colors: ["#ff6a10", "#ffb04c", "#ffffff", "#ff6a10"], marks: WORN(30) },
    { name: "Sichel", design: "sichel", colors: ["#212228", "#ffffff", "#ffffff", "#212228"], marks: WORN(30) },
    { name: "Keil", design: "keil", colors: ["#1d1e22", "#ffffff", "#ffffff", "#1d1e22"], marks: WORN(30) },
    { name: "Blitz", design: "blitz", colors: ["#6a5cd0", "#f4f1fb", "#ff8578", "#6a5cd0"], marks: WORN(30) },
    { name: "Binde", design: "binde", colors: ["#f2e32b", "#1d4fb2", "#1d4fb2", "#f2e32b"], marks: WORN(30) },
    { name: "Alltag", design: "alltag", colors: ["#2b2a2c", "#ffffff", "#ffffff", "#2b2a2c"], marks: [["torso", 172, 372, 30], ...WORN(30).slice(1)] },
    { name: "Kante", design: "kante", colors: ["#f6f6f9", "#57595f", "#57595f", "#f6f6f9"], marks: WORN(30) },
    { name: "Glatt", design: "glatt", colors: ["#1f2e5e", "#ffffff", "#ffffff", "#1f2e5e"], marks: WORN(30) },
    { name: "Drache", design: "drache", colors: ["#d3122f", "#f6a93b", "#ffffff", "#d3122f"], marks: WORN(30) },
    { name: "Raster", design: "raster", colors: ["#123a63", "#f2b632", "#ffffff", "#123a63"], marks: WORN(30) },
    { name: "Linie", design: "linie", colors: ["#e8eaee", "#17181f", "#17181f", "#e8eaee"], marks: WORN(30) },
  ] },
  { id: "asiko", name: "Asiko", shirts: [
    { name: "Kaze", design: "kaze", colors: ["#e3131f", "#a90a16", "#ffffff", "#e3131f"], marks: WORN(36) },
    { name: "Sumi", design: "sumi", colors: ["#e0202c", "#7d0a1c", "#14121a", "#a80f20"], marks: WORN(36) },
  ] },
  { id: "nikova", name: "Nikova", shirts: [
    { name: "Dusk", design: "dusk", colors: ["#15141a", "#5b2cc4", "#d8ab55", "#15141a"], marks: WORN(40) },
    { name: "Halves", design: "halves", colors: ["#c81f2f", "#1c4fb4", "#f3d9a4", "#15203f"], marks: WORN(40) },
    { name: "Shard", design: "shard", colors: ["#f6f4fb", "#5b2aa8", "#c9a45c", "#f6f4fb"], marks: WORN(40) },
  ] },
  { id: "ninero", name: "Ninero", shirts: [
    { name: "Marmo", design: "marmo", colors: ["#f5cf1e", "#14203f", "#ffffff", "#f5cf1e"], marks: WORN(27) },
    { name: "Lava", design: "lava", colors: ["#121a38", "#2a4fe0", "#f5cf1e", "#121a38"], marks: WORN(27) },
    { name: "Foglia", design: "foglia", colors: ["#1d4641", "#5fae8a", "#9fe03c", "#1d4641"], marks: WORN(27) },
  ] },
  { id: "pumara", name: "Pumara", shirts: [
    { name: "Panal", design: "panal", colors: ["#0f74d4", "#0a4fa3", "#ffffff", "#0f74d4"], marks: WORN(40, true) },
    { name: "Escama", design: "escama", colors: ["#17171a", "#585963", "#ffffff", "#17171a"], marks: WORN(40, true) },
    { name: "Rafaga", design: "rafaga", colors: ["#171c3d", "#1e449f", "#ffffff", "#171c3d"], marks: WORN(40) },
    { name: "Costado", design: "costado", colors: ["#f6f3ea", "#2b2c31", "#d42a2f", "#f6f3ea"], marks: WORN(40, true) },
    { name: "Marea", design: "marea", colors: ["#8e1530", "#b23a52", "#1d7f78", "#8e1530"], marks: WORN(40, true) },
    { name: "Espuma", design: "espuma", colors: ["#f5f8f7", "#35b5a3", "#123d3a", "#f5f8f7"], marks: WORN(40, true) },
  ] },
  { id: "hummela", name: "Hummela", shirts: [
    { name: "Regn", design: "regn", colors: ["#131316", "#46414a", "#8e8a8d", "#131316"], also: [["#1a2049", "#2948bd", "#25c6d9", "#1a2049"], ["#f4f4f8", "#c9cad2", "#8d909b", "#f4f4f8"]], marks: WORN(35) },
    { name: "Vinkel", design: "vinkel", colors: ["#121317", "#ffffff", "#ffffff", "#121317"], marks: WORN(35) },
  ] },
  { id: "livero", name: "Li-Vero", shirts: [
    { name: "Hai", design: "hai", colors: ["#17349c", "#55d3c2", "#e6c46a", "#16286e"], marks: WORN(40) },
    { name: "Ci", design: "ci", colors: ["#8fdcc8", "#5fbfa9", "#1c5a50", "#8fdcc8"], marks: WORN(40) },
    { name: "Meigui", design: "meigui", colors: ["#d6202f", "#8f0d1c", "#f2c14e", "#d6202f"], marks: WORN(40) },
  ] },
  { id: "bolley", name: "Bolley", shirts: [
    { name: "Slash", design: "slash", colors: ["#b01226", "#5c0713", "#ffffff", "#14141c"], marks: [["torso", 69, 367, 24]] },
    { name: "Peak", design: "peak", colors: ["#0f7a52", "#0a3b2c", "#f4d35e", "#0f7a52"], marks: [["torso", 69, 367, 24]] },
    { name: "Fade", design: "halftone", colors: ["#f2f4f8", "#1677d2", "#0c0c35", "#f2f4f8"], marks: [["torso", 69, 367, 24]] },
    { name: "Net", design: "net", colors: ["#20232e", "#d9480f", "#f6f7fa", "#20232e"], marks: [["torso", 69, 367, 24]] },
    { name: "Classic", design: "classic", colors: ["#0d8296", "#0b2b3c", "#ffffff", "#0b2b3c"], marks: [["torso", 69, 367, 24]] },
    { name: "Claws", design: "garra", colors: ["#16171d", "#e8590c", "#ffd8a8", "#16171d"], marks: [["torso", 69, 367, 24]] },
    { name: "Bars", design: "nove", colors: ["#151d3b", "#3bb4e8", "#ffffff", "#151d3b"], marks: [["torso", 69, 367, 24]] },
    { name: "Pixels", design: "griglia", colors: ["#13203f", "#1fc4b0", "#ffffff", "#13203f"], marks: [["torso", 69, 367, 24]] },
    { name: "Clouds", design: "yun", colors: ["#c5162e", "#f0b64a", "#f0b64a", "#c5162e"], marks: [["torso", 69, 367, 24]] },
    { name: "Sea", design: "lang", colors: ["#f4f6f9", "#0f5fa8", "#bfe3fb", "#f4f6f9"], marks: [["torso", 69, 367, 24]] },
    { name: "Fire", design: "huo", colors: ["#17181f", "#d6331f", "#ffb627", "#17181f"], marks: [["torso", 69, 367, 24]] },
  ] },
];
const shirtOf = design => { for (const brand of BRANDS) for (const shirt of brand.shirts) if (shirt.design === design) return { brand, shirt }; return { brand: BRANDS[0], shirt: BRANDS[0].shirts[0] }; };
// the makers' logos (Bolley's comes from the site's own logo, build.py)
Kit.setMark("errela", "M50 0L67 17L34 50L67 83L50 100L0 50ZM94 6L138 50L94 94L50 50ZM94 34L78 50L94 66L110 50Z", [0, 0, 138, 100]);
Kit.setMark("mizora", "M0 78Q46 74 70 50Q100 20 172 0Q132 26 118 50Q108 68 124 88Q92 80 84 62Q62 88 0 78ZM22 34Q48 40 66 32Q58 48 40 50Q28 46 22 34Z", [0, 0, 172, 90]);
Kit.setMark("adimar", "M62 0Q80 30 62 74Q44 30 62 0ZM12 18Q48 32 55 78Q14 66 12 18ZM112 18Q110 66 69 78Q76 32 112 18ZM22 84Q44 92 62 92Q80 92 102 84L92 104Q62 112 32 104Z", [0, 0, 124, 108]);
Kit.setMark("asiko", "M93.0 28.8L91.0 27.5L88.9 26.3L86.7 25.4L84.3 24.7L81.9 24.1L79.4 23.8L76.9 23.7L74.3 23.8L71.7 24.1L69.1 24.6L66.5 25.3L63.9 26.1L61.4 27.1L59.0 28.3L56.6 29.6L54.3 31.1L52.1 32.7L50.0 34.4L48.0 36.2L46.2 38.1L44.5 40.1L43.0 42.2L41.6 44.3L40.3 46.4L39.3 48.6L38.4 50.7L37.7 52.9L37.1 55.1L36.7 57.2L36.5 59.3L36.4 61.3L36.6 63.3L36.8 65.2L37.3 67.0L37.9 68.7L38.6 70.3L39.5 71.8L40.5 73.2L41.7 74.5L42.9 75.7L44.3 76.7L45.8 77.6L47.3 78.4L49.0 79.0L50.7 79.5L52.5 79.8L54.3 80.0L56.2 80.0L58.1 79.9L60.1 79.7L62.0 79.3L63.9 78.8L65.9 78.2L67.8 77.4L69.7 76.5L71.5 75.5L73.3 74.4L75.0 73.2L76.7 71.9L78.3 70.5L94.8 87.1L91.4 90.1L87.8 92.9L84.0 95.5L80.2 97.8L76.2 99.9L72.1 101.6L68.0 103.1L63.9 104.3L59.8 105.2L55.8 105.8L51.8 106.0L47.9 105.9L44.1 105.5L40.4 104.9L36.9 103.9L33.6 102.6L30.5 101.0L27.7 99.1L25.0 97.0L22.7 94.6L20.6 92.0L18.8 89.2L17.3 86.2L16.1 83.1L15.2 79.7L14.6 76.3L14.3 72.8L14.3 69.1L14.7 65.5L15.4 61.8L16.3 58.1L17.6 54.4L19.1 50.7L20.9 47.1L23.0 43.7L25.3 40.3L27.8 37.0L30.5 33.9L33.4 31.0L36.4 28.3L39.6 25.8L42.9 23.5L46.3 21.4L49.8 19.5L53.3 18.0L56.9 16.6L60.4 15.6L63.9 14.8L67.4 14.2L70.8 14.0L74.2 14.0L77.4 14.2L80.5 14.8L83.4 15.5L86.2 16.6L88.8 17.8L91.2 19.3L93.4 20.9L95.4 22.8L97.2 24.9ZM107.1 10.0L134.1 10.0L115.8 74.0L115.3 75.9L115.2 77.6L115.3 79.1L115.7 80.4L116.4 81.5L117.3 82.4L118.6 83.1L120.1 83.6L121.9 83.9L123.9 84.0L117.6 106.0L110.4 106.1L104.1 105.5L98.7 104.3L94.3 102.5L90.8 100.0L88.3 96.9L86.7 93.1L86.1 88.7L86.4 83.7L87.6 78.0Z", [14.3, 10, 119.8, 96.1]);
Kit.setMark("nikova", "M0 0Q6 58 46 60Q52 60 58 58L48 86Q2 84 0 0ZM70 53Q116 36 158 6Q112 70 60 84Z", [0, 0, 158, 86]);
Kit.setMark("ninero", "M0 0L52 20V48L0 28ZM80 6A19 19 0 1 1 80 44A19 19 0 1 1 80 6ZM16 56L104 88V116L16 84Z", [0, 0, 104, 116]);
Kit.setMark("pumara", "M22 62Q2 58 2 36Q3 16 20 8Q12 20 13 34Q15 48 34 46Q70 48 98 30Q106 25 111 18L112 6L121 13Q133 11 142 18L150 27Q148 34 140 35L131 36Q126 45 119 51L143 52L156 62L149 68L139 62L110 64L98 60Q84 68 66 68Q60 78 44 82L34 90L38 102H27L22 89L32 74Q18 80 12 88L14 98H4L1 84Q8 70 22 62Z", [0, 0, 156, 102]);
Kit.setMark("hummela", "M56.0 54.0C37.8 60.5 18.7 57.0 6.8 44.5C-4.9 30.4 8.0 9.6 25.8 13.9C42.4 19.2 53.8 34.8 56.0 54.0ZM36.5 41.8C35.3 34.3 30.3 28.0 23.5 25.6C16.1 23.6 11.2 31.5 16.2 37.2C21.4 42.3 29.2 44.0 36.5 41.8ZM64.0 54.0C66.2 34.8 77.6 19.2 94.2 13.9C112.0 9.6 124.9 30.4 113.2 44.5C101.3 57.0 82.2 60.5 64.0 54.0ZM83.5 41.8C90.8 44.0 98.6 42.3 103.8 37.2C108.8 31.5 103.9 23.6 96.5 25.6C89.7 28.0 84.7 34.3 83.5 41.8ZM60 24.5A9.5 9.5 0 1 1 60 43.5A9.5 9.5 0 1 1 60 24.5ZM60.0 46.0L64.3 46.6L66.6 47.5L68.2 48.4L69.5 49.2L70.6 50.1L71.6 51.0L72.5 51.8L73.2 52.7L74.0 53.6L74.6 54.4L75.2 55.3L75.8 56.2L76.3 57.0L60.0 66.0L43.7 57.0L44.2 56.2L44.8 55.3L45.4 54.4L46.0 53.6L46.8 52.7L47.5 51.8L48.4 51.0L49.4 50.1L50.5 49.2L51.8 48.4L53.4 47.5L55.7 46.6ZM60.0 71.5L78.3 61.4L78.7 62.3L79.0 63.3L79.3 64.2L79.6 65.1L79.8 66.0L80.0 67.0L80.2 67.9L80.4 68.8L80.5 69.7L80.7 70.7L80.8 71.6L80.9 72.5L60.0 84.0L39.1 72.5L39.2 71.6L39.3 70.7L39.5 69.7L39.6 68.8L39.8 67.9L40.0 67.0L40.2 66.0L40.4 65.1L40.7 64.2L41.0 63.3L41.3 62.3L41.7 61.4ZM60.0 89.5L81.0 78.0L80.9 79.1L80.8 80.3L80.7 81.4L80.6 82.6L80.4 83.7L80.2 84.8L80.0 86.0L79.8 87.1L79.6 88.3L79.3 89.4L79.0 90.6L78.7 91.7L60.0 102.0L41.3 91.7L41.0 90.6L40.7 89.4L40.4 88.3L40.2 87.1L40.0 86.0L39.8 84.8L39.6 83.7L39.4 82.6L39.3 81.4L39.2 80.3L39.1 79.1L39.0 78.0ZM60.0 107.5L76.5 98.4L75.6 100.6L74.7 102.7L73.7 104.8L72.6 107.0L71.4 109.1L70.1 111.2L68.8 113.3L67.3 115.5L65.8 117.6L64.1 119.7L62.2 121.9L60.0 124.0L60.0 124.0L57.8 121.9L55.9 119.7L54.2 117.6L52.7 115.5L51.2 113.3L49.9 111.2L48.6 109.1L47.4 107.0L46.3 104.8L45.3 102.7L44.4 100.6L43.5 98.4Z", [2.3, 13.3, 115.4, 110.7]);
Kit.setMark("livero", "M44 0H78L52 64H84Q124 62 156 26Q142 92 80 92H0L14 64H20ZM92 10Q122 14 148 0Q134 40 82 44Z", [0, 0, 156, 92]);
Kit.setMark("macora", "M0 14L40 47Q46 52 46 60V130ZM100 14L60 47Q54 52 54 60V130ZM50 0L67 19L50 40L33 19Z", [0, 0, 100, 130]);
