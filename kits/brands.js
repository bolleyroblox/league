// The other made-up brands' shirts (2027-01-01, the user: "lets add more brands into the jersey maker", "u sure these are based on the real thing?"): each is
// drawn after a real shirt of its real brand (named over it), with our own hand: other proportions, no crests, no copied pictures. At the end: Bolley's own.
// Every pattern works in any colours. The tools are in hand.js, where things are on the pictures at the top of macora.js.
Object.assign(Kit.DESIGNS, (() => {
  const { hash, noise, smooth, clamp, lerp, glass, deep, pale, mix, light, contrast, sheet, box, wave, outer, canvas, TAU, F, B, SIDES, TOP, arm, end, out, ahead, shape, both, round, stripe, tone, ribbon, blade, flanks, seam, rgb, pixels, blend, poured, facets, centre } = Kit.tools;

  return {
    // ---- ERRELA, after Errea's
    // Curtis, a team shirt: dark flanks, and two lines that come down from the collar and go on round the sleeve
    levante: { cut: { collar: "second", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const s = out(S, part); for (const [d, w] of [[0, 7], [12, 3]]) { ctx.strokeStyle = c.trim; ctx.lineWidth = w; wave(ctx, S.w, x => 326 + d + 15 * s(x)); } return; }
      for (const x of SIDES) { ctx.fillStyle = c.second; ctx.beginPath(); ctx.moveTo(x - 9, TOP - 4); ctx.bezierCurveTo(x - 12, 430, x - 64, 500, x - 34, 764); ctx.lineTo(x + 34, 764); ctx.bezierCurveTo(x + 64, 500, x + 12, 430, x + 9, TOP - 4); ctx.fill(); }
      both(ctx, F, () => { ctx.strokeStyle = c.trim; for (const [d, w] of [[0, 7], [12, 3]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(44, 268 + d); ctx.quadraticCurveTo(78, 330 + d, 124, 352 + d); ctx.stroke(); } });
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.fillStyle = c.trim; ctx.beginPath(); ctx.moveTo(o - 2, 236); ctx.bezierCurveTo(o + 4, 300, o - 10, 340, o - 34, 384); ctx.lineTo(o - 22, 384); ctx.bezierCurveTo(o + 2, 340, o + 12, 300, o + 6, 236); ctx.fill(); } },

    // Trentino's light blue one of 2025/26: the firs of the valley, tone on tone
    pineta: { cut: { collar: "trim", cuff: "trim" }, shirt(ctx, S, c, part) {
      const a = arm(part), to = a ? end(part) : 764, rows = a ? [[.45, to - 46, 62, 15], [1, to - 14, 50, 19]] : [[.28, 600, 190, 9], [.52, 664, 168, 11], [.78, 716, 140, 13], [1, 764, 112, 16]];
      const fir = (x, y, h) => { ctx.beginPath(); ctx.moveTo(x, y - h); for (const m of [1, -1]) { const pts = []; for (let i = 1; i <= 6; i++) { const t = i / 6, w = h * .24 * t ** .8; pts.push([x + m * w, y - h + h * .92 * t], [x + m * w * .52, y - h + h * .92 * t - h * .035]); } (m > 0 ? pts : pts.reverse()).forEach(p => ctx.lineTo(...p)); if (m > 0) { ctx.lineTo(x + h * .03, y - h * .1); ctx.lineTo(x + h * .03, y); ctx.lineTo(x - h * .03, y); ctx.lineTo(x - h * .03, y - h * .1); } } ctx.closePath(); ctx.fill(); };
      rows.forEach(([k, y, h, n], r) => { ctx.fillStyle = mix(c.main, tone(c), k); ctx.fillRect(0, y - h * .16, S.w, 400); round(ctx, S, () => { for (let i = 0; i < n; i++) fir(S.x0 + (i + .2 + .6 * hash(i, r, 60)) * S.per / n, y, h * (.72 + .5 * hash(i, r, 61))); }); });
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const [x, h] of [[-22, 60], [0, 92], [21, 70]]) shape(ctx, mix(c.shorts, c.main, .7), [[o + x, 386 - h], [o + x + h * .26, 388], [o + x - h * .26, 388]]); } },

    // France's third shirt: fine lines that blow over one shoulder and come back at the hip
    onda: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const line = tone(c, .3), one = (x, i, n, y) => { x.lineWidth = .7 + 2.3 * Math.sin((i + .5) / n * Math.PI) ** 1.5; x.strokeStyle = line; wave(x, S.w, y); };
      if (arm(part)) { const s = ahead(S); for (let i = 0; i < 20; i++) one(ctx, i, 20, x => 236 + i * 7.6 + 12 * Math.sin(x / 31 + i * .16) - 16 * s(x)); return; }
      sheet(ctx, S, x => { for (let i = 0; i < 30; i++) one(x, i, 30, q => 250 + i * 7 + 17 * Math.sin((q - 40) / 34 + i * .13) + (q - 20) * .5); }, x => { const g = x.createLinearGradient(3, 0, 237, 0); g.addColorStop(0, "#000"); g.addColorStop(.42, "rgba(0,0,0,.85)"); g.addColorStop(.85, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 237, 800); });
      sheet(ctx, S, x => { for (let i = 0; i < 26; i++) one(x, i, 26, q => 560 + i * 7.4 + 15 * Math.sin(q / 36 + i * .15) - (q - 130) * .55); }, x => { const g = x.createLinearGradient(96, 0, 400, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(.5, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, S.w, 800); });
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.save(); ctx.beginPath(); ctx.rect(o - 30, 236, 60, 150); ctx.clip(); ctx.strokeStyle = tone(c, .3); for (let i = 0; i < 12; i++) { ctx.lineWidth = .7 + 1.9 * (i / 12); wave(ctx, S.w, x => 272 + i * 9.4 + 7 * Math.sin(x / 16 + i * .2)); } ctx.restore(); } },

    // France 2026: painted like the Impressionists did, stroke next to stroke
    pennello: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), q = tone(c, .3), tones = [deep(c.main, .35), mix(c.main, q, .3), mix(c.main, q, .55), q, pale(q, .28)], n = a ? 420 : 1150, top = a ? 232 : 270, tall = (a ? end(part) : 760) - top; ctx.lineCap = "round";
      for (let i = 0; i < n; i++) { const x = S.x0 + hash(i, 1, 101) * S.per, y = top + hash(i, 2, 101) * tall, f = ahead(S)(x), warm = noise(((x - S.x0) / S.per) * 6, y / 95, 6, 102), k = hash(i, 3, 101) * .55 + noise(((x - S.x0) / S.per) * 9, y / 46, 9, 103) * .7, color = warm > .62 && Math.abs(f) < .96 && hash(i, 4, 101) > .35 ? mix(c.trim, c.main, .2 + .4 * hash(i, 5, 101)) : tones[Math.min(4, Math.floor(k * 4.3))], l = 15 + 26 * hash(i, 6, 101), t = .42 * Math.sin(x / 52 + y / 74) + .5 * (hash(i, 7, 101) - .5);
        for (let h = -3; h <= 3; h++) { if (hash(i, h + 9, 104) < .14) continue; ctx.strokeStyle = glass(color, .5 + .4 * hash(i, h + 9, 105)); ctx.lineWidth = 1 + 1.1 * hash(i, h + 9, 106); const dx = Math.cos(t), dy = Math.sin(t), ox = -dy * h * 1.7, oy = dx * h * 1.7, e = l * (.75 + .5 * hash(i, h + 9, 107)); for (const r of x < 60 ? [0, S.per] : x > S.per - 60 ? [0, -S.per] : [0]) { ctx.beginPath(); ctx.moveTo(x + r + ox - dx * e / 2, y + oy - dy * e / 2); ctx.quadraticCurveTo(x + r + ox + dy * 4, y + oy - dx * 4, x + r + ox + dx * e / 2, y + oy + dy * e / 2); ctx.stroke(); } } }
      if (!a) for (const x of SIDES) box(ctx, c.trim, x - 2, TOP, 4, 480);
    }, shorts: stripe(7, "trim") },

    // ---- MIZORA, after Mizuno's
    // Japan's women 2026: see-through bands like flames, one over the other, and a fine line over the chest
    homura: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), q = tone(c, .3), band = (x, y, l, w, t, k) => { const dx = Math.cos(t), dy = -Math.sin(t), g = ctx.createLinearGradient(x, y, x + dx * l, y + dy * l); g.addColorStop(0, glass(q, 0)); g.addColorStop(.3, glass(q, k)); g.addColorStop(.75, glass(q, k * .8)); g.addColorStop(1, glass(q, .04)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * l, y + dy * l); ctx.lineTo(x + dx * l + w * .5, y + dy * l + w * .95); ctx.lineTo(x + w, y + w * .25); ctx.fill(); };
      const T = 1.02, list = a ? [[-20, 420, 230, 46, T, .6], [70, 430, 210, 30, T, .45], [150, 430, 240, 56, T, .55], [250, 430, 220, 40, T, .6], [330, 430, 230, 52, T, .5], [60, 300, 150, 40, -.8, .3], [260, 290, 150, 44, -.8, .35]] : [[-60, 700, 420, 74, T, .55], [10, 770, 470, 60, T, .7], [84, 776, 380, 92, T, .5], [168, 770, 330, 48, T, .7], [-20, 560, 300, 54, T, .45], [20, 400, 230, 66, -.72, .34], [120, 300, 240, 50, -.72, .4], [-40, 560, 260, 60, -.72, .3], [250, 776, 420, 70, T, .5], [330, 770, 400, 46, T, .6], [400, 776, 430, 84, T, .42], [480, 770, 380, 54, T, .5], [560, 776, 420, 76, T, .55], [380, 420, 240, 60, -.72, .28], [520, 330, 220, 52, -.72, .3]];
      round(ctx, S, () => { for (const b of list) band(...b); });
      if (!a) { ctx.strokeStyle = c.trim; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-4, 344); ctx.lineTo(28, 338); ctx.lineTo(88, 296); ctx.stroke(); }
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const [x, k] of [[-30, .5], [-4, .8], [20, .6]]) shape(ctx, glass(tone(c, .3), k), [[o + x - 24, 388], [o + x + 16, 262], [o + x + 30, 262], [o + x + 6, 388]]); } },

    // the Netherlands': a wire net, tone on tone, that gets closer towards one hip, and dark flanks
    kumo: { cut: { collar: "second", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), line = light(c.main) > .08 ? mix(c.main, "#7a0410", .5) : pale(c.main, .26), near = (x, y) => (a ? smooth(150, 20, Math.hypot(x - S.front, (y - 300) * 1.2)) * .7 : smooth(250, 40, Math.hypot((x - 176) * 1.25, y - 610)) + .55 * smooth(190, 20, Math.hypot(x - 600, y - 640))); ctx.lineJoin = "round";
      for (const [nx, rows, seed, w] of a ? [[13, 9, 110, 1.3]] : [[15, 11, 110, 1.9], [23, 16, 116, 1.1]]) facets(S, nx, a ? 226 : 300, rows, .86, seed, (t, k) => { const [x, y] = centre(t), v = near(x, y) * (.55 + .6 * k); if (v < .1) return; if (k > .8) shape(ctx, glass(line, .34 * v), t); ctx.strokeStyle = glass(line, Math.min(1, v * 1.25)); ctx.lineWidth = w; ctx.beginPath(); t.forEach(([p, q], i) => ctx[i ? "lineTo" : "moveTo"](p, q)); ctx.closePath(); ctx.stroke(); });
      if (!a) { const edge = y => 117 - 15 * smooth(300, 560, y); flanks(ctx, c.second, edge); seam(ctx, c.trim, edge, 2); }
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, c.main, o - 15, 236, 30, 150); } },

    // ---- ADIMAR, after adidas'
    // China 2026: dark flanks, and out of them golden blades that cut into the front
    drache: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const cutIn = (x0, y0, x1, y1, w) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, c.second); g.addColorStop(.5, c.second); g.addColorStop(1, glass(c.second, 0)); shape(ctx, g, [[x0, y0 - w / 2], [lerp(x0, x1, .55), lerp(y0, y1, .5) - w * .34], [x1, y1], [lerp(x0, x1, .55), lerp(y0, y1, .5) + w * .3], [x0, y0 + w / 2]]); };
      if (arm(part)) { const o = outer(part), to = end(part) - 20; ctx.fillStyle = deep(c.main, .2); ctx.fillRect(0, to - 44, S.w, 90); round(ctx, S, () => { for (const m of [1, -1]) for (let i = 0; i < 4; i++) cutIn(o + m * 2, to - 6 - i * 13, o + m * (92 - i * 15), to - 18 - i * 15, 15 - i * 2); }); return; }
      const edge = y => (y < 560 ? lerp(104, 78, smooth(300, 560, y)) : lerp(78, 92, smooth(560, 742, y))); flanks(ctx, deep(c.main, .22), edge, 330);
      for (const mid of [F, B]) both(ctx, mid, () => {
        for (let i = 0; i < 7; i++) { const y = 762 - i * 23, l = [88, 66, 78, 48, 58, 34, 26][i]; cutIn(182, y + 10, 128 - l * (mid === B ? .5 : 1), y - 22, 50 - i * 5); } for (const [y, l, w] of [[588, 54, 17], [548, 34, 11], [512, 46, 12], [470, 26, 8], [436, 32, 7]]) cutIn(edge(y) + 1, y, edge(y) + l, y - l * .95, w);
        const line = []; for (let y = 400; y <= 690; y += 29) line.push([edge(y), y]); ribbon(ctx, c.second, line, [0, 4, 6, 7, 5, 0]); ctx.strokeStyle = c.second; ctx.lineWidth = 4; if (mid === F) { ctx.beginPath(); ctx.moveTo(46, 284); ctx.lineTo(98, 322); ctx.stroke(); } });
    }, shorts(ctx, S, c, part) { const o = outer(part); for (let i = 0; i < 4; i++) ribbon(ctx, c.second, [[o - 30 + i * 8, 388 - i * 4], [o - 6 + i * 6, 356 - i * 22], [o + 34 - i * 2, 330 - i * 26]], [15, 10, 0]); } },

    // their custom volleyball shirt: the lower half in another colour, and a slanted edge that breaks up into dots
    raster: { cut: { collar: "second", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; ctx.save(); ctx.beginPath(); ctx.rect(3.6, 270, 233.4, 500); ctx.clip(); const edge = x => 560 - (x - F) * .46; shape(ctx, c.second, [[0, edge(0) + 66], [240, edge(240) + 66], [240, 770], [0, 770]]);
      ctx.fillStyle = c.second; ctx.beginPath(); for (let y = 380; y < 742; y += 3.1) for (let x = 2; x < 240; x += 3.1) { const t = (y - edge(x)) / 66, i = Math.round(x / 3.1), j = Math.round(y / 3.1); if (t > 1.05 || t < -1.25) continue; const p = .5 + t * .46 + .5 * (noise(x / 17, y / 15, 999, 120) - .5); if (hash(i, j, 121) < p * p) { const r = .9 + 1.5 * clamp(p, 0, 1) * hash(i, j, 122); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); } } ctx.fill(); ctx.restore();
    }, shorts: stripe(9) },

    // Tabela, a team shirt: plain, with the three blades on the sleeves and a fine line down each side
    linie: { cut: { collar: "trim", cuff: "main", thin: true }, shirt(ctx, S, c, part) {
      if (arm(part)) { const o = outer(part), to = end(part) - 30; for (const i of [-1, 0, 1]) { box(ctx, c.second, 0, 122.8 + i * 30 - 10.5, 118, 21); blade(ctx, c.second, o + (part[0] === "r" ? 1 : -1) * i * 14.3, 230, to - (i + 1) * 17, 10); } return; }
      for (const i of [-1, 0, 1]) box(ctx, c.second, 0, 158 + i * 31.3 - 11, 245, 22); seam(ctx, c.second, y => 112 - 9 * smooth(330, 520, y) + 15 * smooth(600, 742, y), 3.4, 322); for (const mid of [F, B]) both(ctx, mid, () => shape(ctx, c.second, [[118, 676], [118, 744], [104, 744]]));
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const i of [-1, 0, 1]) blade(ctx, c.second, o + i * 14.3, 236, 366 - (i + 1) * 15, 10); } },

    // ---- ASIKO (the name isn't picked yet), after Asics'
    // Japan's men 2026: gusts of dots over the front panel, the sides plain
    kaze: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), M = rgb(c.main), D = rgb(tone(c, .25)), L = rgb(c.trim), edge = y => 108 - 20 * smooth(300, 742, y);
      const gust = (x, y, seed) => { const p = (x * .86 - y * .51) / 74, q = (x * .51 + y * .86) / 15; return noise(p + 40, q + 60, 999, seed) * .62 + noise(p * 2.3 + 20, q * 2.1 + 50, 999, seed + 1) * .38; };
      const paint = (x, y) => { const d = gust(x, y, 130), l = gust(x + 70, y + 9, 134), dark = smooth(.5, .56, d), bright = smooth(.57, .74, l), dot = (Math.round(x / 2) + Math.round(y / 2)) % 2 === 0 ? 1 : bright > .75 ? .75 : 0; const f = ahead(S)(x) > 0, u = Math.abs(x - (f ? F : B)), calm = smooth(f ? 40 : 76, f ? 66 : 104, u) + smooth(f ? 512 : 520, f ? 548 : 560, y) + smooth(f ? 392 : 322, f ? 366 : 296, y); return [...blend(blend(M, D, dark), L, bright * dot * .9 * Math.min(1, calm)), 1]; };
      if (a) { pixels(ctx, [0, 236, S.w, 300], (x, y) => { const d = smooth(.56, .62, gust(x, y, 138)) * smooth(300, 240, y); return [...D, d * .8]; }); box(ctx, c.trim, 0, end(part) - 26, S.w, 4); return; }
      for (const [mid, k] of [[F, 1], [B, .55]]) { ctx.save(); ctx.beginPath(); for (const m of [1, -1]) for (let y = m > 0 ? 274 : 766; m > 0 ? y <= 766 : y >= 274; y += m * 12) ctx.lineTo(mid + m * edge(y), y); ctx.clip(); ctx.globalAlpha = k; pixels(ctx, [mid - 118, 274, mid + 118, 766], paint); ctx.restore(); } seam(ctx, deep(c.main, .4), edge, 1.4, 300);
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, tone(c, .25), o - 13, 236, 26, 150); for (const m of [-1, 1]) box(ctx, c.trim, o + m * 14 - 1, 236, 2, 150); } },

    // Japan's men 2025: bright at the shoulders, dark at the hem, and ink strokes all over it
    sumi: { cut: { collar: "trim", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), M = rgb(c.main), D = rgb(tone(c, .3)), K = rgb(deep(tone(c, .3), .38)), n = a ? 5 : 8, seed = a ? 146 : 140, top = a ? 232 : 272, tall = a ? 180 : 480;
      pixels(ctx, [0, top, S.w, (a ? end(part) : 766)], (x, y) => { const u = ((x - S.x0) / S.per) * n, t = clamp((y - top) / tall, 0, 1), bend = noise(u * 1.5 + 2, y / 74, 999, seed), hair = noise(x / 52 + 9, (y + x * .2) / 2.6, 999, seed + 3) - .5, s = noise(u * .8 + bend * 2.1 + 30, y / 104 + bend * 1.3, 999, seed + 1) + hair * .17, s2 = noise(u * 1.1 + bend * 1.6 + 70, y / 84 + bend + 9, 999, seed + 5) + hair * .2; return [...blend(blend(M, D, t * .85), K, .62 * smooth(.6, .612, s) + .3 * smooth(.63, .642, s2)), 1]; }, 1.5);
      if (a) box(ctx, c.trim, 0, end(part) - 27, S.w, 4);
    }, shorts: stripe(6, "trim") },

    // ---- NIKOVA (the name isn't picked yet), after Nike's football shirts: they show no volleyball ones
    // Barcelona's away shirt 2026/27: fine ribs, and a colour that comes up from the hem
    dusk: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part); if (!a) { const g = ctx.createLinearGradient(0, 430, 0, 744); g.addColorStop(0, glass(c.second, 0)); g.addColorStop(.55, glass(c.second, .55)); g.addColorStop(1, c.second); ctx.fillStyle = g; ctx.fillRect(0, 430, S.w, 330); }
      for (let x = S.x0; x < S.x0 + S.per; x += 4.4) { ctx.fillStyle = "rgba(255,255,255,.085)"; ctx.fillRect(x, a ? 236 : TOP, 1.5, 480); ctx.fillStyle = "rgba(0,0,12,.24)"; ctx.fillRect(x + 1.5, a ? 236 : TOP, 1.2, 480); }
      if (a) { box(ctx, c.trim, 0, end(part) - 23, S.w, 2.6); return; } for (const x of SIDES) box(ctx, c.trim, x - 1.3, TOP, 2.6, 480);
    }, shorts: stripe(4, "trim") },

    // a club's home shirt: two halves, a fine line between them, the sleeves the other way round
    halves: { cut: { collar: "trim", cuff: "trim", thin: true }, shirt(ctx, S, c, part) {
      if (arm(part)) { if (part[0] === "r") box(ctx, c.second, 0, 0, S.w, 660); return; } box(ctx, c.second, F, 30, 174.8, 740); box(ctx, c.second, 290, 30, 180.8, 740);
      for (const x of [F, B]) box(ctx, c.trim, x - 1.6, 30, 3.2, 740); for (let y = 284; y < 742; y += 7) box(ctx, "rgba(0,0,14,.055)", 0, y, S.w, 3);
    }, shorts: stripe(8) },

    // the same club's away shirt: splinters that fly over it
    shard: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), n = a ? 46 : 150, top = a ? 240 : 284, tall = (a ? end(part) - 24 : 736) - top, f = ahead(S);
      for (let i = 0; i < n; i++) { const x = S.x0 + hash(i, 1, 150) * S.per, y = top + hash(i, 2, 150) * tall, u = Math.abs(x - (f(x) > 0 ? S.front : S.back)); if (!a && u < (f(x) > 0 ? 50 : 88) && y > (f(x) > 0 ? 388 : 314) && y < 522) continue; const t = hash(i, 3, 150) * TAU, l = 5 + 13 * hash(i, 4, 150) ** 1.4, w = l * (.28 + .3 * hash(i, 5, 150)), dx = Math.cos(t), dy = Math.sin(t), P = (p, q) => [x + dx * p - dy * q, y + dy * p + dx * q], k = hash(i, 6, 150); shape(ctx, k > .9 ? c.trim : mix(c.second, c.main, k > .55 ? .55 : k > .3 ? .2 : 0), [P(-l, 0), P(-l * .2, -w), P(l, w * .2), P(l * .1, w)]); }
    }, shorts(ctx, S, c, part) { const o = outer(part); for (let i = 0; i < 13; i++) { const x = o + (hash(i, 1, 151) - .5) * 44, y = 246 + i * 10.5, t = hash(i, 2, 151) * TAU, l = 4 + 7 * hash(i, 3, 151); shape(ctx, mix(c.second, c.shorts, .5 * hash(i, 4, 151)), [[x - l * Math.cos(t), y - l * Math.sin(t)], [x + 3 * Math.sin(t), y - 3 * Math.cos(t)], [x + l * Math.cos(t), y + l * Math.sin(t)], [x - 3 * Math.sin(t), y + 3 * Math.cos(t)]]); } } },

    // ---- NINERO, after Ninesquared's shirts for Modena, 2026/27
    // the yellow home shirt: poured marble with one bright vein, dark flanks
    marmo: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), M = rgb(c.main), P = rgb(pale(c.main, .5)), D = rgb(deep(c.main, .2)); pixels(ctx, [0, a ? 0 : 274, S.w, a ? end(part) : 766], (x, y) => { const f = poured(x, y, a ? 164 : 160) * 9, g = Math.abs(f - Math.round(f)), wide = .5 + .5 * Math.sin(f * 2.1); return [...blend(blend(M, P, .55 * smooth(.45, 1, wide)), g < .12 ? (Math.round(f) % 2 ? P : D) : M, smooth(.12, .02, g) * .62), 1]; }, 1.5);
      if (a) return; const vein = [[152, 270], [166, 330], [150, 396], [172, 452], [180, 520], [158, 586], [150, 640], [172, 700], [168, 770]]; ribbon(ctx, c.trim, vein, [2, 5, 3, 7, 4, 8, 4, 9, 12]); ribbon(ctx, glass(c.trim, .6), vein.map(([x, y], i) => [x - 9 - 5 * Math.sin(i * 1.7), y]), [1, 2, 1, 2.5, 1, 2, 1, 3, 2]); flanks(ctx, c.second, y => 117 - 13 * smooth(330, 600, y), 300);
    }, shorts: stripe(10) },

    // the dark away shirt: one half flows, a bright vein holds it back
    lava: { cut: { collar: "trim", cuff: "trim" }, shirt(ctx, S, c, part) {
      const a = arm(part), M = rgb(c.main), Q = rgb(c.second), P = rgb(pale(c.second, .32)), vein = y => 156 + 15 * Math.sin(y / 47 + .6) + 8 * Math.sin(y / 19) + 20 * smooth(470, 300, y) - 20 * smooth(540, 740, y), flow = (x, y, s) => { const f = poured(x, y, s), g = Math.abs(f * 11 - Math.round(f * 11)); return blend(blend(M, Q, smooth(.24, .58, f)), P, smooth(.14, .02, g) * smooth(.34, .6, f) * .75); };
      if (a) { if (part[0] === "r") pixels(ctx, [0, 0, S.w, end(part)], (x, y) => [...flow(x, y, 174), .55]); return; }
      pixels(ctx, [0, 274, 240, 766], (x, y) => [...flow(x, y, 170), smooth(1, -3, x - vein(y))], 1.5); pixels(ctx, [354, 274, 588, 766], (x, y) => [...flow(x, y, 171), .6 * smooth(-60, -116, x - (B + 117))], 2);
      const P2 = []; for (let y = 268; y <= 770; y += 22) P2.push([vein(y), y]); ribbon(ctx, c.trim, P2, [3, 5, 3, 6, 4, 7, 5, 9, 16]); flanks(ctx, c.trim, y => 117 - 11 * smooth(330, 600, y), 300);
    }, shorts: stripe(10, "trim") },

    // the libero's: twigs up both sides of the chest
    foglia: { cut: { collar: "trim", cuff: "trim" }, shirt(ctx, S, c, part) {
      const a = arm(part), q = tone(c, .3), twig = (x, from, to, k, m) => { ctx.strokeStyle = glass(q, k); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, from); ctx.lineTo(x, to); ctx.stroke(); for (let y = from - 6, i = 0; y > to; y -= 12.5, i++) { const s = (i % 2 ? 1 : -1) * m, l = 13; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * l * .2, y - l * .85, x + s * l * .78, y - l * 1.05); ctx.quadraticCurveTo(x + s * l * .85, y - l * .2, x, y); ctx.fillStyle = glass(q, k * .3); ctx.fill(); ctx.stroke(); } };
      if (a) { for (let i = -1; i < 18; i++) twig(S.x0 + 12 + i * 24.5, end(part) - 22, 238, .6, 1); return; }
      for (const mid of [F, B]) both(ctx, mid, () => { [[110, .95], [86, .8], [62, .55], [38, .28]].forEach(([u, k]) => twig(u, 744, u < 60 ? (mid === B ? 540 : 520) : 282, mid === B && u < 90 ? k * .5 : k, 1)); }); flanks(ctx, c.trim, y => 117 - 9 * smooth(330, 600, y), 340);
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, c.trim, o - 4, 236, 8, 150); } },

    // ---- PUMARA, after Puma's
    // the German handball team's 2026 shirt: flanks that curve in from the hem, three fine lines round the sleeves
    costado: { cut: { collar: "second", cuff: "main", thin: true }, shirt(ctx, S, c, part) {
      if (arm(part)) { const to = end(part) - 19; for (const [i, k] of [c.second, c.trim, pale(c.trim, .45)].entries()) box(ctx, k, 0, to - 18 + i * 6, S.w, 6); return; }
      const edge = y => lerp(118, 74, smooth(330, 700, y) ** 1.25) + 2; flanks(ctx, c.second, edge, 300); seam(ctx, glass(c.main, .5), y => edge(y) + 5, 1.2, 340);
    }, shorts(ctx, S, c, part) { const o = outer(part); shape(ctx, c.second, [[o - 1, 244], [o + 24, 388], [o - 24, 388], [o + 1, 244]]); } },

    // Portugal's home shirt 2026: waves, tone on tone, that run out towards the hem
    marea: { cut: { collar: "trim", cuff: "trim" }, shirt(ctx, S, c, part) {
      const a = arm(part), q = tone(c, .2), from = a ? 242 : 284, rows = a ? 11 : 26, step = a ? 14.5 : 14.5, n = a ? 7 : 11, d = S.per / n; ctx.fillStyle = q;
      for (let j = 0; j < rows; j++) { const k = a ? .75 : 1 - j / rows, y = from + j * step, h = 7.5 * k ** .8; if (h < .6) continue; const line = x => { const p = (((x - S.x0) / d + j * .13) % 1 + 1) % 1; return 9 * (p < .62 ? Math.sin(p / .62 * Math.PI) : -.45 * Math.sin((p - .62) / .38 * Math.PI)); }; ctx.beginPath(); for (let x = -4; x <= S.w + 4; x += 2) ctx.lineTo(x, y - line(x)); for (let x = S.w + 4; x >= -4; x -= 2) ctx.lineTo(x, y - line(x) + h * (.55 + .45 * Math.cos(((x - S.x0) / d + j * .13) * TAU))); ctx.fill(); }
    }, shorts: stripe(8, "trim") },

    // Portugal's away shirt 2026: foam that comes to a point under the number
    espuma: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), Q = rgb(c.second), P = rgb(mix(c.second, c.main, .45)), foam = (x, y, s) => { const u = x / 30, v = y / 20, w = noise(u * .7, v * .7, 999, s), f = Math.abs(noise(u + 2.4 * w, v + 2 * w, 999, s + 1) - .5) * 2, g = Math.abs(noise(u * 2.3 + w, v * 2.5, 999, s + 2) - .5) * 2; return clamp(1.25 - (f * .75 + g * .55) * 1.9, 0, 1); };
      const mask = a ? (x, y) => smooth(372, 300, y) : (x, y) => { const f = ahead(S)(x), u = Math.abs(x - (f > 0 ? S.front : S.back)), tip = f > 0 ? 640 : 560; return smooth(0, 16, tip - u * 1.12 - y) * (f > 0 ? 1 : .55); };
      pixels(ctx, [0, a ? 0 : 274, S.w, a ? end(part) : 766], (x, y) => { const k = foam(x, y, a ? 184 : 180), m = mask(x, y); return [...blend(P, Q, smooth(.35, .8, k)), m * smooth(.12, .5, k) * .95]; }, 1.5);
    }, shorts(ctx, S, c, part) { const o = outer(part); for (let i = 0; i < 44; i++) { ctx.fillStyle = glass(c.second, .35 + .5 * hash(i, 1, 185)); ctx.beginPath(); ctx.ellipse(o + (hash(i, 2, 185) - .5) * 42, 242 + hash(i, 3, 185) * 138, 3 + 6 * hash(i, 4, 185), 1.5 + 3 * hash(i, 5, 185), -.5, 0, TAU); ctx.fill(); } } },

    // ---- LI-VERO, after Li-Ning's shirts for China's table tennis team, 2026
    // the sea blue one: a waisted front panel that turns from deep to shallow water, facet by facet
    hai: { cut: { collar: "second", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const s = out(S, part), Q = rgb(c.second); pixels(ctx, [0, 0, S.w, end(part)], (x, y) => [...Q, y < 236 ? 0 : .75 * smooth(.35, 1, s(x)) * smooth(236, 330, y)]); return; }
      const edge = y => 108 - 30 * smooth(290, 430, y) + 4 * smooth(430, 540, y) - 26 * smooth(560, 742, y); flanks(ctx, deep(c.main, .32), edge); ctx.save(); ctx.beginPath(); for (const m of [1, -1]) for (let y = m > 0 ? 274 : 766; m > 0 ? y <= 766 : y >= 274; y += m * 8) ctx.lineTo(F + m * edge(y), y); ctx.clip();
      facets(S, 30, 470, 15, .86, 190, (t, k) => { const y = centre(t)[1], v = clamp((y - 500) / 150 + (k - .5) * .7, 0, 1); if (v > 0) { const color = mix(c.main, c.second, v); shape(ctx, color, t); ctx.strokeStyle = color; ctx.lineWidth = .8; ctx.stroke(); } }); box(ctx, c.second, 0, 690, 240, 80); ctx.restore();
      for (const [w, k] of [[9, .18], [5, .35], [2.4, 1]]) seam(ctx, glass(pale(c.second, .3), k), edge, w, 284, [F]); ctx.strokeStyle = c.trim; ctx.lineWidth = 2; ctx.lineJoin = "miter"; for (const [x, y, t] of [[52, 420, -1.57], [178, 372, -1.2], [194, 430, 0], [60, 486, 3.1], [170, 510, .1], [84, 540, .8], [190, 548, -1.57]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(t); ctx.beginPath(); ctx.moveTo(-9, -5.5); ctx.lineTo(9, 0); ctx.lineTo(-9, 5.5); ctx.stroke(); ctx.restore(); }
    }, shorts(ctx, S, c, part) { const o = outer(part); shape(ctx, c.second, [[o - 2, 262], [o + 2, 262], [o + 26, 388], [o - 26, 388]]); } },

    // the porcelain green one: speckled cloth, and fine lines that bend over one shoulder like the edge of a mountain
    ci: { cut: { collar: "trim", cuff: "main", thin: true }, shirt(ctx, S, c, part) {
      const a = arm(part), top = a ? 236 : 276, tall = (a ? end(part) : 744) - top, n = a ? 620 : 1900; for (let i = 0; i < n; i++) { const x = S.x0 + hash(i, 1, 200) * S.per, y = top + hash(i, 2, 200) * tall, l = 6 + 20 * hash(i, 3, 200), up = hash(i, 4, 200) > .42; ctx.fillStyle = glass(up ? pale(c.main, .55) : tone(c, .25), .22 + .3 * hash(i, 5, 200)); ctx.beginPath(); ctx.ellipse(x, y, l / 2, .9 + 1.1 * hash(i, 6, 200), (hash(i, 7, 200) - .5) * .25, 0, TAU); ctx.fill(); }
      const lines = pts => { ctx.strokeStyle = glass(pale(c.main, .72), .85); ctx.lineWidth = 1.3; ctx.lineJoin = "miter"; for (let i = 0; i < 9; i++) { ctx.beginPath(); pts.forEach(([x, y, p, q], k) => ctx[k ? "lineTo" : "moveTo"](x + p * i * 5, y + q * i * 5)); ctx.stroke(); } };
      if (a) { if (part[0] === "l") lines([[112, 236, 1, 0], [150, 290, 1, -.4], [230, 300, .6, -1], [262, 352, 1, -.2], [330, 360, .5, -1]]); return; } lines([[240, 300, 0, 1], [214, 300, -.35, 1], [184, 342, -1, .35], [186, 388, -.9, .5], [214, 428, -.4, 1], [240, 428, 0, 1]]);
      seam(ctx, c.trim, y => 109 - 6 * smooth(380, 520, y) + 4 * smooth(600, 742, y), 2, 470);
    }, shorts: stripe(4, "trim") },

    // the London one: a harlequin's diamonds on one side, and cut roses on them
    meigui: { cut: { collar: "second", cuff: "main", thin: true }, shirt(ctx, S, c, part) {
      const A = tone(c, .28), up = mix(c.main, pale(c.main, .5), .55), rose = (x, y, r, turn) => { ctx.lineJoin = "round"; for (let k = 0; k < 8; k++) { const q = r * (1 - k * .118), pts = []; for (let i = 0; i < 5; i++) { const t = turn + k * .46 + i / 5 * TAU, w = q * (i % 2 ? .93 : 1.04); pts.push([x + Math.cos(t) * w, y + Math.sin(t) * w]); } shape(ctx, k % 2 ? up : A, pts); ctx.strokeStyle = k % 3 === 1 ? c.trim : glass(deep(A, .35), .7); ctx.lineWidth = k % 3 === 1 ? 1.7 : 1; ctx.stroke(); } }, diamonds = (x0, x1, y0, y1, keep) => { const w = 29.2, h = 44; for (let j = 0, y = y0; y < y1 + h; j++, y += h / 2) for (let x = x0 + (j % 2 ? w / 2 : 0); x < x1 + w; x += w) { const k = keep(x, y); if (hash(Math.round(x), j, 210) > k) continue; shape(ctx, j % 2 ? up : A, [[x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]]); } };
      if (arm(part)) { if (part[0] === "l") { diamonds(S.x0, S.w, 236, end(part), (x, y) => 1.1 - .2 * hash(Math.round(x), Math.round(y), 211)); rose(200, 300, 34, .3); } else box(ctx, glass(A, .0), 0, 0, 1, 1); return; }
      diamonds(3.6 + 29.2 * 4, 354, 282, 744, (x, y) => smooth(128, 172, x + 10 * Math.sin(y / 40))); ctx.save(); ctx.beginPath(); ctx.rect(354, 274, 117, 480); ctx.clip(); diamonds(354, 470, 282, 744, x => smooth(440, 370, x)); ctx.restore(); rose(204, 566, 40, .2); rose(186, 676, 26, 1.1); rose(214, 330, 20, .7);
    }, shorts(ctx, S, c, part) { const o = outer(part); if (part[0] === "l") for (let j = 0; j < 7; j++) for (const m of [-1, 0, 1]) shape(ctx, (j + m) % 2 ? mix(c.shorts, pale(c.main, .5), .5) : tone(c, .28), [[o + m * 15, 246 + j * 20 - 11], [o + m * 15 + 7.5, 246 + j * 20], [o + m * 15, 246 + j * 20 + 11], [o + m * 15 - 7.5, 246 + j * 20]]); else box(ctx, c.trim, o - 1.5, 236, 3, 150); } },

    // ---- BOLLEY: our own, after nobody
    garra: { cut: { collar: "main", cuff: "second" }, shirt(ctx, S, c, part) {
      const slash = (pts, w, seed) => { ribbon(ctx, c.second, pts, [0, w, w * 1.15, w * .8, 0], .22, seed); ribbon(ctx, c.trim, pts.map(([x, y]) => [x + w * .16, y]), [0, w * .1, w * .34, w * .1, 0], .5, seed + 9); };
      if (arm(part)) { const o = outer(part), m = part[0] === "r" ? 1 : -1; round(ctx, S, () => { for (const i of [0, 1, 2]) slash([[o + m * (44 - i * 30), 250 + i * 8], [o + m * (26 - i * 30), 296 + i * 8], [o + m * (4 - i * 30), 340 + i * 8], [o - m * (16 + i * 30), 384 + i * 4]], 11, 20 + i); }); return; }
      round(ctx, S, () => { for (const i of [0, 1, 2]) { const d = (i - 1) * 54, l = i === 1 ? 0 : 26; slash([[262 + d, 420 + l], [222 + d, 506 + l * .5], [164 + d, 592], [102 + d, 668 - l * .5], [54 + d, 728 - l]], 28, 30 + i); } });
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const i of [-1, 0, 1]) ribbon(ctx, c.second, [[o + 20 + i * 15, 282], [o + 4 + i * 15, 326], [o - 18 + i * 15, 374]], [0, 9, 0], .25, 50 + i); } },

    nove: { cut: { collar: "trim", cuff: "second" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const o = outer(part), to = end(part) - 20; for (const i of [-1, 0, 1]) { const h = [64, 40, 64][i + 1]; box(ctx, c.second, o + i * 20 - 7, to - h, 14, h); ctx.fillStyle = c.trim; ctx.beginPath(); ctx.arc(o + i * 20, to - h - 12, 6, 0, TAU); ctx.fill(); } return; }
      const H = [286, 214, 156, 112, 86, 112, 156, 214, 286], w = 25.96; for (const [mid, k] of [[F, 1], [B, .62]]) H.forEach((h, i) => { const x = mid + (i - 4) * w, t = 742 - h * k; ctx.fillStyle = mix(c.second, c.main, .1 + .13 * Math.abs(i - 4) * .5); ctx.fillRect(x - 9, t, 18, h * k + 30); ctx.fillStyle = c.trim; ctx.beginPath(); ctx.arc(x, t - 15, 7.5, 0, TAU); ctx.fill(); });
      for (const x of SIDES) for (const i of [-2, -1, 0, 1, 2]) { const h = 286 - 36 * (2 - Math.abs(i)); box(ctx, mix(c.second, c.main, .3), x + i * 23.4 - 8.5, 742 - h * .8, 17, h * .8 + 30); }
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const i of [-1, 0, 1]) { const h = [84, 56, 84][i + 1]; box(ctx, c.main, o + i * 18 - 6, 388 - h, 12, h); ctx.fillStyle = c.trim; ctx.beginPath(); ctx.arc(o + i * 18, 388 - h - 11, 5, 0, TAU); ctx.fill(); } } },

    griglia: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), n = a ? 15 : 24, d = S.per / n, to = a ? end(part) - 20 : 744, rows = a ? 5 : 9, f = ahead(S);
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const x = S.x0 + i * d, y = to - (j + 1) * d, t = j / rows + (a ? 0 : f(x + d / 2) < -.3 ? .32 : 0), k = hash(i, j, 68); if (k < t * 1.18 || (!a && y < 520)) continue; const e = hash(i, j, 69); ctx.fillStyle = e > .93 ? c.trim : mix(c.main, tone(c), [.3, .55, .8, 1][Math.floor(hash(i, j, 70) * 4)]); ctx.fillRect(x + .8, y + .8, d - 1.6, d - 1.6); }
    }, shorts(ctx, S, c, part) { const o = outer(part), d = 15; for (let j = 0; j < 9; j++) for (let i = -1; i < 2; i++) if (hash(i + 1, j, 71) > .12 + j * .07) box(ctx, hash(i + 4, j, 71) > .85 ? c.trim : mix(c.shorts, c.main, .35 + .65 * hash(i + 1, j, 72)), o + (i - .5) * d + .6, 384 - (j + 1) * d, d - 1.2, d - 1.2); } },

    yun: { cut: { collar: "trim", cuff: "trim" }, shirt(ctx, S, c, part) {
      const a = arm(part), cloud = (x, y, s, m, color, w) => { ctx.save(); ctx.translate(x, y); ctx.scale(m * s, s); ctx.strokeStyle = color; ctx.lineWidth = w / s; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-66, 20); ctx.bezierCurveTo(-52, 20, -52, 2, -38, 2); ctx.bezierCurveTo(-38, -20, -10, -26, -2, -10); ctx.bezierCurveTo(8, -24, 32, -18, 30, 2); ctx.bezierCurveTo(46, 0, 50, 20, 66, 20); ctx.stroke(); for (const [cx, cy, r, d] of [[-22, 4, 13, 1], [15, 3, 12, -1]]) { ctx.beginPath(); for (let t = 0; t <= 1; t += .04) { const k = t * TAU * 1.35, q = r * (1 - t * .82); ctx.lineTo(cx + d * Math.cos(k + .4) * q, cy + Math.sin(k + .4) * q); } ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-40, 28); ctx.bezierCurveTo(-10, 20, 20, 36, 52, 27); ctx.stroke(); ctx.restore(); };
      const rows = a ? [[end(part) - 48, .5, 5, 1, 2.2]] : [[706, 1, 6, 1, 3], [640, .84, 7, .72, 2.5], [582, .68, 8, .48, 2]]; rows.forEach(([y, s, n, k, w], r) => round(ctx, S, () => { for (let i = 0; i < n; i++) cloud(S.x0 + (i + (r % 2 ? .5 : 0) + .3 * hash(i, r, 85)) * S.per / n, y + 16 * (hash(i, r, 86) - .5), s * (.9 + .25 * hash(i, r, 87)), hash(i, r, 88) > .5 ? 1 : -1, mix(c.main, tone(c, .3), k), w); }));
      if (!a) both(ctx, F, m => cloud(84, 300, .62, m, tone(c, .3), 2.4));
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.strokeStyle = tone(c, .3); ctx.lineWidth = 2.6; ctx.lineCap = "round"; for (const [x, y, r, d] of [[-9, 346, 15, 1], [14, 318, 11, -1], [-8, 288, 9, 1]]) { ctx.beginPath(); for (let t = 0; t <= 1; t += .04) { const k = t * TAU * 1.4, q = r * (1 - t * .8); ctx.lineTo(o + x + d * Math.cos(k) * q, y + Math.sin(k) * q); } ctx.stroke(); } } },

    lang: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), n = a ? 9 : 14, d = S.per / n, r = d / 2, from = a ? 330 : 560, to = a ? end(part) : 764, crest = x => from + (a ? 10 : 30) * Math.sin(((x - S.front) / S.per) * TAU * 2 + .6) + (a ? 3 : 8) * Math.sin(((x - S.front) / S.per) * TAU * 5);
      ctx.save(); ctx.beginPath(); for (let x = -4; x <= S.w + 4; x += 3) ctx.lineTo(x, crest(x)); ctx.lineTo(S.w + 4, 900); ctx.lineTo(-4, 900); ctx.clip(); box(ctx, c.second, 0, from - 60, S.w, 500);
      for (let j = 0, y = from - 40; y < to + r; j++, y += r * .56) for (let i = -1; i <= n + 1; i++) { const x = S.x0 + (i + (j % 2 ? .5 : 0)) * d; for (const [k, color] of [[1, c.trim], [.88, c.second], [.66, c.trim], [.56, c.second], [.34, c.trim], [.22, c.second]]) { ctx.fillStyle = color === c.trim ? mix(c.second, c.trim, .8) : color; ctx.beginPath(); ctx.arc(x, y + r, r * k, 0, TAU); ctx.fill(); } }
      ctx.restore(); ctx.strokeStyle = c.trim; ctx.lineWidth = a ? 4 : 7; wave(ctx, S.w, crest); ctx.strokeStyle = glass(c.second, .9); ctx.lineWidth = a ? 2 : 3; wave(ctx, S.w, x => crest(x) - (a ? 7 : 13));
    }, shorts(ctx, S, c, part) { const o = outer(part); for (let j = 0; j < 4; j++) for (const k of [1, .7, .4]) { ctx.strokeStyle = c.trim; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o + (j % 2 ? 9 : -9), 384 - j * 17, 17 * k, Math.PI, TAU); ctx.stroke(); } } },

    huo: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), to = a ? end(part) - 18 : 748, f = ahead(S), layer = (color, k, n, seed, w) => { round(ctx, S, () => { for (let i = 0; i < n; i++) { const x = S.x0 + (i + .5 * hash(i, seed, 89)) * S.per / n, up = a ? 92 : 128 + 150 * Math.abs(Math.sin(((x - S.front) / S.per) * TAU)) ** 1.6 * (f(x) < 0 ? .8 : 1), h = up * k * (.7 + .5 * hash(i, seed, 90)), lean = (hash(i, seed, 91) - .5) * h * .5, wide = S.per / n * w; ribbon(ctx, color, [[x, to + 14], [x + lean * .7, to - h * .34], [x - lean * .35, to - h * .7], [x + lean * .55, to - h]], [wide * 1.5, wide * 1.15, wide * .5, 0]); } }); box(ctx, color, 0, to - 8 * k, S.w, 40); };
      layer(mix(c.main, c.second, .45), 1.18, a ? 9 : 17, 1, 1.05); layer(c.second, .88, a ? 9 : 17, 2, 1); layer(mix(c.second, c.trim, .55), .56, a ? 10 : 19, 3, .9); layer(c.trim, .3, a ? 11 : 21, 4, .85);
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const [x, h, k] of [[-20, 70, c.second], [18, 84, c.second], [0, 108, c.second], [-8, 56, c.trim], [11, 44, c.trim]]) ribbon(ctx, k, [[o + x, 392], [o + x + 6, 388 - h * .4], [o + x - 5, 388 - h * .72], [o + x + 5, 388 - h]], [22, 16, 7, 0]); } },
  };
})());
