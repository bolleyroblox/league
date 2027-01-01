// The jersey maker's page (2026-12-28, the user: "Manager goes to the site -> jersey maker -> choose between premade or a custom one -> kit
// chosen (premade) -> send to staff -> review and approve / if manager chooses custom shirt they will have to fill out a form, when the staff
// views it they will communicate with the manager via discord"). The steps are in the address: #premade, #premade/macora, #make, #custom,
// #request/<code>; #desk is the staff's side.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v); e.append(...kids.filter(k => k !== null && k !== undefined)); return e; };
const DARK = "#0c0c35", BRIGHT = "#f7f9fd", CLOTHES = ["main", "second", "trim", "shorts"], ALL = ["torso", "ra", "la", "rl", "ll", "ral", "lal"]; // (the pictures the game gets)
const onView = () => ["torso", "rl", "ll", ...(stage?.worn.arms === "l" ? ["ral", "lal"] : ["ra", "la", ...(stage?.worn.arms === "u" ? ["rau", "lau"] : [])])]; // (the ones the player has on now; rau, lau: with the undershirt, which the game draws itself)
const SETS = [["#16275a", "#4d79d6", "#ffffff", "#0d1533"], ["#b01226", "#5c0713", "#ffffff", "#14141c"], ["#0f7a52", "#0a3b2c", "#f4d35e", "#0a3b2c"], ["#15161c", "#d9a514", "#d9a514", "#15161c"], ["#5b21a6", "#2a0d55", "#ffffff", "#2a0d55"], ["#d9480f", "#7a2204", "#ffffff", "#1a1b22"], ["#0d8296", "#0b2b3c", "#ffffff", "#0b2b3c"], ["#f2f4f8", "#1677d2", "#0c0c35", "#f2f4f8"], ["#f2f4f8", "#c2182f", "#c2182f", "#f2f4f8"]];
const NAMES = { main: "Shirt", second: "Second colour", trim: "Collar and details", shorts: "Shorts", ink: "Names and numbers" };
const SPOTS = { "Chest, left": { part: "torso", x: 172, y: 367, w: 50, h: 50 }, "Under the number": { part: "torso", x: 120, y: 590, w: 156, h: 90 }, "Back": { part: "torso", x: 471, y: 585, w: 176, h: 100 }, "Right sleeve": { part: "ra", x: 58, y: 338, w: 70, h: 80 }, "Left sleeve": { part: "la", x: 279, y: 338, w: 70, h: 80 }, "Shorts, left side": { part: "ll", x: 279, y: 316, w: 62, h: 70 }, "Shorts, right side": { part: "rl", x: 58, y: 316, w: 62, h: 70 } };
const WHERE = { torso: x => (x < 237 ? "front" : x < 354 ? "left" : x < 587 ? "back" : "right"), ra: () => "right", la: () => "left", rl: x => (x > 110 && x < 226 ? "front" : "right"), ll: x => (x > 110 && x < 226 ? "front" : "left") };
const MOST_ITEMS = 40, MOST_PICS = 20, MOST_IDEAS = 10, PIC_BYTES = 420e3, SHOT_BYTES = 400e3, ALL_BYTES = 5.6e6; // (ALL_BYTES: every picture of a request together, as text)

const palette = list => Object.fromEntries(CLOTHES.map((k, i) => [k, list[i]])), marksOf = ({ brand, shirt }) => shirt.marks.map(([part, x, y, w]) => ({ mark: brand.id, part, x, y, w, turn: 0 }));
const fresh = () => ({ design: "contour", colors: palette(shirtOf("contour").shirt.colors), ink: null, own: false, libero: { on: true, colors: null, ink: null }, items: [] });
let kit = fresh(), pics = [], libero = false, chosen = -1, who = { n: "10", name: "PLAYER" }, team = "", teams = [], people = [], undo = [], stage = null, opened = null, step = "home", finished = null; // opened: a request that was sent (its answer from the service); finished: a custom jersey's pictures the staff put in

// ---- the colours that count: names readable on the shirt and on the shorts, and a libero in other colours than the team
const inkOn = c => [BRIGHT, DARK].map(i => [Math.min(Kit.contrast(i, c.main), Kit.contrast(i, c.shorts)), i]).sort((a, b) => b[0] - a[0])[0][1];
const otherSide = c => (Kit.light(c.main) < .35 ? { main: "#f2f4f8", second: Kit.mix(c.main, "#ffffff", .25), trim: c.main, shorts: "#f2f4f8" } : { main: Kit.light(c.trim) < .2 ? c.trim : "#14182c", second: c.second, trim: "#ffffff", shorts: Kit.light(c.trim) < .2 ? c.trim : "#14182c" });
const seen = c => { const other = [c.second, kit.colors.main, Kit.mix(c.main, Kit.light(c.main) < .3 ? "#ffffff" : "#000010", .4)]; return { ...c, second: other.find(q => Kit.contrast(q, c.main) > 1.35) || other[2] }; };
const cloths = side => (side ? kit.libero.colors || seen(otherSide(kit.colors)) : kit.colors);
const colours = side => { const c = cloths(side); return { ...c, ink: (side ? kit.libero.ink : kit.ink) || inkOn(c) }; };
const lookOf = side => ({ design: kit.design, colors: colours(side), items: [...kit.items, ...marksOf(shirtOf(kit.design))], pics }); // (the maker's logo last: nothing covers it)
const plain = ([main = "#16275a", second = "#ffffff", trim = second]) => { const c = { main, second, trim: second, shorts: main }; return { design: "plain", colors: { ...c, ink: Kit.contrast(trim, main) > 2.5 ? trim : inkOn(c) }, items: [], pics: [] }; };
const shown = () => (desk.on || opened ? (opened?.kind === "custom" ? plain(opened.recipe.colors) : lookOf(libero)) : step === "custom" ? plain($$("#cColours input").map(i => i.value)) : lookOf(libero)); // what the player wears

// ---- drawing: what changed, once per frame
let due = new Set(), waiting = false;
function redraw(parts = onView()) { for (const p of parts) due.add(p); if (!waiting) { waiting = true; requestAnimationFrame(flush); } }
function flush() {
  waiting = false; if (!stage) return; const look = shown();
  for (const part of due) { const from = part[2] === "u" ? part.slice(0, 2) : part, plainOne = finished ? finished.show(from, libero) : Kit.paint(from, look), c = from === part ? plainOne : Kit.under(plainOne), x = c.getContext("2d"); Kit.words(x, part, who, finished ? finished.ink(libero) : look.colors.ink); if (chosen >= 0 && look.pics === pics && part.slice(0, 2) === kit.items[chosen].part.slice(0, 2)) frame(x, kit.items[chosen]); if (guides && part.slice(0, 2) === guides.part.slice(0, 2)) rules(x); stage.set(part, c); }
  due.clear();
}
let guides = null; // { part, list }: what the logo in the hand has snapped to
function rules(x) { const S = Kit.shape(guides.part); for (const g of guides.list) for (const r of g.axis === "x" ? [-S.per, 0, S.per] : [0]) { x.beginPath(); if (g.axis === "x") { x.moveTo(g.at + r, g.from); x.lineTo(g.at + r, g.until); } else { x.moveTo(g.from, g.at); x.lineTo(g.until, g.at); } x.lineWidth = 3.4; x.strokeStyle = "rgba(255,255,255,.75)"; x.stroke(); x.lineWidth = 1.7; x.strokeStyle = "#ff2e93"; x.stroke(); } }
const partsOf = item => onView().filter(p => p.slice(0, 2) === item.part.slice(0, 2));
const KNOB = 6.5, tall = i => i.w * Kit.ratio(i, pics);
function frame(x, i) { // round the chosen one: a dashed box, a square to make it bigger, a dot to turn it
  const S = Kit.shape(i.part), w = i.w / 2 + 5, h = tall(i) / 2 + 5;
  for (const r of [-S.per, 0, S.per]) { x.save(); x.translate(i.x + r, i.y); x.rotate(i.turn * Math.PI / 180); x.lineWidth = 4; x.strokeStyle = "rgba(6,8,30,.7)"; x.strokeRect(-w, -h, w * 2, h * 2); x.lineWidth = 2; x.strokeStyle = "#22c7f0"; x.strokeRect(-w, -h, w * 2, h * 2); x.beginPath(); x.moveTo(0, -h); x.lineTo(0, -h - 15); x.stroke(); x.fillStyle = "#22c7f0"; x.strokeStyle = "#06081e"; x.lineWidth = 1.5; x.beginPath(); x.arc(0, -h - 15, KNOB, 0, 7); x.fill(); x.stroke(); x.fillRect(w - KNOB, h - KNOB, KNOB * 2, KNOB * 2); x.strokeRect(w - KNOB, h - KNOB, KNOB * 2, KNOB * 2); x.restore(); }
}

