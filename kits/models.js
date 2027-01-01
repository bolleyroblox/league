// The premade jerseys: brands, and in each the shirts it has (2026-12-28, the user: "user gets another selection of brands and inside these
// brands you have another selection of clothing based on real models which you can customize after").
// A new shirt: draw its pattern (draw.js, macora.js), then one line here. marks: where the maker's own logo sits on it. It belongs to the shirt:
// nobody can move it, take it off or cover it.
// Macora is a made-up brand (2026-12-31, the user: "we should focus on not having that many real brands, but knockoffs"); the mark is our own drawing.
//   colors = shirt, second colour, collar and details, shorts
const MACORA = [["torso", 68, 372, 27], ["ra", 58, 272, 25], ["la", 279, 272, 25], ["ll", 196.5, 341.5, 23]]; // chest, both sleeves, and the left leg of the shorts across from the number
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
  { id: "bolley", name: "Bolley", shirts: [
    { name: "Slash", design: "slash", colors: ["#b01226", "#5c0713", "#ffffff", "#14141c"], marks: [["torso", 69, 367, 24]] },
    { name: "Peak", design: "peak", colors: ["#0f7a52", "#0a3b2c", "#f4d35e", "#0f7a52"], marks: [["torso", 69, 367, 24]] },
    { name: "Fade", design: "halftone", colors: ["#f2f4f8", "#1677d2", "#0c0c35", "#f2f4f8"], marks: [["torso", 69, 367, 24]] },
    { name: "Net", design: "net", colors: ["#20232e", "#d9480f", "#f6f7fa", "#20232e"], marks: [["torso", 69, 367, 24]] },
    { name: "Classic", design: "classic", colors: ["#0d8296", "#0b2b3c", "#ffffff", "#0b2b3c"], marks: [["torso", 69, 367, 24]] },
  ] },
];
const shirtOf = design => { for (const brand of BRANDS) for (const shirt of brand.shirts) if (shirt.design === design) return { brand, shirt }; return { brand: BRANDS[0], shirt: BRANDS[0].shirts[0] }; };
// the makers' logos (Bolley's comes from the site's own logo, build.py)
Kit.setMark("macora", "M0 14L40 47Q46 52 46 60V130ZM100 14L60 47Q54 52 54 60V130ZM50 0L67 19L50 40L33 19Z", [0, 0, 100, 130]);
