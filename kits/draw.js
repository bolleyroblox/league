// The kit maker's drawing (2026-12-28, the user: "lets have the jersey selector for team managers with few ready to go designs, such as
// our bolley one. teams can add their logos and sponsors on it wherever they want"). A kit is a small recipe: a design, five colours and
// the things placed on it. This draws it into the pictures the game uses (Character.JerseyShell's layout: torso 708 x 1024, limbs
// 454 x 1024), the same every time. So a request only carries the recipe and the logos, never finished pictures.
//
//   Kit.paint(part, look)            a canvas with one blank picture; part: torso ra la rl ll, or ral lal with long sleeves
//   Kit.words(ctx, part, who, ink)   the name and numbers on top, where the game prints them (Character.KitPrint). Only for looking at
//
// look = { design, colors: { main, second, trim, shorts, ink }, items: [...], pics: [{ image, mask }] }
// item = { pic: 0 | text: "..." | mark: "macora" (the maker's logo: only the shirt itself has those, models.js), part, x, y (middle, in the picture's pixels), w, turn (degrees), flat (one colour), color }
const Kit = (() => {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // the body goes round once in `per` pixels from `x0` on: torso front | left side | back | right side, limbs right | front | left | back
  const TORSO = { w: 708, h: 1024, x0: 3.6, per: 700.8, front: 120.3, back: 470.8, left: 295.4, right: 646, top: 278.6, end: 760.5, cap: [3.6, 37.6, 233.4, 241] };
  const LIMB = { w: 454, h: 1024, x0: 3.4, per: 440.3, front: 168.5, back: 388.6, right: 58.4, left: 278.6, top: 238, end: 641.8, cap: [3.4, 7.2, 110.1, 230.8] };
  const shape = part => (part === "torso" ? TORSO : LIMB);
  const HEM = 742, SHORTS = 380, SLEEVE = 410, WRIST = 642; // rows where the cloth ends
  // the neck opening: exactly the one the game's loose shirt has (bk\gear\loose\neck.json), or the game keeps the shirt tight
  const NECK = "M117.5 112.7Q120.5 112.4 123.4 112.7Q126.4 113 130.2 114.5Q134.1 116 136.8 118Q139.6 120 143.1 124Q146.6 128 149.7 134Q152.8 140 155.2 150Q157.8 160 158.8 170Q159.9 180 160 190Q160.1 200 159.8 210Q159.6 220 158.7 227.5Q157.8 235 156.8 242.5Q155.8 250 154.6 257.5Q153.2 265 151.6 272.5Q149.8 280 146.8 285Q143.8 290 139.8 295Q135.8 300 132.8 303Q129.7 306 127.5 308Q125.4 310 122.9 311Q120.5 312 118 311Q115.5 310 113.4 308Q111.2 306 108.2 303Q105 300 101.1 295Q97.15 290 94.1 285Q91.05 280 89.35 272.5Q87.65 265 86.35 257.5Q85.05 250 84.05 242.5Q83.05 235 82.2 227.5Q81.35 220 81.1 210Q80.85 200 80.9 190Q80.95 180 82.05 170Q83.15 160 85.65 150Q88.15 140 91.25 134Q94.35 128 97.85 124Q101.3 120 104.1 118Q106.9 116 110.7 114.5Q114.5 113 117.5 112.7Z";

  // ---- colours
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const hex = c => "#" + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => lerp(v, y[i], t))); };
  const light = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const deep = (c, t = .3) => mix(c, "#000008", t), pale = (c, t = .3) => mix(c, "#ffffff", t), glass = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };

  // ---- noise that's the same every time and closes round the body
  const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const noise = (x, y, n, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = k => ((k % n) + n) % n; return lerp(lerp(hash(m(i), j, s), hash(m(i + 1), j, s), a), lerp(hash(m(i), j + 1, s), hash(m(i + 1), j + 1, s), a), b); };
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  let KNIT; const knit = () => KNIT ??= (() => { // the cloth itself: fine loops and a little unevenness, light and dark on see-through
    const c = canvas(256, 256), x = c.getContext("2d"), d = x.createImageData(256, 256);
    for (let i = 0; i < 65536; i++) { const px = i % 256, py = i >> 8, v = (hash(px, py, 3) - .5) * .9 + (((px >> 1) + (py >> 1)) % 2 ? .22 : -.22) + (noise(px / 32, py / 32, 8, 9) - .5) * .7; d.data.fill(v > 0 ? 255 : 0, i * 4, i * 4 + 3); d.data[i * 4 + 3] = Math.abs(v) * 26; }
    x.putImageData(d, 0, 0); return c;
  })();

  // lines of equal height through a hilly field, as on a map: f(x, y) at every whole step of `step`
  const contours = (ctx, x0, y0, x1, y1, f, step) => {
    const G = 4, nx = Math.ceil((x1 - x0) / G), ny = Math.ceil((y1 - y0) / G), v = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = f(x0 + i * G, y0 + j * G) / step;
    ctx.beginPath();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * (nx + 1) + i, a = v[k], b = v[k + 1], c = v[k + nx + 2], d = v[k + nx + 1], lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
      for (let L = Math.ceil(lo); L <= hi; L++) {
        const X = x0 + i * G, Y = y0 + j * G, at = (p, q) => (L - p) / (q - p), hits = [];
        if ((a < L) !== (b < L)) hits.push([X + at(a, b) * G, Y]); if ((b < L) !== (c < L)) hits.push([X + G, Y + at(b, c) * G]);
        if ((d < L) !== (c < L)) hits.push([X + at(d, c) * G, Y + G]); if ((a < L) !== (d < L)) hits.push([X, Y + at(a, d) * G]);
        for (let h = 0; h + 1 < hits.length; h += 2) { ctx.moveTo(...hits[h]); ctx.lineTo(...hits[h + 1]); }
      }
    }
    ctx.stroke();
  };
  // a line round the body through y(x), or everything under it
  const wave = (ctx, w, y, under) => { ctx.beginPath(); for (let x = -4; x <= w + 4; x += 3) ctx.lineTo(x, y(x)); if (under) { ctx.lineTo(w + 4, under); ctx.lineTo(-4, under); ctx.closePath(); ctx.fill(); } else ctx.stroke(); };
  const turn = (S, x) => ((x - S.front) / S.per) * TAU; // 0 in the middle of the front, half a turn at the back
  const hill = (S, seed) => (x, y) => { const n = Math.round(S.per / 78), u = ((x - S.x0) / S.per) * n; return y / 52 + 1.5 * Math.sin(y / 46 + 2.2 * noise(u, y / 260, n, seed)) * .5 + 1.15 * noise(u, y / 120, n, seed + 1) + .4 * noise(u * 2 + 7, y / 60, n * 2, seed + 2); };
  const sheet = (ctx, S, draw, fade) => { const c = canvas(S.w, S.h), x = c.getContext("2d"); draw(x); if (fade) { x.globalCompositeOperation = "destination-in"; fade(x); } ctx.drawImage(c, 0, 0); };
  // see-through towards the back: patterns stay away from the name and the big number
  const frontOnly = S => x => { const g = x.createLinearGradient(S.x0, 0, S.x0 + S.per, 0), n = 48; for (let i = 0; i <= n; i++) g.addColorStop(i / n, `rgba(0,0,0,${smooth(-.55, .35, Math.cos(turn(S, S.x0 + (i / n) * S.per)))})`); x.fillStyle = g; x.fillRect(0, 0, S.w, S.h); };
  const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const outer = part => (part[0] === "r" ? LIMB.right : LIMB.left); // the limb's outside

  // ---- the designs. Each draws the shirt's cloth (torso, sleeves) and the shorts; collar, cuffs, seams and hems come after, the same for all
  const DESIGNS = {
    plain: { shirt() {}, shorts() {} }, // (what the player wears while a custom jersey is only an idea)
    contour: { name: "Contour", shirt(ctx, S, c, part) {
      const line = contrast(c.main, c.second) < 1.35 ? (light(c.main) < .3 ? pale(c.main, .35) : deep(c.main, .25)) : c.second;
      if (part === "torso") { ctx.fillStyle = glass("#000010", .2); for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(S.front + m * 120, 30); ctx.lineTo(S.front + m * 60, 30); ctx.quadraticCurveTo(S.front + m * 66, 300, S.front + m * 120, 352); ctx.fill(); } }
      sheet(ctx, S, x => { x.strokeStyle = line; x.lineWidth = 1.35; x.globalAlpha = .8; contours(x, 0, S.top + 22, S.w, part === "torso" ? 764 : 646, hill(S, part === "torso" ? 5 : 21), .235); }, part === "torso" ? frontOnly(S) : null);
      if (part === "torso") for (const m of [-1, 1]) box(ctx, c.trim, S.front + m * 112 - 1.3, 346, 2.6, 400);
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, mix(c.shorts, c.main, .75), o - 17, 236, 34, 150); for (const m of [-1, 1]) box(ctx, c.trim, o + m * 17 - 1.2, 236, 2.4, 150); } },

    slash: { name: "Slash", shirt(ctx, S, c, part) {
      if (part === "torso") {
        const cut = x => { const a = ((x - S.x0) % S.per + S.per) % S.per; return a < 233.4 ? lerp(716, 512, a / 233.4) : a < 350.2 ? 512 : a < 583.8 ? lerp(512, 716, (a - 350.2) / 233.6) : 716; };
        ctx.fillStyle = c.second; wave(ctx, S.w, cut, 1024); ctx.lineWidth = 9; ctx.strokeStyle = c.trim; wave(ctx, S.w, cut); ctx.lineWidth = 3; ctx.strokeStyle = glass(c.second, .8); wave(ctx, S.w, x => cut(x) - 17); ctx.lineWidth = 1.5; ctx.strokeStyle = glass(c.second, .45); wave(ctx, S.w, x => cut(x) - 28);
      } else if (part[0] === "l") { box(ctx, c.second, 0, 0, S.w, 660); }
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.fillStyle = c.second; ctx.beginPath(); ctx.moveTo(o - 42, 386); ctx.lineTo(o + 12, 236); ctx.lineTo(o + 34, 236); ctx.lineTo(o - 14, 386); ctx.fill(); ctx.fillStyle = c.trim; ctx.beginPath(); ctx.moveTo(o - 8, 386); ctx.lineTo(o + 40, 236); ctx.lineTo(o + 45, 236); ctx.lineTo(o - 3, 386); ctx.fill(); } },

    peak: { name: "Peak", shirt(ctx, S, c, part) {
      const n = 5, tall = part === "torso" ? 96 : 40, from = part === "torso" ? 524 : 332, step = part === "torso" ? 44 : 17;
      const up = x => { const t = (((x - S.front) / S.per) * 2 % 1 + 1) % 1; return Math.abs(t * 2 - 1); }; // 1 in the middle of the front and the back
      for (let i = 0; i < n; i++) { ctx.fillStyle = mix(c.main, c.second, (i + 1) / n); wave(ctx, S.w, x => from + i * step + (1 - up(x)) * tall, 1024); }
      ctx.strokeStyle = c.trim; ctx.lineWidth = part === "torso" ? 4 : 2.5; ctx.lineJoin = "miter"; wave(ctx, S.w, x => from - 13 + (1 - up(x)) * tall);
    }, shorts(ctx, S, c, part) { const o = outer(part); for (let i = 0; i < 3; i++) { ctx.fillStyle = mix(c.shorts, c.second, (i + 1) / 3); ctx.beginPath(); ctx.moveTo(o - 56, 388); ctx.lineTo(o, 300 + i * 27); ctx.lineTo(o + 56, 388); ctx.fill(); } } },

    halftone: { name: "Fade", shirt(ctx, S, c, part) {
      const torso = part === "torso", n = torso ? 42 : 28, d = S.per / n, from = torso ? 512 : part.length === 3 ? 452 : 300, to = torso ? 742 : part.length === 3 ? 630 : 392;
      ctx.fillStyle = c.second;
      for (let j = 0, y = to + d; y > from - d; j++, y -= d * .866) { const r = d * .72 * Math.pow(clamp((y - from) / (to - from), 0, 1.05), .85); if (r < .7) continue; for (let i = -1; i <= n + 1; i++) { ctx.beginPath(); ctx.arc(S.x0 + (i + (j % 2 ? .5 : 0)) * d, y, r, 0, TAU); ctx.fill(); } }
      if (torso) { ctx.fillStyle = c.second; ctx.beginPath(); ctx.moveTo(-5, 30); ctx.lineTo(247, 30); ctx.lineTo(247, 268); ctx.quadraticCurveTo(S.front, 330, -5, 268); ctx.fill(); ctx.strokeStyle = c.trim; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-5, 268); ctx.quadraticCurveTo(S.front, 330, 247, 268); ctx.stroke(); }
    }, shorts(ctx, S, c, part) { const n = 28, d = S.per / n; ctx.fillStyle = c.second; for (let j = 0, y = 392; y > 306; j++, y -= d * .866) { const r = d * .6 * clamp((y - 306) / 80, 0, 1); for (let i = -1; i <= n + 1; i++) { ctx.beginPath(); ctx.arc(S.x0 + (i + (j % 2 ? .5 : 0)) * d, y, r, 0, TAU); ctx.fill(); } } } },

    net: { name: "Net", shirt(ctx, S, c, part) {
      const torso = part === "torso", tape = torso ? 540 : 340, end = torso ? 730 : 388, n = torso ? 44 : 28, d = S.per / n;
      ctx.fillStyle = c.second; ctx.fillRect(0, tape, S.w, end - tape); { const g = ctx.createLinearGradient(0, tape, 0, end); g.addColorStop(0, "rgba(0,0,14,.30)"); g.addColorStop(1, "rgba(0,0,14,.05)"); ctx.fillStyle = g; ctx.fillRect(0, tape, S.w, end - tape); }
      ctx.strokeStyle = glass(c.trim, .62); ctx.lineWidth = 1.7; ctx.beginPath(); for (let i = -1; i <= n + 1; i++) { ctx.moveTo(S.x0 + i * d, tape); ctx.lineTo(S.x0 + i * d, end); } for (let y = tape + d; y < end; y += d) { ctx.moveTo(0, y); ctx.lineTo(S.w, y); } ctx.stroke();
      box(ctx, c.trim, 0, tape - (torso ? 11 : 5), S.w, torso ? 22 : 10); box(ctx, c.trim, 0, end - 3, S.w, 6);
      if (torso) for (const side of [S.left, S.right]) for (let y = 300, i = 0; y < end; y += 26, i++) box(ctx, i % 2 ? c.trim : c.second, side - 5, y, 10, 26); // (the antennas)
    }, shorts(ctx, S, c, part) { const o = outer(part); for (let y = 236, i = 0; y < 386; y += 25, i++) box(ctx, i % 2 ? c.trim : c.second, o - 5, y, 10, 25); } },

    classic: { name: "Classic", shirt(ctx, S, c, part) {
      if (part !== "torso") { box(ctx, c.second, 0, 0, S.w, 660); return; }
      ctx.fillStyle = c.second; for (const side of [S.left, S.right]) { ctx.beginPath(); ctx.moveTo(side - 34, 760); ctx.quadraticCurveTo(side - 10, 520, side - 40, 278); ctx.lineTo(side + 40, 278); ctx.quadraticCurveTo(side + 10, 520, side + 34, 760); ctx.fill(); }
      ctx.strokeStyle = c.trim; ctx.lineWidth = 3; for (const side of [S.left, S.right]) for (const m of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side + m * 34, 760); ctx.quadraticCurveTo(side + m * 10, 520, side + m * 40, 278); ctx.stroke(); }
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, c.second, o - 15, 236, 30, 150); for (const m of [-1, 1]) box(ctx, c.trim, o + m * 15 - 1.5, 236, 3, 150); } },
  };

  // ---- one blank picture: the cloth, then what a tailor adds, then the logos
  const ends = part => (part === "torso" ? 764 : part.length === 3 ? WRIST : part[1] === "a" ? SLEEVE : SHORTS);
  function cloth(part, design, c) {
    const S = shape(part), out = canvas(S.w, S.h), ctx = out.getContext("2d"), D = DESIGNS[design] || DESIGNS.contour, cut = D.cut || {}, edge = key => (cut[key] === "main" ? deep(c.main, light(c.main) > .4 ? .035 : .09) : c[cut[key] || "trim"]), torso = part === "torso", leg = part[1] === "l" && !torso, end = ends(part), cap = S.cap;
    ctx.save(); ctx.beginPath(); ctx.rect(0, cap[1] - 5, cap[0] + cap[2] + 4, S.top - cap[1] + 8); ctx.rect(0, S.top - 2, S.w, end - S.top + 2); ctx.clip();
    box(ctx, leg ? c.shorts : c.main, 0, 0, S.w, S.h); ctx.save(); (leg ? D.shorts : D.shirt)(ctx, S, c, part); ctx.restore();
    // light and shade that belong to the cloth: darker under the arms and between the legs, a soft fold here and there
    const g = ctx.createLinearGradient(S.x0, 0, S.x0 + S.per, 0), n = 32; for (let i = 0; i <= n; i++) { const a = turn(S, S.x0 + (i / n) * S.per); g.addColorStop(i / n, `rgba(0,0,12,${.13 * (1 - Math.abs(Math.cos(a))) ** 1.5})`); } ctx.fillStyle = g; ctx.fillRect(0, S.top, S.w, end - S.top);
    if (torso) { ctx.fillStyle = "rgba(0,0,14,.13)"; for (const s of [S.left, S.right]) { ctx.fillRect(s - 1, S.top, 2, 470); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(s + 1, S.top, 1.5, 470); ctx.fillStyle = "rgba(0,0,14,.13)"; } }
    ctx.restore();
    const stitch = (y, x0 = 0, x1 = S.w) => { ctx.save(); ctx.setLineDash([4, 3]); ctx.lineWidth = 1.1; ctx.strokeStyle = "rgba(0,0,14,.26)"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.13)"; ctx.beginPath(); ctx.moveTo(x0, y + 1.3); ctx.lineTo(x1, y + 1.3); ctx.stroke(); ctx.restore(); };
    if (torso) {
      box(ctx, deep(c.main, .18), 0, HEM - 13, S.w, 1); stitch(HEM - 11); stitch(HEM - 7);
      box(ctx, c.shorts, 0, HEM, S.w, 24); box(ctx, "rgba(0,0,10,.35)", 0, HEM, S.w, 3); // (the shorts under the shirt's hem)
      box(ctx, c.shorts, 0, 756, cap[2] + 8, 250);
      const neck = new Path2D(NECK), wide = cut.thin ? 12 : 23; ctx.save(); ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(0,0,14,.22)"; ctx.lineWidth = wide + 4; ctx.stroke(neck); ctx.strokeStyle = edge("collar"); ctx.lineWidth = wide; ctx.stroke(neck); ctx.strokeStyle = "rgba(0,0,14,.13)"; ctx.lineWidth = 1; if (!cut.thin) { ctx.save(); ctx.translate(0, 5); ctx.stroke(neck); ctx.restore(); }
      ctx.globalCompositeOperation = "destination-out"; ctx.fill(neck); ctx.restore();
    } else if (leg) { stitch(end - 11); stitch(end - 7); box(ctx, "rgba(0,0,10,.18)", 0, end - 1.5, S.w, 1.5); }
    else { const h = part.length === 3 ? 18 : 20; box(ctx, edge("cuff"), 0, end - h, S.w, h); box(ctx, "rgba(0,0,14,.22)", 0, end - h - 1.5, S.w, 1.5); ctx.fillStyle = "rgba(0,0,14,.05)"; for (let x = 0; x < S.w; x += 4) ctx.fillRect(x, end - h, 2, h); }
    ctx.save(); ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = ctx.createPattern(knit(), "repeat"); ctx.fillRect(0, 0, S.w, S.h); ctx.restore();
    return out;
  }

  // ---- things placed on it
  const MARKS = {}; const FONT = "800 100px 'Work Sans', system-ui, sans-serif"; const setMark = (name, d, [x, y, w, h]) => { MARKS[name] = { path: new Path2D(d), x, y, w, h }; }; // (a maker's logo: a shape and the box round it)
  const ruler = canvas(4, 4).getContext("2d");
  const ratio = (item, pics) => { // height for a width of 1
    if (item.mark) { const m = MARKS[item.mark]; return m ? m.h / m.w : 1; } if (item.text !== undefined) { ruler.font = FONT; return 78 / Math.max(20, ruler.measureText(item.text || " ").width); }
    const i = pics[item.pic]?.image; return i ? i.height / i.width : 1;
  };
  function stamp(ctx, item, pics, ink, w) {
    const h = w * ratio(item, pics);
    if (item.mark) { const m = MARKS[item.mark]; if (!m) return; ctx.save(); ctx.scale(w / m.w, w / m.w); ctx.translate(-m.x - m.w / 2, -m.y - m.h / 2); ctx.fillStyle = item.color || ink; ctx.fill(m.path); ctx.restore(); }
    else if (item.text !== undefined) { ctx.save(); const k = h / 78; ctx.scale(k, k); ctx.font = FONT; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = item.color || ink; ctx.fillText(item.text, 0, 35); ctx.restore(); }
    else { const p = pics[item.pic]; if (!p?.image) return; if (!item.flat) { ctx.drawImage(p.image, -w / 2, -h / 2, w, h); return; } const c = canvas(p.image.width, p.image.height), x = c.getContext("2d"); x.drawImage(p.image, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = item.color || ink; x.fillRect(0, 0, c.width, c.height); ctx.drawImage(c, -w / 2, -h / 2, w, h); }
  }
  function inkUnder(base, i, colors) {
    const h = i.w * ratio(i, []), d = base.getContext("2d", { willReadFrequently: true }).getImageData(Math.round(i.x - i.w / 2), Math.round(i.y - h / 2), Math.round(i.w), Math.round(h)).data, sum = [0, 0, 0]; let n = 0; for (let q = 0; q < d.length; q += 16) if (d[q + 3] > 200) { n++; for (let k = 0; k < 3; k++) sum[k] += d[q + k]; } if (!n) return colors.ink;
    const cloth = hex(sum.map(v => v / n)), best = [colors.ink, colors.trim, "#f7f9fd", "#0c0c35"]; return best.find(k => contrast(k, cloth) >= 3) || best.sort((a, b) => contrast(b, cloth) - contrast(a, cloth))[0];
  }
  const same = (part, other) => part.slice(0, 2) === other.slice(0, 2); // (a logo on the short sleeve is on the long one too)
  function place(ctx, part, look) {
    const S = shape(part), mine = look.items.filter(i => same(part, i.part)); if (!mine.length) return;
    const over = canvas(S.w, S.h), x = over.getContext("2d"); x.imageSmoothingQuality = "high";
    for (const i of mine) for (const round of [-S.per, 0, S.per]) { x.save(); x.translate(i.x + round, i.y); x.rotate((i.turn || 0) * Math.PI / 180); stamp(x, i.mark ? { ...i, color: inkUnder(ctx.canvas, i, look.colors) } : i, look.pics, look.colors.ink, i.w); x.restore(); }
    x.globalCompositeOperation = "destination-in"; x.drawImage(ctx.canvas, 0, 0); ctx.drawImage(over, 0, 0); // (only where there's cloth)
  }
  const kept = new Map(); // the last cloths, so moving a logo doesn't draw the whole kit again
  function paint(part, look) {
    const key = [part, look.design, ...["main", "second", "trim", "shorts"].map(k => look.colors[k])].join(); let base = kept.get(key);
    if (!base) { base = cloth(part, look.design, look.colors); kept.set(key, base); if (kept.size > 60) kept.delete(kept.keys().next().value); }
    const S = shape(part), out = canvas(S.w, S.h), ctx = out.getContext("2d"); ctx.drawImage(base, 0, 0); place(ctx, part, look); return out;
  }

  // ---- the undershirt, as the game draws it (Character.KitPrint): the sleeve's main colour under the sleeve's own cloth, down to the wrist
  const pixels = c => c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, c.width, c.height);
  function mainColour(d, w, h, from, to) { const found = {}; let best = null; for (let y = Math.round(from * h); y <= Math.round(to * h); y += 4) for (let x = 0; x <= w * .95; x += 4) { const i = (y * w + x) * 4; if (d[i + 3] !== 255) continue; const k = (d[i] / 20 | 0) * 10000 + (d[i + 1] / 20 | 0) * 100 + (d[i + 2] / 20 | 0), e = found[k] ??= [0, 0, 0, 0]; e[0]++; for (let q = 0; q < 3; q++) e[q + 1] += d[i + q]; if (!best || e[0] > best[0]) best = e; } return best && best.slice(1).map(v => v / best[0]); }
  function under(sleeve) {
    const { width: w, height: h } = sleeve, p = pixels(sleeve), d = p.data, c = mainColour(d, w, h, .235, .42) || [255, 255, 255], dark = .3 * c[0] + .59 * c[1] + .11 * c[2] < 120, wrist = Math.floor(.627 * h), hem = new Float32Array(w).fill(-14), out = canvas(w, h);
    for (let y = 0; y < wrist; y++) { const seam = Math.abs(y - (wrist - 22)) <= 1 ? (dark ? 1.35 : .8) : 1; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = d[i + 3]; if (a === 255) { hem[x] = y; continue; } const l = (1 + .018 * Math.sin((x + 1) * 1.9)) * seam * (1 - .2 * Math.max(1 - (y - hem[x]) / 14, 0)), s = a / 255; for (let q = 0; q < 3; q++) d[i + q] = Math.round(d[i + q] * s + Math.min(c[q] * l, 255) * (1 - s)); d[i + 3] = 255; } }
    out.getContext("2d").putImageData(p, 0, 0); return out;
  }
  // which loose pieces a picture suits, by the game's own rule (Character.JerseyShell, CUTS): { Shirt, Sleeve, Shorts }
  const CUTS = { Shirt: { rows: [.285, .70], not: [.10, .24, .10, .315], open: [.135, .205, .14, .27] }, Sleeve: { rows: [.245, .395], ends: .415 }, Shorts: { rows: [.245, .350], ends: .388 } };
  function suits(c) {
    const { width: w, height: h } = c, d = pixels(c).data, drawn = (from, to, l = .02, r = .97, not) => { let n = 0, hit = 0; for (let y = Math.round(from * h); y < Math.round(to * h); y += 3) for (let x = Math.round(w * l); x <= Math.round(w * r); x += 3) { if (not && x > not[0] * w && x < not[1] * w && y > not[2] * h && y < not[3] * h) continue; n++; if (d[(y * w + x) * 4 + 3] > 8) hit++; } return n ? hit / n : 0; };
    return Object.fromEntries(Object.entries(CUTS).map(([k, q]) => [k, drawn(...q.rows, .02, .97, q.not) >= .98 && (!q.ends || drawn(q.ends, .45) <= .03) && (!q.open || drawn(q.open[2], q.open[3], q.open[0], q.open[1]) <= .03)]));
  }

  // ---- the name and the numbers, as KitPrint puts them on (its PLACES, its rules for long names)
  let GLYPHS = {}; const setGlyphs = g => { GLYPHS = g; };
  const PLACES = { torso: [["n", 120.5, 408, 84, 6, 150], ["name", 470.5, 328, 30, 3.8, 176], ["n", 470.5, 371, 140, 10, 190]], rl: [["n", 140.5, 321, 41, 3, 46]] };
  function words(ctx, part, who, ink) {
    for (const [what, mid, top, tall, gap, most] of PLACES[part] || []) {
      const cells = [...String(who[what] ?? "").toUpperCase()].map(ch => (ch === "_" ? { w: 30, h: 76, polys: [[[0, 65], [30, 65], [30, 76], [0, 76]]] } : GLYPHS[ch])).filter(Boolean); if (!cells.length) continue;
      const wide = cells.reduce((s, g) => s + g.w * tall / g.h + gap, -gap), narrow = Math.min(most / wide, 1), high = tall * Math.max(narrow, .72); let x = mid - wide * narrow / 2; const y = top + (tall - high) / 2;
      ctx.fillStyle = ink; for (const g of cells) { const kx = tall / g.h * narrow, ky = high / g.h; ctx.beginPath(); for (const poly of g.polys) { poly.forEach(([a, b], i) => ctx[i ? "lineTo" : "moveTo"](x + a * kx, y + b * ky)); ctx.closePath(); } ctx.fill("evenodd"); x += g.w * kx + gap * narrow; }
    }
  }
  // where the game prints (two figures wide), to say when a logo is in the way
  const KEEP = { torso: [["the number on the chest", 78, 402, 163, 500], ["the name", 380, 324, 561, 361], ["the number on the back", 402, 368, 539, 514]], rl: [["the number on the shorts", 116, 317, 165, 366]] };
  function clash(item, pics) {
    const S = shape(item.part), a = (item.turn || 0) * Math.PI / 180, w = item.w, h = w * ratio(item, pics), bw = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2, bh = (Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a))) / 2;
    for (const [what, x0, y0, x1, y1] of KEEP[item.part.slice(0, 2) === "to" ? "torso" : item.part] || []) for (const r of [-S.per, 0, S.per]) { const ox = Math.min(x1, item.x + r + bw) - Math.max(x0, item.x + r - bw), oy = Math.min(y1, item.y + bh) - Math.max(y0, item.y - bh); if (ox > 3 && oy > 3) return what; }
    return null;
  }
  const tools = { hash, noise, smooth, clamp, lerp, glass, deep, pale, mix, light, contrast, sheet, box, wave, outer, canvas, TAU };
  return { tools, DESIGNS, TORSO, LIMB, shape, ends, paint, under, suits, words, stamp, clash, ratio, setMark, setGlyphs, MARKS, contrast, light, mix, canvas };
})();