// ---- keeping it: undo, and a copy in this browser
const copy = () => JSON.stringify(kit); let before = copy(), keepTimer = 0;
function changed(redo = onView()) { const now = copy(); if (now !== before) { undo.push(before); if (undo.length > 60) undo.shift(); before = now; } $("#undo").disabled = !undo.length; redraw(redo); lists(); clearTimeout(keepTimer); keepTimer = setTimeout(keep, 500); }
const box = (mode, act) => new Promise((ok, no) => { const o = indexedDB.open("bolley-jerseys", 1); o.onupgradeneeded = () => o.result.createObjectStore("kept"); o.onerror = () => no(o.error); o.onsuccess = () => { const db = o.result, t = db.transaction("kept", mode), r = act(t.objectStore("kept")); t.oncomplete = () => { ok(r.result); db.close(); }; t.onerror = t.onabort = () => { no(t.error); db.close(); }; }; });
async function keep() { if (opened || desk.on || step !== "make") return; try { await box("readwrite", s => s.put({ kit: JSON.parse(copy()), team, pics: pics.map(p => [p.data, p.name]) }, "draft")); localStorage.removeItem("bolley-kit"); } catch {} } // (full or not allowed: then it isn't kept)
const kept = async () => { try { const d = await box("readonly", s => s.get("draft")); if (d) return d; } catch {} try { return JSON.parse(localStorage.getItem("bolley-kit") || "null"); } catch { return null; } }; // (the second is where it was at first)
function goBack() { if (!undo.length) return; kit = JSON.parse(before = undo.pop()); chosen = Math.min(chosen, kit.items.length - 1); $("#undo").disabled = !undo.length; redraw(); lists(); }

// ---- pictures people add
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("That file isn't a picture this browser can open.")); i.src = src; });
const onto = (image, w, h) => { const c = Kit.canvas(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(image, 0, 0, w, h); return c; };
function solid(c) { // is it a logo on a plain sheet? the colour of its corners, if they're all the same and nothing is see-through
  const x = c.getContext("2d"), { width: w, height: h } = c, at = [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]].map(([a, b]) => [...x.getImageData(clampTo(a, w), clampTo(b, h), 1, 1).data]);
  return at.every(p => p[3] > 250 && p.slice(0, 3).every((v, i) => Math.abs(v - at[0][i]) < 14)) ? at[0] : null;
}
const clampTo = (v, n) => Math.min(n - 1, Math.max(0, v));
function cut(c, back) { // takes the plain sheet away from the outside in, so white inside the logo stays
  const { width: w, height: h } = c, out = onto(c, w, h), x = out.getContext("2d"), d = x.getImageData(0, 0, w, h), p = d.data, far = i => Math.hypot(p[i] - back[0], p[i + 1] - back[1], p[i + 2] - back[2]), seen = new Uint8Array(w * h), list = [];
  const look = (a, b) => { if (a < 0 || b < 0 || a >= w || b >= h) return; const k = b * w + a; if (seen[k]) return; seen[k] = 1; const f = far(k * 4); if (f < 34) { p[k * 4 + 3] = 0; list.push(k); } else if (f < 120) p[k * 4 + 3] = Math.round(p[k * 4 + 3] * (f - 34) / 86); };
  for (let a = 0; a < w; a++) { look(a, 0); look(a, h - 1); } for (let b = 0; b < h; b++) { look(0, b); look(w - 1, b); }
  while (list.length) { const k = list.pop(), a = k % w, b = (k / w) | 0; look(a + 1, b); look(a - 1, b); look(a, b + 1); look(a, b - 1); }
  x.putImageData(d, 0, 0); return out;
}
function trimmed(c) { // without empty borders
  const { width: w, height: h } = c, p = c.getContext("2d").getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 12) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const o = Kit.canvas(x1 - x0 + 1, y1 - y0 + 1); o.getContext("2d").drawImage(c, -x0, -y0); return o;
}
async function toPic(src, whole = false) { // -> { image, data (what's sent), raw, whole, plain }
  const i = await load(src); if (!i.naturalWidth) throw new Error("That picture has no size. Save it as a PNG and try again.");
  let size = Math.min(1, 640 / Math.max(i.naturalWidth, i.naturalHeight));
  for (let n = 0; n < 6; n++, size *= .8) {
    const c = onto(i, Math.max(1, Math.round(i.naturalWidth * size)), Math.max(1, Math.round(i.naturalHeight * size))), plain = solid(c), out = trimmed(plain && !whole ? cut(c, plain) : c); if (!out) throw new Error("That picture is empty.");
    const data = out.toDataURL("image/png"); if (data.length * .75 < PIC_BYTES) return { image: out, data, raw: plain ? src : null, whole, plain: !!plain };
  }
  throw new Error("That picture is too big. Try a simpler logo.");
}
const readFile = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error("The file can't be read.")); r.readAsDataURL(f); });
const freeSpot = () => Object.entries(SPOTS).find(([, s]) => !kit.items.some(i => i.part === s.part && Math.abs(i.x - s.x) < 45 && Math.abs(i.y - s.y) < 45))?.[0] || "Under the number";
const fit = (item, s) => { const r = Kit.ratio(item, pics); return { ...item, part: s.part, x: s.x, y: s.y, w: Math.round(Math.min(s.w, s.h / r) * 10) / 10 }; };
function put(item, spot = freeSpot()) {
  if (kit.items.length >= MOST_ITEMS) return say(`A jersey can have ${MOST_ITEMS} logos.`, true);
  kit.items.push({ turn: 0, ...fit(item, SPOTS[spot]) }); pickItem(kit.items.length - 1, true); changed();
}
function placeFor(p) { // the number of this picture among the ones we have; a new one takes a free place
  let n = pics.findIndex(q => q?.data === p.data); if (n >= 0) return n; n = pics.findIndex((q, k) => !kit.items.some(i => i.pic === k) && !undo.some(u => u.includes(`"pic":${k},`)));
  if (n < 0) { if (pics.length >= MOST_PICS) throw new Error(`A jersey can have ${MOST_PICS} different pictures.`); n = pics.length; } pics[n] = p; return n;
}
// ---- copy and paste (the user: "let users copy paste sponsors/logos/texts that has already been put onto the jersey")
let copied = null, pointer = null; // { item, pic }: what was copied; pointer: where the mouse is while it's over the player
const nameOf = i => (i.text !== undefined ? `“${i.text}”` : pics[i.pic]?.name || "The logo");
function copyItem() { const i = kit.items[chosen]; if (!i || busy()) return null; copied = { item: { ...i }, pic: pics[i.pic] }; return `Bolley jersey: ${nameOf(i)}`; }
function besides(i) { // where a copy goes on its own: the same spot on the other sleeve or leg, else under it, over it, next to it
  const free = (part, x, y) => !kit.items.some(q => q.part === part && Math.abs(q.x - x) < 9 && Math.abs(q.y - y) < 9), twin = Snap.TWIN[i.part]; if (twin) { const x = 337 - i.x; if (free(twin, x, i.y)) return { part: twin, x, y: i.y, turn: -(i.turn || 0) }; }
  const b = boxOf(i), low = Kit.ends(i.part) - (i.part === "torso" ? 40 : 24), high = Kit.shape(i.part).top + 8; for (const [x, y] of [[i.x, i.y + b.hy * 2 + Snap.GAP], [i.x, i.y - b.hy * 2 - Snap.GAP], [i.x + b.hx * 2 + Snap.GAP, i.y], [i.x - b.hx * 2 - Snap.GAP, i.y]]) if (y - b.hy > high && y + b.hy < low && free(i.part, x, y)) return { x, y };
  return { x: i.x + 12, y: Math.min(low, i.y + 12) };
}
function pasteItem(at) { // at: { part, x, y }, where the mouse points
  if (!copied || busy()) return; if (kit.items.length >= MOST_ITEMS) return say(`A jersey can have ${MOST_ITEMS} logos.`, true);
  try { const i = { ...copied.item }; if (i.pic !== undefined) i.pic = placeFor(copied.pic); Object.assign(i, at || besides(i)); const S = Kit.shape(i.part); i.x = Math.round((S.x0 + ((i.x - S.x0) % S.per + S.per) % S.per) * 10) / 10; i.y = Math.round(i.y * 10) / 10; kit.items.push(i); if (!at) copied.item = { ...i }; pickItem(kit.items.length - 1, !at && i.part !== kit.items[chosen]?.part); changed(); } catch (e) { say(e.message, true); }
}
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") && !/^(range|color|checkbox)$/.test(e.target.type);
function wireCopies(canvas) {
  canvas.addEventListener("pointermove", e => { pointer = [e.clientX, e.clientY]; }); canvas.addEventListener("pointerleave", () => { pointer = null; });
  for (const kind of ["copy", "cut"]) document.addEventListener(kind, e => { if (typing(e) || String(getSelection())) return; const text = copyItem(); if (!text) return; e.preventDefault(); e.clipboardData?.setData("text/plain", text); if (kind === "cut") removeItem(chosen); say(kind === "cut" ? "Cut. Ctrl+V puts it where your mouse is." : "Copied. Ctrl+V puts it where your mouse is."); });
  document.addEventListener("paste", e => { if (typing(e) || busy()) return; const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)), text = e.clipboardData?.getData("text/plain") || ""; if (files.length) { e.preventDefault(); addFiles(files); return; } if (!copied || (text && !text.startsWith("Bolley jersey: "))) return; e.preventDefault(); const p = pointer && stage.pick(...pointer); pasteItem(p || null); });
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && !typing(e) && kit.items[chosen] && !busy()) { e.preventDefault(); copyItem(); pasteItem(null); } });
}
async function addFiles(files) {
  for (const f of files) try {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error(`${f.name}: use a PNG, JPG or WebP picture.`); if (f.size > 12e6) throw new Error(`${f.name} is bigger than 12 MB.`);
    const p = await toPic(await readFile(f)); p.name = f.name.replace(/\.\w+$/, "").slice(0, 24);
    put({ pic: placeFor(p) });
  } catch (e) { say(e.message, true); }
}

// ---- the chosen logo
function pickItem(n, turnTo) { const old = chosen; chosen = n; if (old >= 0 && kit.items[old]) redraw(partsOf(kit.items[old])); if (n >= 0) { redraw(partsOf(kit.items[n])); if (turnTo) showItem(kit.items[n]); } lists(); }
const showItem = i => stage?.visit(i.part, i.x, i.y, i.w);
function removeItem(n) { const parts = partsOf(kit.items[n]); kit.items.splice(n, 1); chosen = -1; changed(parts); }
function change(values, parts) { const i = kit.items[chosen]; if (!i) return; const was = partsOf(i); Object.assign(i, values); changed(parts || [...new Set([...was, ...partsOf(i)])]); }

// ---- snapping: to the jersey (its middle and edges, the numbers, the maker's logo) and to the other logos, or not at all
const snapping = { jersey: true, logos: true }; try { Object.assign(snapping, JSON.parse(localStorage.getItem("bolley-snap") || "{}")); } catch {}
const boxOf = i => { const a = (i.turn || 0) * Math.PI / 180, w = i.w, h = tall(i), c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return { x: i.x, y: i.y, hx: (w * c + h * s) / 2, hy: (w * s + h * c) / 2 }; };
function snapItem(i, off) {
  guides = null; if (off || (!snapping.jersey && !snapping.logos)) return; const S = Kit.shape(i.part), part = i.part, others = [], twin = Snap.TWIN[part], halves = o => [o, Snap.mirror(part, o)];
  if (snapping.logos) for (const o of kit.items) if (o !== i) { if (o.part === part) others.push(...(part === "torso" ? halves(boxOf(o)) : [boxOf(o)])); else if (o.part === twin) others.push(Snap.mirror(part, boxOf(o))); }
  if (snapping.jersey) { for (const m of marksOf(shirtOf(kit.design))) if (m.part === part) others.push(...(part === "torso" ? halves(boxOf(m)) : [boxOf(m)])); others.push(...(Snap.PRINTS[part] || [])); }
  const s = Snap.to(boxOf(i), others, snapping.jersey ? Snap.LINES[part] : [], Math.min(12, Math.max(1.6, stage.grain * 8)), S.per); i.x = Math.round((S.x0 + ((s.x - S.x0) % S.per + S.per) % S.per) * 10) / 10; i.y = Math.round(s.y * 10) / 10; if (s.guides.length) guides = { part, list: s.guides };
}

// ---- hands on the player
function hands(canvas) {
  const down = new Map(); let grab = null, pinch = 0;
  const local = (i, p) => { const S = Kit.shape(i.part); let dx = p.x - i.x; dx -= Math.round(dx / S.per) * S.per; const dy = p.y - i.y, a = -i.turn * Math.PI / 180; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a), dx, dy]; };
  const over = p => { for (let n = kit.items.length - 1; n >= 0; n--) { const i = kit.items[n]; if (i.part !== p.part) continue; const [a, b] = local(i, p); if (Math.abs(a) < Math.max(i.w / 2, 9) + 3 && Math.abs(b) < Math.max(tall(i) / 2, 9) + 3) return n; } return -1; };
  const knob = p => { const i = kit.items[chosen]; if (!i || i.part !== p.part) return null; const [a, b] = local(i, p), w = i.w / 2 + 5, h = tall(i) / 2 + 5; return Math.hypot(a - w, b - h) < 15 ? "size" : Math.hypot(a, b + h + 15) < 14 ? "turn" : null; };
  canvas.addEventListener("mousedown", e => { if (e.button === 1) e.preventDefault(); }); // (the middle button is for the camera, not for the browser's own scrolling)
  canvas.addEventListener("pointerdown", e => {
    if (e.button > 1) return; canvas.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.clientX, e.clientY]); if (e.button === 1) { grab = { kind: "pan" }; canvas.classList.add("holding"); return; } if (down.size > 1) { grab = { kind: "pinch" }; pinch = 0; return; }
    const p = busy() ? null : stage.pick(e.clientX, e.clientY), k = p && knob(p), n = p && !k ? over(p) : -1;
    if (k) { const i = kit.items[chosen], [a, b] = local(i, p); grab = { kind: k, w: i.w, from: Math.hypot(a, b) }; } else if (n >= 0) { if (n !== chosen) pickItem(n); const [, , dx, dy] = local(kit.items[n], p); grab = { kind: "move", dx, dy }; } else grab = { kind: "spin", still: true };
    canvas.classList.toggle("holding", true); stage.hold(grab.kind !== "spin");
  });
  canvas.addEventListener("pointermove", e => {
    if (!down.has(e.pointerId)) { if (e.pointerType === "mouse" && !busy()) { const p = stage.pick(e.clientX, e.clientY), k = p && knob(p); canvas.style.cursor = k === "size" ? "nwse-resize" : k || (p && over(p) >= 0) ? "move" : "grab"; } return; }
    const [x, y] = down.get(e.pointerId); down.set(e.pointerId, [e.clientX, e.clientY]);
    if (grab?.kind === "pinch") { const q = [...down.values()]; if (q.length > 1) { const d = Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); if (pinch) stage.zoom(pinch / d, (q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2); pinch = d; stage.pan((e.clientX - x) / 2, (e.clientY - y) / 2); } return; }
    if (grab?.kind === "pan") { stage.pan(e.clientX - x, e.clientY - y); return; }
    if (grab?.kind === "spin") { if (Math.hypot(e.clientX - x, e.clientY - y) > 1) grab.still = false; if (e.shiftKey) stage.pan(e.clientX - x, e.clientY - y); else stage.spin((e.clientX - x) * .45, (e.clientY - y) * .3); return; }
    const p = stage.pick(e.clientX, e.clientY), i = kit.items[chosen]; if (!p || !i) return; const was = partsOf(i);
    if (grab.kind === "move") { if (p.part !== i.part && Kit.shape(p.part) !== Kit.shape(i.part)) i.w = Math.min(i.w, 150); i.part = p.part; const S = Kit.shape(i.part), x0 = p.x - grab.dx; i.x = Math.round((S.x0 + ((x0 - S.x0) % S.per + S.per) % S.per) * 10) / 10; i.y = Math.round(Math.min(Kit.ends(i.part) - 4, Math.max(S.cap[1] + 6, p.y - grab.dy)) * 10) / 10; snapItem(i, e.altKey); }
    else if (p.part === i.part) { const [a, b, dx, dy] = local(i, p); if (grab.kind === "size") i.w = Math.round(Math.min(i.part === "torso" ? 420 : 260, Math.max(8, grab.w * Math.hypot(a, b) / Math.max(4, grab.from))) * 10) / 10; else { let t = Math.atan2(dy, dx) * 180 / Math.PI + 90; const s = Math.round(t / 90) * 90; if (Math.abs(t - s) < 5 && (snapping.jersey || snapping.logos) && !e.altKey) t = s; i.turn = Math.round(((t + 540) % 360) - 180); } }
    redraw([...new Set([...was, ...partsOf(i)])]); sliders();
  });
  const up = e => { if (!down.delete(e.pointerId)) return; if (guides) { const p = guides.part; guides = null; redraw(onView().filter(q => q.slice(0, 2) === p.slice(0, 2))); } if (grab?.kind === "spin" && grab.still && chosen >= 0) pickItem(-1); else if (["move", "size", "turn"].includes(grab?.kind)) changed([]); if (!down.size) { grab = null; canvas.classList.remove("holding"); stage.hold(false); } };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", e => { e.preventDefault(); stage.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0022), e.clientX, e.clientY); }, { passive: false });
  canvas.addEventListener("keydown", e => {
    const i = kit.items[chosen], s = e.shiftKey ? 12 : 3, k = e.key; if (!i || busy()) { const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[k]; if (d) { stage.spin(...d); e.preventDefault(); } return; }
    const v = { ArrowLeft: { x: i.x - s }, ArrowRight: { x: i.x + s }, ArrowUp: { y: i.y - s }, ArrowDown: { y: i.y + s }, "+": { w: Math.min(420, i.w * 1.06) }, "-": { w: Math.max(8, i.w / 1.06) }, "[": { turn: i.turn - 3 }, "]": { turn: i.turn + 3 } }[k];
    if (v) { change(v); e.preventDefault(); } else if (k === "Delete" || k === "Backspace") { removeItem(chosen); e.preventDefault(); } else if (k === "Escape") pickItem(-1);
  });
}

// ---- the panel
const busy = () => (!!opened && !desk.on) || !!finished || (desk.on ? opened?.kind !== "premade" : step !== "make"); // (then the player is only for looking at)
let sayTimer = 0; function say(text, bad) { const s = $("#say"); s.textContent = text; s.className = "say on" + (bad ? " bad" : ""); clearTimeout(sayTimer); sayTimer = setTimeout(() => { s.className = "say"; }, bad ? 7000 : 3500); }
const cardsOf = brand => brand.shirts.flatMap(s => [s.colors, ...(s.also || [])].map(colors => ({ ...s, colors }))); // (a shirt that comes in more than one set of colours has a card for each)
const face = (text, sub) => [el("span", {}, text), sub ? el("small", {}, sub) : null];
function wearing(design, colors, items) { const look = { design, colors: { ...colors, ink: inkOn(colors) }, items, pics }, o = {}; for (const p of ALL.slice(0, 5)) { o[p] = Kit.paint(p, look); Kit.words(o[p].getContext("2d"), p, who, look.colors.ink); } return o; }
function brands() {
  $("#brands").replaceChildren(...BRANDS.map(b => { const c = el("canvas", { width: 220, height: 130 }), x = c.getContext("2d"), m = Kit.MARKS[b.id]; if (m) { const w = Math.min(150, 84 * m.w / m.h); x.translate(110, 65); Kit.stamp(x, { mark: b.id }, [], "#ffffff", w); } const k = el("a", { className: "card brand", href: "#premade/" + b.id }, c, ...face(b.name, cardsOf(b).length === 1 ? "1 shirt" : cardsOf(b).length + " shirts")); return k; }));
}
async function shirts(brand) {
  const all = cardsOf(brand), wornIn = s => CLOTHES.every((k, i) => kit.colors[k] === s.colors[i]), now = all.find(s => s.design === kit.design && wornIn(s)) || all.find(s => s.design === kit.design);
  $("#brandName").textContent = brand.name; $("#shirts").replaceChildren(...all.map(s => { const c = palette(s.colors), k = el("button", { type: "button", className: "card" }, el("canvas", { width: 330, height: 330 }), ...face(s.name)); k.setAttribute("aria-pressed", s === now); k.onclick = () => choose(brand, s); return k; }));
  const cards = $$("#shirts .card"); for (const [n, s] of all.entries()) { await new Promise(requestAnimationFrame); if (!cards[n].isConnected) return; if (stage) cards[n].firstChild.getContext("2d").drawImage(stage.photo(wearing(s.design, palette(s.colors), marksOf({ brand, shirt: s })), 330, 330), 0, 0); }
}
function choose(brand, shirt) { // another shirt: the team's own logos and colours stay. The one they have, in other colours: then it's about the colours
  if (!kit.own || (shirt.also && kit.design === shirt.design)) { kit.colors = palette(shirt.colors); kit.own = false; } kit.design = shirt.design; chosen = -1; changed(); location.hash = "make";
}
function setColour(key, value) {
  if (libero) { if (key === "ink") kit.libero.ink = value; else kit.libero.colors = { ...cloths(true), [key]: value }; } else { if (key === "ink") kit.ink = value; else { kit.colors = { ...kit.colors, [key]: value }; kit.own = true; } }
  changed();
}
const placeName = i => ({ ra: "right sleeve", la: "left sleeve", rl: "right leg", ll: "left leg" }[i.part] || { front: "front", left: "left side", back: "back", right: "right side" }[WHERE.torso(i.x)]);
function lists() {
  const { brand, shirt } = shirtOf(kit.design); $("#shirtName").textContent = `${brand.name} ${shirt.name}`; $("#change").href = "#premade/" + brand.id;
  // colours
  const c = colours(libero); $("#coloursFor").textContent = libero ? "Colours of the libero shirt" : "Colours";
  $("#colours").replaceChildren(...["main", "second", "trim", "shorts", "ink"].map(k => { const i = el("input", { type: "color", value: c[k] }); i.oninput = () => { liveColour(k, i.value); }; i.onchange = () => setColour(k, i.value); return el("label", { className: "colour" }, i, el("span", {}, NAMES[k])); }));
  $("#palettes").hidden = libero; $("#auto").hidden = !libero || !kit.libero.colors && !kit.libero.ink;
  // logos
  const list = $("#items"), was = list.scrollTop; list.replaceChildren(...kit.items.map((i, n) => { const t = el("canvas", { width: 72, height: 48 }), x = t.getContext("2d"), r = Kit.ratio(i, pics), w = Math.min(64, 40 / r); x.fillStyle = i.text !== undefined || i.flat ? (Kit.light(i.color || c.ink) > .4 ? "#2a3166" : "#e9edf9") : "#8089ab"; x.fillRect(0, 0, 72, 48); drawSmall(x, i, w, c.ink);
    const b = el("button", { type: "button", className: "item" }, t, el("span", {}, i.text !== undefined ? `“${i.text}”` : pics[i.pic]?.name || "Logo", el("small", {}, placeName(i)))); b.setAttribute("aria-pressed", n === chosen); b.onclick = () => pickItem(n === chosen ? -1 : n, true);
    const d = el("button", { type: "button", className: "x", title: "Remove", ariaLabel: "Remove this logo" }, "×"); d.onclick = () => removeItem(n); return el("li", {}, b, d); }));
  list.scrollTop = was; const row = $(".item[aria-pressed=true]", list)?.parentElement; if (row) { const a = row.offsetTop - list.offsetTop; if (a < list.scrollTop) list.scrollTop = a; else if (a + row.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = a + row.offsetHeight - list.clientHeight; } $("#count").textContent = kit.items.length ? `${kit.items.length} of ${MOST_ITEMS}` : ""; $("#maker").textContent = `The ${brand.name} logo belongs to the shirt and always stays on it.`; sliders();
  // what's not right yet
  const notes = []; for (const [side, name] of kit.libero.on ? [[false, "shirt"], [true, "libero shirt"]] : [[false, "shirt"]]) { const q = colours(side); if (Kit.contrast(q.ink, q.main) < 2.2) notes.push(`Names and numbers are hard to read on the ${name}. Pick a lighter or darker colour for one of them.`); else if (Kit.contrast(q.ink, q.shorts) < 1.8) notes.push(`The number on the shorts can't be seen on the ${side ? "libero's" : "team's"} shorts. Names and numbers have one colour everywhere.`); }
  kit.items.forEach(i => { const w = Kit.clash(i, pics); if (w) notes.push(`${i.text !== undefined ? `“${i.text}”` : pics[i.pic]?.name ? `“${pics[i.pic].name}”` : "A logo"} is where the game prints ${w}. Move it a little.`); const h = tall(i) / 2; if (marksOf({ brand, shirt }).some(m => m.part === i.part && Math.abs(m.x - i.x) < (m.w + i.w) / 2 - 2 && Math.abs(m.y - i.y) < m.w * .65 + h - 2)) notes.push(`${i.text !== undefined ? `“${i.text}”` : "A logo"} is under the ${brand.name} logo, which always stays on the shirt. Move it a little.`); });
  $("#notes").replaceChildren(...notes.map(n => el("li", {}, n))); $("#notes").hidden = !notes.length;
}
const drawSmall = (x, i, w, ink) => { const h = w * Kit.ratio(i, pics), c = Kit.canvas(Math.ceil(w * 2), Math.ceil(h * 2)), y = c.getContext("2d"); y.translate(c.width / 2, c.height / 2); Kit.stamp(y, i, pics, ink, w * 2); x.drawImage(c, 36 - w / 2, 24 - h / 2, w, h); };
let live = 0; function liveColour(k, v) { cancelAnimationFrame(live); live = requestAnimationFrame(() => { const keepKit = kit; kit = JSON.parse(copy()); if (libero) { if (k === "ink") kit.libero.ink = v; else kit.libero.colors = { ...cloths(true), [k]: v }; } else if (k === "ink") kit.ink = v; else kit.colors[k] = v; onView().forEach(p => due.add(p)); flush(); kit = keepKit; }); }
function sliders() {
  const i = kit.items[chosen], box = $("#chosen"); box.hidden = !i; if (!i) return; const p = pics[i.pic];
  $("#size").max = i.part === "torso" ? 420 : 200; $("#size").value = i.w; $("#turn").value = i.turn; $("#turnNow").textContent = Math.round(i.turn) + "°";
  $("#textRow").hidden = i.text === undefined; if (i.text !== undefined && document.activeElement !== $("#text")) $("#text").value = i.text;
  $("#flatRow").hidden = i.pic === undefined; $("#flat").checked = !!i.flat; $("#wholeRow").hidden = !p?.plain || !p.raw; $("#whole").checked = !p?.whole;
  $("#tintRow").hidden = i.pic !== undefined && !i.flat; $("#tint").value = i.color || colours(libero).ink; $("#tintAuto").hidden = !i.color;
}
function wire() {
  $("#palettes").replaceChildren(...SETS.map(s => { const b = el("button", { type: "button", className: "palette", ariaLabel: "Colours that go together", title: "Use these colours" }, ...s.slice(0, 3).map(c => { const q = el("i"); q.style.background = c; return q; })); b.onclick = () => { kit.colors = Object.fromEntries(CLOTHES.map((k, i) => [k, s[i]])); kit.ink = null; kit.own = true; changed(); }; return b; }));
  $("#auto").onclick = () => { kit.libero.colors = kit.libero.ink = null; changed(); };
  $("#add").onclick = () => $("#file").click(); $("#file").onchange = async e => { const f = [...e.target.files]; e.target.value = ""; await addFiles(f); };
  $("#addText").onclick = () => { put({ text: "SPONSOR" }); $("#text").focus(); $("#text").select(); };
  $("#text").oninput = e => { const i = kit.items[chosen], r = i.w * Kit.ratio(i, pics); i.text = e.target.value.slice(0, 24); i.w = Math.min(420, Math.round(r / Kit.ratio(i, pics) * 10) / 10); redraw(partsOf(i)); }; $("#text").onchange = () => { const i = kit.items[chosen]; if (i && !i.text.trim()) removeItem(chosen); else changed([]); };
  for (const [id, key] of [["#size", "w"], ["#turn", "turn"]]) { $(id).oninput = e => { const i = kit.items[chosen]; i[key] = Number(e.target.value); redraw(partsOf(i)); $("#turnNow").textContent = Math.round(i.turn) + "°"; }; $(id).onchange = () => changed([]); }
  $("#again").onclick = () => { copyItem(); pasteItem(null); }; $("#flat").onchange = e => change({ flat: e.target.checked }); $("#tint").onchange = e => change({ color: e.target.value }); $("#tintAuto").onclick = () => change({ color: undefined });
  $("#whole").onchange = async e => { const i = kit.items[chosen], p = pics[i.pic]; try { pics[i.pic] = { ...(await toPic(p.raw, !e.target.checked)), name: p.name }; changed(); } catch (x) { say(x.message, true); } };
  $("#spots").replaceChildren(...Object.keys(SPOTS).map(n => { const b = el("button", { type: "button" }, n); b.onclick = () => { Object.assign(kit.items[chosen], fit(kit.items[chosen], SPOTS[n]), { turn: 0 }); changed(); showItem(kit.items[chosen]); }; return b; }));
  $("#undo").onclick = goBack; addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); goBack(); } });
  $("#startOver").onclick = () => { if (!confirm("Start again with an empty jersey? Your logos go too.")) return; kit = fresh(); pics = []; undo = []; before = copy(); chosen = -1; opened = null; try { localStorage.removeItem("bolley-kit"); } catch {} box("readwrite", s => s.delete("draft")).catch(() => {}); location.hash = "premade"; };
  $("#custom").onsubmit = sendCustom; $$("#cColours input").forEach(i => { i.oninput = () => redraw(); }); $("#ideaAdd").onclick = () => $("#ideaFile").click(); $("#ideaFile").onchange = async e => { const f = [...e.target.files]; e.target.value = ""; await addIdeas(f); }; $("#byCode").onsubmit = e => { e.preventDefault(); location.hash = "request/" + $("#code").value.trim().toUpperCase(); };
  $$("#side button").forEach(b => { b.onclick = () => { libero = b.dataset.side === "libero"; stage?.wear({ suits: finished ? finished.suits(libero) : null }); $$("#side button").forEach(q => q.setAttribute("aria-pressed", q === b)); redraw(); lists(); }; });
  for (const [box, key] of [["#sleeves", "arms"], ["#fit", "fit"]]) $$(box + " button").forEach(b => { b.onclick = () => { stage?.wear({ [key]: b.dataset[key] }); $$(box + " button").forEach(q => q.setAttribute("aria-pressed", q === b)); redraw(); flush(); if (key === "fit" && b.dataset.fit === "loose" && finished && !Object.values(finished.suits(libero)).every(Boolean)) say("Parts of this jersey stay tight in the game: the neck or the length doesn't fit the loose one.", true); }; });
  $$("#views button").forEach(b => { b.onclick = () => stage?.look(b.dataset.view || "front", "whole"); });
  $$("#snap button").forEach(b => { const k = b.dataset.snap; b.setAttribute("aria-pressed", snapping[k]); b.onclick = () => { snapping[k] = !snapping[k]; b.setAttribute("aria-pressed", snapping[k]); try { localStorage.setItem("bolley-snap", JSON.stringify(snapping)); } catch {} say(snapping.jersey || snapping.logos ? "Logos snap to " + [snapping.jersey && "the jersey", snapping.logos && "other logos"].filter(Boolean).join(" and ") + "." : "Snapping is off."); }; });
  addEventListener("keydown", e => { if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) stage?.look("front", "whole"); });
  $("#liberoOn").onchange = e => { kit.libero.on = e.target.checked; changed([]); };
  $("#nextPlayer").onclick = () => { const own = people.filter(p => p.team === teams.find(t => t.name === team)?.short); if (!own.length) return; const at = own.findIndex(p => p.user === who.name), p = own[(at + 1) % own.length]; who = { name: p.user, n: p.n ?? "" }; redraw(["torso", "rl"]); };
  $("#team").onchange = e => { pickTeam(e.target.value); keep(); }; $("#send").onsubmit = send;
  const drop = $("#stage"); drop.ondragover = e => { e.preventDefault(); drop.classList.add("drop"); }; drop.ondragleave = () => drop.classList.remove("drop"); drop.ondrop = e => { e.preventDefault(); drop.classList.remove("drop"); if (!busy()) addFiles([...e.dataTransfer.files]); };
}
function pickTeam(name) {
  const known = teams.find(t => t.name === name); team = known ? name : ""; $("#team").value = known ? name : name === "?" ? "?" : ""; $("#otherRow").hidden = $("#team").value !== "?";
  const own = known ? people.filter(p => p.team === known.short) : []; $("#nextPlayer").hidden = own.length < 2; if (own.length) who = { name: own[0].user, n: own[0].n ?? "" }; redraw(["torso", "rl"]);
}

// ---- sending it, and what became of it
const API = window.KITS_API || (async (path, options = {}) => { const r = await fetch("/api/" + path, { ...options, headers: { ...options.headers, ...(desk.key && { "X-Kits-Key": desk.key }) } }); let d = null; try { d = await r.json(); } catch {} if (!r.ok) throw Object.assign(new Error(d?.error || "The site didn't answer. Try again in a minute."), { status: r.status }); return d; });
const recipe = () => ({ v: 1, design: kit.design, colors: colours(false), libero: kit.libero.on ? colours(true) : null, items: kit.items.map(({ part, x, y, w, turn, flat, color, pic, text }) => ({ part, x, y, w, turn: turn || 0, ...(flat && { flat: true }), ...(color && { color }), ...(text !== undefined ? { text } : { pic }) })) });
function slim() { const used = [...new Set(kit.items.filter(i => i.pic !== undefined).map(i => i.pic))], r = recipe(); for (const i of r.items) if (i.pic !== undefined) i.pic = used.indexOf(i.pic); const out = used.map(n => ({ name: pics[n].name || "", data: pics[n].data, image: pics[n].image }));
  for (let t = 0; t < 40 && out.reduce((s, p) => s + p.data.length, 0) > ALL_BYTES; t++) { const p = out.reduce((a, b) => (b.data.length > a.data.length ? b : a)); p.image = onto(p.image, Math.max(1, Math.round(p.image.width * .85)), Math.max(1, Math.round(p.image.height * .85))); p.data = p.image.toDataURL("image/png"); } // (very many big ones: the biggest get a little smaller until they all fit)
  return { recipe: r, pics: out.map(({ name, data }) => ({ name, data })) }; }
// ---- who's asking: they sign in with Discord (2027-01-01, src/discord.js). Before that's set up they type their name, as it was
let door = false, guest = null; const MARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>';
function greet() {
  $$(".typed").forEach(l => { l.hidden = door; }); $("#cDiscord").required = !door;
  $$(".door").forEach(b => { b.hidden = !door; if (!door) return;
    if (guest) { const out = el("button", { type: "button", className: "quiet" }, "Not you?"); out.onclick = () => waitFor(out, "…", async () => { await API("discord/out", { method: "POST" }); guest = null; greet(); }); b.replaceChildren(el("img", { src: guest.pic, alt: "", width: 44, height: 44 }), el("p", {}, el("b", {}, guest.shown), el("small", {}, "@" + guest.name)), out); return; }
    const go = el("a", { className: "discord", href: "/api/discord/in?to=" + b.dataset.to }); go.innerHTML = MARK; go.append("Sign in with Discord"); go.onclick = leave; b.replaceChildren(go, el("p", { className: "sub" }, "So the staff knows who's asking. We only get your Discord name and picture.")); });
}
const stranger = form => { if (!door || guest) return false; say("Sign in with Discord first.", true); $(form + " .discord").focus(); return true; };
// off to Discord and back: the jersey is kept anyway, this keeps what they've typed and a custom jersey's pictures
const TYPED = ["#team", "#other", "#who", "#note", "#cTeam", "#cOther", "#cWho", "#idea"], TICKS = ["#send .check input[required]", "#custom .check input[required]"];
async function leave(e) {
  e.preventDefault(); const to = e.currentTarget.href; clearTimeout(keepTimer); await keep();
  try { sessionStorage.setItem("bolley-typed", JSON.stringify({ values: TYPED.map(q => $(q).value), ticks: TICKS.map(q => $(q).checked), colors: $$("#cColours input").map(i => i.value) })); await box("readwrite", s => s.put(ideas, "ideas")); } catch {}
  location.href = to;
}
const HOW = { no: "You didn't sign in. The staff needs to know who's asking, so sign in before you send it.", late: "That sign in was too old. Try it again.", failed: "Discord didn't answer. Try again in a minute.", often: "That's a lot of sign ins. Try again in an hour.", off: "Signing in isn't set up yet." };
async function cameBack() {
  const how = new URLSearchParams(location.search).get("signin"); if (!how) return; history.replaceState(null, "", location.pathname + location.hash);
  try { const t = JSON.parse(sessionStorage.getItem("bolley-typed") || "null"); sessionStorage.removeItem("bolley-typed"); if (t) { TYPED.forEach((q, n) => { $(q).value = t.values[n]; }); TICKS.forEach((q, n) => { $(q).checked = t.ticks[n]; }); $$("#cColours input").forEach((i, n) => { i.value = t.colors[n]; }); if ($("#team").value) pickTeam($("#team").value); $("#cTeam").onchange({ target: $("#cTeam") }); redraw(); } } catch {}
  try { const d = await box("readonly", s => s.get("ideas")); if (d) { ideas = d; addIdeas([]); await box("readwrite", s => s.delete("ideas")); } } catch {}
  say(guest && how === "ok" ? `Signed in as ${guest.shown}.` : HOW[how] || HOW.failed, !(guest && how === "ok")); $(step === "custom" ? "#custom .door" : "#send .door").scrollIntoView({ block: matchMedia("(max-width:900px)").matches ? "start" : "center" }); // (on a phone the player stays over the top half: kits.css, .door)
}
// the player in this jersey, front and back, and the libero: a picture for the staff's channel
function portrait() {
  if (!stage) return ""; try {
    const views = [[false, 20], [false, 200], ...(kit.libero.on ? [[true, 20]] : [])], W = 400, H = 820, out = Kit.canvas(W * views.length, H), x = out.getContext("2d"), glow = x.createRadialGradient(out.width / 2, H * .42, 40, out.width / 2, H * .42, out.width * .62); glow.addColorStop(0, "#39427f"); glow.addColorStop(1, "#10143a"); x.fillStyle = glow; x.fillRect(0, 0, out.width, H);
    views.forEach(([side, yaw], n) => { const look = lookOf(side), worn = Object.fromEntries(["torso", "ra", "la", "rl", "ll"].map(p => { const c = Kit.paint(p, look); Kit.words(c.getContext("2d"), p, who, look.colors.ink); return [p, c]; })); x.drawImage(stage.photo(worn, W, H, { yaw, pitch: 4 }, { h: 11.1, w: 5, x: 0, y: -1.5, z: 0 }), n * W, 0); });
    for (let q = .88; q > .4; q -= .12) { const d = out.toDataURL("image/jpeg", q); if (d.length * .75 < SHOT_BYTES) return d; } } catch (e) { console.warn(e); } return "";
}
const waitFor = async (b, text, fn) => { const was = b.textContent; b.disabled = true; b.textContent = text; try { await fn(); } catch (x) { say(x.message, true); } b.disabled = false; b.textContent = was; };
const ask = async body => { const d = await API("kits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(e => { if (e.status === 401) { guest = null; greet(); } throw e; }); try { localStorage.setItem("bolley-kit-code", d.code); } catch {} location.hash = "request/" + d.code; };
function send(e) {
  e.preventDefault(); const name = team || $("#other").value.trim(); if (!name) { say("Pick your team first.", true); $($("#team").value === "?" ? "#other" : "#team").focus(); return; } if (stranger("#send")) return;
  waitFor($("#send button[type=submit]"), "Sending…", async () => { await new Promise(r => setTimeout(r, 40)); await ask({ kind: "premade", team: name, who: $("#who").value.trim(), discord: $("#discord").value.trim(), note: $("#note").value.trim(), shot: portrait(), ...slim() }); });
}
let ideas = []; // a custom jersey's pictures: logos, sponsors, examples
async function addIdeas(files) {
  for (const f of files) try {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) throw new Error(`${f.name}: use a PNG, JPG or WebP picture.`); if (ideas.length >= MOST_IDEAS) throw new Error(`You can send ${MOST_IDEAS} pictures.`);
    const i = await load(await readFile(f)); let size = Math.min(1, 1200 / Math.max(i.naturalWidth, i.naturalHeight)), data = ""; for (let n = 0; n < 8; n++, size *= .8) { const c = onto(i, Math.max(1, Math.round(i.naturalWidth * size)), Math.max(1, Math.round(i.naturalHeight * size))); data = c.toDataURL("image/png"); if (data.length * .75 > PIC_BYTES && !clearIn(c)) data = c.toDataURL("image/jpeg", .86); if (data.length * .75 < PIC_BYTES) break; }
    if (data.length * .75 >= PIC_BYTES) throw new Error(`${f.name} is too big.`); ideas.push({ name: f.name.replace(/\.\w+$/, "").slice(0, 24), data });
  } catch (e) { say(e.message, true); }
  $("#ideas").replaceChildren(...ideas.map((p, n) => { const x = el("button", { type: "button", className: "x", title: "Remove", ariaLabel: "Remove this picture" }, "×"); x.onclick = () => { ideas.splice(n, 1); addIdeas([]); }; return el("li", {}, el("img", { src: p.data, alt: "" }), el("span", {}, p.name), x); }));
}
const clearIn = c => { const p = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < p.length; i += 40) if (p[i] < 250) return true; return false; };
function sendCustom(e) {
  e.preventDefault(); const name = $("#cTeam").value === "?" ? $("#cOther").value.trim() : $("#cTeam").value; if (!name) { say("Pick your team first.", true); $($("#cTeam").value === "?" ? "#cOther" : "#cTeam").focus(); return; } if (stranger("#custom")) return;
  waitFor($("#custom button[type=submit]"), "Sending…", async () => { await ask({ kind: "custom", team: name, who: $("#cWho").value.trim(), discord: $("#cDiscord").value.trim(), recipe: { v: 1, idea: $("#idea").value.trim(), colors: $$("#cColours input").map(i => i.value) }, pics: ideas }); ideas = []; addIdeas([]); $("#custom").reset(); greet(); });
}
const STATES = { talk: ["The staff is on it", "They write to you on Discord."], new: ["Sent to the staff", "Post this code in your Discord ticket, so we know the jersey is really from you."], live: ["In the game", "Your team wears it from the next time they put on the Team Kit."], no: ["Not this time", "Change it and send it again."], old: ["Replaced", "Your team has a newer kit now."] };
async function open(code) { // a request by its code: into the page, to look at
  const d = await API("kits/" + code), r = d.recipe; finished = null; stage?.wear({ suits: null }); undo = []; chosen = -1; who = { n: "10", name: "PLAYER" }; opened = d;
  if (d.kind === "custom") { kit = fresh(); pics = []; before = copy(); return d; }
  pics = await Promise.all(d.pics.map(async p => ({ ...(await toPic(p.data, true)), data: p.data, name: p.name }))); const { ink, ...c } = r.colors, l = r.libero && (({ ink: i, ...q }) => ({ on: true, colors: q, ink: i }))(r.libero);
  kit = { design: r.design, colors: c, ink, own: true, libero: l || { on: false, colors: null, ink: null }, items: r.items }; before = copy(); if (teams.some(t => t.name === d.team)) pickTeam(d.team); return d;
}
const wish = d => el("div", { className: "wish" }, el("p", {}, d.recipe.idea), el("div", { className: "row" }, ...d.recipe.colors.map(c => { const i = el("i", { title: c }); i.style.background = c; return i; })), el("ul", { className: "ideas" }, ...d.pics.map(p => el("li", {}, el("a", { href: p.data, download: p.name || "picture", title: "Save this picture" }, el("img", { src: p.data, alt: p.name })), el("span", {}, p.name)))));
function show() {
  const b = document.body; b.dataset.step = desk.on ? "desk" : opened ? "sent" : step; b.classList.toggle("picked", !!opened); b.dataset.kind = opened?.kind || "";
  if (opened && !desk.on) { const [head, text] = STATES[opened.state] || STATES.new, custom = opened.kind === "custom"; $("#answer").replaceChildren(el("p", { className: "state " + opened.state }, head), el("h2", {}, opened.team), el("p", { className: "code" }, opened.code), el("p", {}, opened.word ? `“${opened.word}”` : "", opened.word ? el("br") : "", custom && opened.state === "new" ? "The staff reads it and writes to you on Discord." + (opened.by ? "" : " Post this code in your ticket if you have one.") : opened.by && opened.state === "new" ? `The staff sees it's from you, @${opened.by}. Keep this code to look how it's going.` : text),
    el("div", { className: "row" }, Object.assign(el("button", { type: "button", className: "cta" }, "Copy the code"), { onclick: () => navigator.clipboard?.writeText(opened.code).then(() => say("Copied.")) }), custom ? null : Object.assign(el("button", { type: "button", className: "quiet" }, "Change it and send it again"), { onclick: () => { opened = null; step = "make"; location.hash = "make"; } })), ...(custom ? [wish(opened)] : [])); }
  $("#liberoOn").checked = kit.libero.on; $("#goOn").hidden = !hasDraft; if (hasDraft) { const { brand, shirt } = shirtOf(kit.design); $("#goOn").textContent = `Go on with your ${brand.name} ${shirt.name}`; }
  redraw(); lists();
}
let hasDraft = false;
async function route() {
  const [kind = "", code = ""] = location.hash.slice(1).split("/"), was = desk.on; desk.on = kind === "desk"; finished = null; libero = false; stage?.wear({ suits: null }); $$("#side button").forEach(q => q.setAttribute("aria-pressed", q.dataset.side === "team"));
  if (kind === "request" && /^[A-Z0-9]{8}$/.test(code)) { try { await open(code); } catch (e) { opened = null; step = "home"; say(e.status === 404 ? "There's no request with that code." : e.message, true); } }
  else if (desk.on) { opened = null; desk.want = /^[A-Z0-9]{8}$/.test(code) ? code : ""; desk.show(); }
  else { if (was || (opened && (kind !== "make" || opened.kind === "custom"))) await draft(); opened = null; step = { premade: code ? "shirts" : "brands", make: "make", custom: "custom" }[kind] || "home"; if (step === "make") hasDraft = true; if (step === "brands") brands(); if (step === "shirts") { const b = BRANDS.find(q => q.id === code); if (b) shirts(b); else { step = "brands"; brands(); } } }
  show(); stage?.look("front", "whole"); scrollTo(0, 0);
}
async function draft() { // what was being made in this browser
  try { const d = await kept(); if (d?.kit?.items) { pics = await Promise.all(d.pics.map(async ([s, name]) => ({ ...(await toPic(s, true)), data: s, name }))); kit = d.kit; kit.items = kit.items.filter(i => !i.mark); team = d.team || ""; hasDraft = true; before = copy(); return; } } catch {}
  kit = fresh(); pics = []; before = copy(); hasDraft = false;
}

// ---- the staff's desk: every request, a yes or a no, and the pictures into the game
const FILES = { torso: "1 torso", ra: "2 right arm", la: "3 left arm", rl: "4 right leg", ll: "5 left leg", ral: "6 long right arm", lal: "7 long left arm" };
const desk = {
  on: false, key: "", list: [], roblox: false, want: "", // want: the request a link from the channel is about (#desk/<code>)
  async show() {
    const box = $("#office"); try { desk.key ||= sessionStorage.getItem("bolley-desk") || ""; } catch {}
    if (!desk.key && !window.KITS_API) { const f = el("form", { className: "login" }, el("h2", {}, "For the staff"), el("label", {}, el("span", {}, "Password"), el("input", { type: "password", required: true, autocomplete: "current-password" })), el("button", { type: "submit", className: "cta" }, "Open")); f.onsubmit = e => { e.preventDefault(); desk.key = $("input", f).value; desk.refresh(true); }; box.replaceChildren(f); return; }
    await desk.refresh();
  },
  async refresh(first) {
    try { const d = await API("desk"); desk.list = d.kits; desk.roblox = d.roblox; if (first) try { sessionStorage.setItem("bolley-desk", desk.key); } catch {} }
    catch (e) { if (e.status === 403) { desk.key = ""; try { sessionStorage.removeItem("bolley-desk"); } catch {} desk.show(); } say(e.message, true); return; }
    const want = desk.want; desk.want = ""; if (want) try { if (!desk.list.some(k => k.code === want)) throw new Error("That request isn't there any more."); await open(want); show(); } catch (e) { say(e.message, true); }
    desk.draw(); if (want) $(".decide")?.scrollIntoView({ block: "nearest" });
  },
  draw() {
    const day = at => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), label = { new: "New", talk: "Talking to them", live: "In the game", no: "Said no", old: "Replaced by a newer one" };
    const rows = desk.list.map(k => { const b = el("button", { type: "button", className: "ask " + k.state }, el("b", {}, k.team), el("span", {}, [label[k.state], k.kind === "custom" ? "Custom" : k.shirt, day(k.at)].filter(Boolean).join(" · ")), el("code", {}, k.code)); b.setAttribute("aria-pressed", opened?.code === k.code); b.onclick = async () => { try { await open(k.code); show(); desk.draw(); $(".decide")?.scrollIntoView({ block: "nearest" }); } catch (e) { say(e.message, true); } }; return el("li", {}, b); });
    const box = $("#office"), k = opened && desk.list.find(q => q.code === opened.code); box.replaceChildren(el("h2", {}, "Requests"), rows.length ? el("ul", { className: "asks" }, ...rows) : el("p", { className: "sub" }, "Nobody has asked for a jersey yet."));
    if (!k) return; const act = (text, cls, fn) => Object.assign(el("button", { type: "button", className: cls }, text), { onclick: e => waitFor(e.target, text, () => fn(e.target)) }), post = (to, body = {}) => API(`desk/${k.code}/${to}`, { method: "POST", body: JSON.stringify(body) });
    const custom = k.kind === "custom", ready = !custom || !!finished, word = el("input", { type: "text", maxLength: 200, placeholder: "Why not? The team sees this." }), ids = el("textarea", { rows: 3, placeholder: "Picture ids, in this order: torso, right arm, left arm, right leg, left leg, long right arm, long left arm. Then the same for the libero." });
    const many = custom ? "5 or 7 for the team, then 5 or 7 for the libero if there's one" : kit.libero.on ? "14" : "7", signed = k.guest && el("a", { href: "https://discord.com/users/" + k.guest.id, target: "_blank", rel: "noopener", className: "signed" }, el("img", { src: k.guest.pic, alt: "", width: 28, height: 28 }), k.guest.shown, el("small", {}, "@" + k.guest.name)), contact = el("dl", {}, ...[["Roblox", k.who], ["Discord", signed || (k.discord && k.discord + " (typed in)")]].filter(([, v]) => v).flatMap(([n, v]) => [el("dt", {}, n), el("dd", {}, v)]));
    const file = el("input", { type: "file", accept: "image/png", multiple: true, hidden: true }); file.onchange = async () => { const f = [...file.files]; file.value = ""; try { finished = await desk.finished(f); stage?.wear({ suits: finished.suits(libero) }); redraw(); desk.draw(); say(finished.libero ? "The team's and the libero's jersey are on the player." : "It's on the player. Turn it round and look."); } catch (x) { say(x.message, true); } };
    const ink = finished && el("label", { className: "colour" }, Object.assign(el("input", { type: "color", value: finished.inks[libero ? 1 : 0] }), { oninput: e => { finished.inks[libero ? 1 : 0] = e.target.value; redraw(["torso", "rl"]); } }), el("span", {}, libero ? "Names on the libero jersey" : "Names and numbers"));
    box.append(el("section", { className: "decide" }, el("h3", {}, k.team), contact, k.note ? el("p", {}, `“${k.note}”`) : null, custom ? wish(opened) : null, k.sheet ? el("p", { className: "warn" }, "This team has picture ids in the sheet's Kit cell. Those count until you empty the cell.") : null,
      custom && k.state === "new" ? act("I'm talking to them", "quiet", async () => { await post("talk"); await desk.refresh(); say("The team sees that you're on it."); }) : null,
      custom ? el("div", { className: "row" }, act(finished ? "Other pictures" : "Put the finished pictures here", finished ? "quiet" : "cta", () => file.click()), file) : null, custom && !finished ? el("p", { className: "sub" }, "The 5 pictures of the jersey, 7 with long sleeves. Their names must say which is which: torso, right arm, left arm, right leg, left leg. Libero pictures have libero in the name.") : null, ink || null,
      k.state === "live" ? act("Take it out of the game", "quiet", async () => { await post("off"); await desk.refresh(); say("Out of the game."); }) : null,
      ready ? desk.roblox ? act(k.state === "live" ? "Send the pictures again" : "Yes, put it in the game", k.state === "live" ? "quiet" : "cta", b => desk.yes(k, b)) : el("p", { className: "warn" }, `The key for Roblox isn't set yet, so do it by hand: ${custom ? "upload the pictures" : "download the pictures, upload them"} to the group, paste the ids below.`) : null,
      el("div", { className: "row" }, custom ? null : act("Download the pictures", "quiet", () => desk.download(k)), ["new", "talk"].includes(k.state) ? act("Say no", "quiet", async () => { await post("no", { word: word.value }); await desk.refresh(); say("The team can see your answer."); }) : null), ["new", "talk"].includes(k.state) ? word : null,
      el("details", {}, el("summary", {}, "I uploaded the pictures myself"), ids, act("Use these ids", "quiet", async () => { const n = (ids.value.match(/\d{6,16}/g) || []).map(Number), split = { 5: [5], 7: [7], 10: [5, 5], 12: null, 14: [7, 7] }[n.length]; if (!split || (!custom && n.length !== Number(many))) throw new Error(`This jersey needs ${many} ids, there are ${n.length}.`); await desk.live(k, n.slice(0, split[0]), n.slice(split[0])); })), k.ids?.length ? el("p", { className: "sub ids" }, k.ids.join(" ")) : null));
  },
  // the pictures the jersey chat or a designer made: which is which by their names, checked, and onto the player
  async finished(files) {
    const sets = [{}, {}]; for (const f of files) {
      const n = " " + f.name.toLowerCase().replace(/\.\w+$/, "").replace(/([a-z])(arm|leg)/g, "$1 $2").replace(/[^a-z]+/g, " ") + " ", side = / right /.test(n) ? "r" : / left /.test(n) ? "l" : "", part = /torso|shirt|body/.test(n) ? "torso" : / arm|sleeve/.test(n) && side ? side + "a" + (/long/.test(n) ? "l" : "") : / leg|shorts/.test(n) && side ? side + "l" : ""; if (!part) throw new Error(`${f.name}: the name doesn't say which part it is.`);
      const i = await load(await readFile(f)), S = Kit.shape(part), w = i.naturalWidth, h = i.naturalHeight; if (Math.abs(w / h - S.w / S.h) > .004 || h < S.h) throw new Error(`${f.name} is ${w} x ${h}. It has to be ${S.w} x ${S.h}.`); const c = onto(i, S.w, S.h), p = c.getContext("2d").getImageData(0, 0, S.w, S.h).data; let clear = 0; for (let q = 3; q < p.length; q += 4) if (p[q] < 10) clear++; if (clear < S.w * S.h * .2) throw new Error(`${f.name} has no see-through background.`);
      sets[/libero/.test(n) ? 1 : 0][part] = c; }
    const need = ["torso", "ra", "la", "rl", "ll"], miss = s => need.filter(p => !s[p]).map(p => FILES[p].slice(2)), has = s => Object.keys(s).length > 0; // (counted before suits is kept in there)
    const both = has(sets[1]); if (miss(sets[0]).length) throw new Error("Still missing: " + miss(sets[0]).join(", ") + "."); if (has(sets[1]) && miss(sets[1]).length) throw new Error("The libero's still missing: " + miss(sets[1]).join(", ") + ".");
    for (const s of sets) if (!!s.ral !== !!s.lal) throw new Error("Long sleeves need both arms."); const inkFor = s => { const d = s.torso.getContext("2d").getImageData(400, 371, 140, 140).data; let l = 0, n = 0; for (let q = 0; q < d.length; q += 40, n++) l += .3 * d[q] + .59 * d[q + 1] + .11 * d[q + 2]; return l / n / 255 > .6 ? DARK : BRIGHT; };
    return { sets, libero: both, inks: [inkFor(sets[0]), both ? inkFor(sets[1]) : DARK], ink(side) { return this.inks[side && this.libero ? 1 : 0]; }, suits(side) { const s = sets[side && this.libero ? 1 : 0]; return s.suits ??= { torso: Kit.suits(s.torso).Shirt, ra: Kit.suits(s.ra).Sleeve, la: Kit.suits(s.la).Sleeve, rl: Kit.suits(s.rl).Shorts, ll: Kit.suits(s.ll).Shorts }; }, show(part, side) { const s = sets[side && this.libero ? 1 : 0], c = Kit.canvas(Kit.shape(part).w, Kit.shape(part).h); c.getContext("2d").drawImage(s[part] || s[part.slice(0, 2)], 0, 0); return c; } };
  },
  async pictures(each) { // every picture of this jersey, one after the other
    chosen = -1; const list = []; if (finished) finished.sets.forEach((s, n) => { for (const p of ALL) if (s[p]) list.push([n ? "libero" : "team", p, () => s[p]]); }); else for (const side of kit.libero.on ? [false, true] : [false]) { const look = lookOf(side); for (const p of ALL) list.push([side ? "libero" : "team", p, () => Kit.paint(p, look)]); }
    const files = []; for (const [set, part, make] of list) { const blob = await new Promise(ok => make().toBlob(ok, "image/png")); files.push([set, part, blob]); await each?.(set, part, blob, files.length, list.length); } return files;
  },
  async yes(k, b) {
    const ops = [], ids = { team: [], libero: [] };
    await desk.pictures(async (set, part, blob, n, of) => { b.textContent = `Uploading ${n} of ${of}…`; ops.push([set, (await API(`desk/${k.code}/picture?set=${set}&part=${part}`, { method: "POST", headers: { "Content-Type": "image/png" }, body: blob })).op]); });
    for (const [n, [set, op]] of ops.entries()) { b.textContent = `Roblox checks them: ${n + 1} of ${ops.length}`; for (let t = 0; ; t++) { const d = await API(`desk/${k.code}/op?id=${encodeURIComponent(op)}`); if (d.id) { ids[set].push(d.id); break; } if (t > 40) throw new Error("Roblox takes very long. Try again later."); await new Promise(r => setTimeout(r, 1500)); } }
    await desk.live(k, ids.team, ids.libero);
  },
  async live(k, team, libero) { await API(`desk/${k.code}/live`, { method: "POST", body: JSON.stringify({ team, libero, ...(k.kind === "custom" ? { ink: finished?.inks[0], liberoInk: finished?.inks[1] } : { recipe: slim().recipe }) }) }); await desk.refresh(); say(`${k.team} has its jersey. It's in the game within ten minutes.`); },
  async download(k) { const files = await desk.pictures(), url = URL.createObjectURL(await zip(await Promise.all(files.map(async ([s, p, b]) => [`${s}/${FILES[p]}.png`, new Uint8Array(await b.arrayBuffer())])))); el("a", { href: url, download: `${k.team.replace(/[^\w -]/g, "")} jersey.zip` }).click(); setTimeout(() => URL.revokeObjectURL(url), 60e3); },
};
// a plain zip (nothing is squeezed: PNGs already are)
async function zip(files) {
  const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), out = [], dir = []; let at = 0;
  for (const [name, b] of files) { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); const n = new TextEncoder().encode(name), h = (sig, more) => { const d = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); d.setUint32(0, sig, true); let o = 4; if (more) { d.setUint16(o, 20, true); o += 2; } d.setUint16(o, 20, true); d.setUint16(o + 2, 2048, true); d.setUint16(o + 8, 0x5c9c, true); d.setUint32(o + 10, ~c >>> 0, true); d.setUint32(o + 14, b.length, true); d.setUint32(o + 18, b.length, true); d.setUint16(o + 22, n.length, true); if (more) d.setUint32(42, at, true); return new Uint8Array(d.buffer); }; dir.push(h(0x02014b50, true), n); const l = h(0x04034b50); out.push(l, n, b); at += l.length + n.length + b.length; }
  const size = dir.reduce((s, d) => s + d.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true); return new Blob([...out, ...dir, e.buffer], { type: "application/zip" });
}

// ---- go
(async () => {
  try { await document.fonts.load("800 40px 'Work Sans'"); } catch {}
  stage = Stage($("#c")); if (!stage) $("#stage").classList.add("flat"); wire(); if (stage) { hands($("#c")); wireCopies($("#c")); } await draft();
  try { const d = await API("state"), l = d.league || {}; teams = l.teams || []; people = l.players || []; } catch {}
  try { const d = await API("discord"); door = !!d.on; guest = d.me || null; } catch {} greet();
  for (const id of ["#team", "#cTeam"]) $(id).replaceChildren(el("option", { value: "" }, "Choose…"), ...teams.map(t => el("option", { value: t.name }, t.name)), el("option", { value: "?" }, "Not in the list yet")); if (team) pickTeam(team);
  $("#cTeam").onchange = e => { $("#cOtherRow").hidden = e.target.value !== "?"; };
  addEventListener("hashchange", route); await route(); document.body.classList.add("ready"); await cameBack();
})();
