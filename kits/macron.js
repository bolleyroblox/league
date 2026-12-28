// Ten Macron shirts (2026-12-28, the user: "add all ten macron shirts"), drawn after the real ones' look: where the panels are, what's on the
// front only, what the back looks like. Every pattern works in any colours. cut: the neck (v or crew) and which colour the collar and the cuffs have.
// On the torso's picture u = 0 is the middle of the front or the back and +-117 its edges; the shoulder is at row 279, the shirt's end at 742.
// On a sleeve side(x) is 1 on the arm's outside, 0 on its front and back, -1 on its inside; the sleeve goes from row 238 to 410 (long: 642).
Object.assign(Kit.DESIGNS, (() => {
  const { hash, noise, smooth, clamp, glass, deep, pale, mix, light, sheet, box, wave, outer, canvas, TAU } = Kit.tools, F = 120.3, B = 470.8, SIDES = [295.4, 646], TOP = 278.6;
  const side = (S, part) => x => Math.cos(((x - outer(part)) / S.per) * TAU);
  const shape = (ctx, color, pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); ctx.closePath(); ctx.fill(); };
  const both = (ctx, mid, draw) => { for (const m of [1, -1]) { ctx.save(); ctx.translate(mid, 0); ctx.scale(m, 1); draw(); ctx.restore(); } }; // the same on the left and on the right
  const under = (ctx, S, color, y, to) => { ctx.fillStyle = color; ctx.beginPath(); for (let x = -4; x <= S.w + 4; x += 3) ctx.lineTo(x, y(x)); for (let x = S.w + 4; x >= -4; x -= 3) ctx.lineTo(x, to(x)); ctx.closePath(); ctx.fill(); };
  const stripe = (width, key = "second") => (ctx, S, c, part) => box(ctx, c[key], outer(part) - width / 2, 236, width, 150);
  const caps = (ctx, color) => box(ctx, color, 0, 30, 245, TOP - 29); // the shoulders, seen from above (the neck is cut out later)
  const arm = part => part !== "torso", end = part => (part.length === 3 ? 642 : 410);
  // a dry brush: many thin hairs that start and stop on their own
  const brush = (ctx, color, x, y, length, angle, width, seed, thin = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.strokeStyle = color; ctx.lineCap = "round"; const n = Math.round(width / 1.6); for (let i = 0; i < n; i++) { const t = (i + .5) / n * 2 - 1, body = Math.sqrt(1 - t * t * .8), a = length * (.02 + .3 * hash(i, seed, 1) * (1.2 - body)), b = length * (body * (.72 + .28 * hash(i, seed, 2))); if (hash(i, seed, 3) < .12 + .2 * thin * Math.abs(t)) continue; ctx.lineWidth = 1 + 1.3 * hash(i, seed, 4); ctx.beginPath(); ctx.moveTo(a, t * width / 2); ctx.quadraticCurveTo((a + b) / 2, t * width / 2 + 3 * (hash(i, seed, 5) - .5), b, t * width / 2 * .86); ctx.stroke(); } ctx.restore(); };

  return {
    // a big V across the front, its point low
    wisp: { cut: { neck: "crew", collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; both(ctx, F, () => shape(ctx, c.second, [[-.5, 568], [117, 396], [176, 310], [176, 378], [117, 464], [-.5, 636]]));
      ctx.save(); ctx.translate(S.per, 0); both(ctx, F, () => shape(ctx, c.second, [[-117, 396], [-176, 310], [-176, 378], [-117, 464]])); ctx.restore();
    }, shorts: stripe(12) },

    // dark raglan shoulders with a blade under them, and a blade from the waist to the hem
    totem: { cut: { neck: "crew", collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const s = side(S, part), at = x => 322 + 26 * s(x); under(ctx, S, c.second, () => 0, at); under(ctx, S, c.trim, at, x => at(x) + 5 + 34 * smooth(.5, -.9, Math.cos(((x - S.front) / S.per) * TAU)) * smooth(-.9, .2, s(x))); return; }
      caps(ctx, c.main); for (const y of [0]) both(ctx, F, () => { void y; shape(ctx, c.second, [[48, 300], [58, 24], [130, 24], [130, 392], [117, 372], [82, 318]]); }); both(ctx, B, () => shape(ctx, c.second, [[58, TOP - 4], [130, TOP - 4], [130, 380], [117, 362], [80, 312]]));
      for (const x of [F, F + S.per]) both(ctx, x, () => { ctx.fillStyle = c.trim; ctx.beginPath(); ctx.moveTo(178, 470); ctx.bezierCurveTo(140, 560, 112, 640, 58, 744); ctx.lineTo(96, 744); ctx.bezierCurveTo(128, 676, 156, 600, 178, 560); ctx.fill(); });
    }, shorts(ctx, S, c, part) { const o = outer(part); shape(ctx, c.second, [[o - 34, 386], [o - 6, 236], [o + 26, 236], [o + 2, 386]]); } },

    // marble on the front, everything else plain, a thin line round the front
    arcane: { cut: { neck: "crew", collar: "trim", cuff: "main", thin: true }, shirt(ctx, S, c, part) {
      if (arm(part)) return; const w = 122, h = 236, m = canvas(w, h), x = m.getContext("2d"), d = x.createImageData(w, h), rgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), A = rgb(c.second), M = rgb(c.main), T = rgb(c.trim);
      // (poured paint: long bands that bend round each other, thin bright lines along some of their edges)
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const u = i / 46, v = j / 74, a = noise(u * 1.1, v * 1.3, 999, 41), b = noise(u * 1.2 + 8, v * 1.2 + 3, 999, 42), n = noise(u * 1.3 + 2.6 * a - v * .9, v * 1.5 + 1.8 * b + u * .5, 999, 43) + .16 * noise(u * 4 + 3 * b, v * 3.4 + 3 * a, 999, 44), f = n * 9, g = Math.abs(f - Math.round(f)), k = ((Math.round(f) % 4) + 4) % 4, wet = k === 1 ? 1 : k === 3 ? .45 : 0, band = wet * smooth(.5, .32, g), line = k === 0 ? smooth(.13, .03, g) : k === 2 ? smooth(.06, .01, g) * .7 : 0, o = (j * w + i) * 4;
        for (let q = 0; q < 3; q++) { const base = A[q] + (M[q] - A[q]) * band; d.data[o + q] = base + (T[q] - base) * line * .92; } d.data[o + 3] = 255; }
      x.putImageData(d, 0, 0); ctx.save(); ctx.beginPath(); ctx.moveTo(3.6, 340); ctx.lineTo(50, 262); ctx.lineTo(190.6, 262); ctx.lineTo(237, 340); ctx.lineTo(237, 760); ctx.lineTo(3.6, 760); ctx.clip(); ctx.imageSmoothingQuality = "high"; ctx.drawImage(m, 0, 262, 244, 500); ctx.restore();
      both(ctx, F, () => { ctx.strokeStyle = c.trim; ctx.lineWidth = 2.6; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(42, 180); ctx.lineTo(70, 262); ctx.lineTo(115.4, 340); ctx.lineTo(115.4, 760); ctx.stroke(); });
    }, shorts: stripe(6, "trim") },

    // the shoulder line and the back of the sleeves in the second colour
    golem: { cut: { neck: "crew", collar: "main", cuff: "second" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const s = side(S, part), f = x => Math.cos(((x - S.front) / S.per) * TAU); box(ctx, c.second, 0, 0, S.w, 660); sheet(ctx, S, x => { x.fillStyle = c.main; x.beginPath(); for (let q = -4; q <= S.w + 4; q += 2) x.lineTo(q, 238 + 190 * smooth(.1, .95, f(q) - s(q) * .75)); x.lineTo(S.w + 4, 232); x.lineTo(-4, 232); x.fill(); }); box(ctx, c.main, 0, 150, 118, 92); return; }
      box(ctx, c.second, 0, 120, 245, 84); both(ctx, F, () => shape(ctx, c.main, [[-1, 120], [40, 120], [48, 204], [-1, 204]]));
      for (const x of SIDES) shape(ctx, c.second, [[x - 5, 760], [x - 1.5, 470], [x + 1.5, 470], [x + 5, 760]]);
    }, shorts: stripe(5, "main") },

    // brush strokes: tone on tone on the front, bright ones on the sleeves
    themis: { cut: { neck: "crew", collar: "trim", cuff: "trim" }, shirt(ctx, S, c, part) {
      if (arm(part)) { for (let i = 0; i < 26; i++) { const x = hash(i, 1, 50) * S.per, y = 236 + hash(i, 2, 50) * (end(part) - 250); for (const r of [-S.per, 0, S.per]) brush(ctx, glass(c.trim, .9), x + r, y, 60 + 46 * hash(i, 3, 50), -1.05 + .3 * hash(i, 4, 50), 11 + 9 * hash(i, 5, 50), i); } for (let i = 0; i < 6; i++) brush(ctx, glass(c.trim, .85), 8 + i * 18, 236, 150 * (.6 + .4 * hash(i, 6, 50)), -1.35, 13, 60 + i); return; }
      const tone = light(c.second) === light(c.main) ? pale(c.main, .12) : c.second; for (let i = 0; i < 34; i++) { const x = -30 + hash(i, 7, 50) * 300, y = 330 + hash(i, 8, 50) * 440; brush(ctx, glass(tone, .62), x, y, 130 + 90 * hash(i, 9, 50), -.95 + .22 * hash(i, 10, 50), 20 + 18 * hash(i, 11, 50), 100 + i, .5); }
      ctx.fillStyle = c.main; ctx.fillRect(237, 270, 480, 500); box(ctx, c.trim, 0, 726, S.w, 20);
    }, shorts: stripe(10, "trim") },

    // coloured shoulders that crumble away down the sleeves
    alioth: { cut: { neck: "crew", collar: "second", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const s = side(S, part); box(ctx, c.second, 0, 0, S.w, 254); ctx.fillStyle = c.second; ctx.beginPath(); for (let y = 252; y < end(part) - 10; y += 2.9) for (let x = 0; x < S.w; x += 2.9) { const i = Math.round(x / 2.9), j = Math.round(y / 2.9), p = 1.1 - (y - 250) / (part.length === 3 ? 260 : 136) + .2 * s(x) + .4 * (noise(x / 24, y / 28, 999, 71) - .5); if (hash(i, j, 72) < p) { const r = .9 + 1.5 * hash(i, j, 75) * Math.min(1, p + .35), a = x + hash(i, j, 73) * 1.6, b = y + hash(i, j, 74) * 1.6; ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, TAU); } } ctx.fill(); return; }
      caps(ctx, c.second); both(ctx, F, () => shape(ctx, c.second, [[44, TOP - 6], [122, TOP - 6], [122, 322], [100, 296]])); both(ctx, B, () => shape(ctx, c.second, [[-1, TOP - 4], [122, TOP - 4], [122, 316], [96, 292], [-1, 290]]));
      for (const x of [F, F + S.per]) both(ctx, x, () => { ctx.fillStyle = c.second; ctx.beginPath(); ctx.moveTo(127, 596); ctx.lineTo(120, 612); ctx.lineTo(120, 736); ctx.lineTo(178, 736); ctx.lineTo(178, 744); ctx.lineTo(110, 744); ctx.lineTo(110, 612); ctx.fill(); });
    }, shorts: stripe(8) },

    // stripes, plain in the middle of the chest and on the whole upper back, where the numbers are
    sceptrum: { cut: { neck: "crew", collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const one = (x, y, h) => { box(ctx, c.second, x - 12, y, 24, h); for (const m of [-1, 1]) box(ctx, c.second, x + m * 15.6 - .8, y, 1.6, h); };
      if (arm(part)) { for (const r of [-S.per, 0, S.per]) for (let i = 0; i < 11; i++) one(S.front + r + (i - 5) * 40.03, 234, 420); for (let i = 0; i < 6; i++) box(ctx, c.second, 0, 14 + i * 40, 118, 24); return; } // (they run on over the shoulder)
      for (const x of [F, F + S.per]) for (const u of [56, 96, 136, 176, 216]) for (const m of [-1, 1]) one(x + m * u, TOP - 2, 480);
      box(ctx, c.main, 354, 270, 233.6, 480); for (const u of [20, 60, 100]) for (const m of [-1, 1]) one(B + m * u, 556, 210); box(ctx, c.second, 354, 552, 233.6, 5);
      for (const u of [56, 96]) for (const m of [-1, 1]) one(F + m * u, 30, TOP - 30);
    }, shorts: stripe(16) },

    // a fine weave, and a bright cut at the waist on both sides
    skat: { cut: { neck: "crew", collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      ctx.lineWidth = 1.2; ctx.strokeStyle = glass(light(c.main) > .4 ? deep(c.main, .3) : pale(c.main, .3), .42); for (let y = arm(part) ? 244 : 286; y < (arm(part) ? end(part) - 24 : 726); y += 5) { ctx.beginPath(); for (let x = -4; x < S.w + 6; x += 4) ctx.lineTo(x, y + 2.4 * Math.sin(x / 11 + Math.floor(y / 5) * 1.7) + 1.4 * Math.sin(y / 23)); ctx.stroke(); }
      if (arm(part)) return; for (const x of SIDES) for (const m of [-1, 1]) { ctx.save(); ctx.translate(x, 0); ctx.scale(m, 1); shape(ctx, c.second, [[0, 640], [92, 556], [98, 566], [0, 664]]); ctx.restore(); } ctx.save(); ctx.translate(-S.per, 0); for (const m of [1]) { ctx.save(); ctx.translate(646, 0); ctx.scale(m, 1); shape(ctx, c.second, [[0, 640], [92, 556], [98, 566], [0, 664]]); ctx.restore(); } ctx.restore();
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const m of [-1, 1]) { ctx.save(); ctx.translate(o, 0); ctx.scale(m, 1); shape(ctx, c.second, [[0, 322], [44, 290], [48, 297], [0, 338]]); ctx.restore(); } } },

    // a dark line over the shoulder and down the armhole, a wedge at the hem
    wyrm: { cut: { neck: "v", collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; both(ctx, F, () => { shape(ctx, c.second, [[38, 206], [44, 236], [96, 262], [102, 292], [98, 340], [110, 384], [118, 384], [118, 268], [118, 244]]); shape(ctx, c.second, [[40, 104], [38, 130], [94, 96], [118, 78], [118, 34], [104, 34], [98, 66]]); });
      both(ctx, B, () => shape(ctx, c.second, [[104, TOP - 3], [118, TOP - 3], [118, 392], [110, 392], [97, 334]]));
      for (const x of SIDES) shape(ctx, c.second, [[x - 17, 746], [x - 1, 548], [x + 1, 548], [x + 17, 746]]);
    }, shorts(ctx, S, c, part) { const o = outer(part); shape(ctx, c.second, [[o - 14, 386], [o - 1, 262], [o + 1, 262], [o + 14, 386]]); } },

    // a lens on each shoulder and a side panel from the waist down
    polis: { cut: { neck: "crew", collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const s = side(S, part); under(ctx, S, c.second, () => 232, x => 238 + 88 * smooth(-.08, 1, s(x))); const o = part[0] === "r" ? 3.4 : 113.5; ctx.fillStyle = c.second; ctx.beginPath(); ctx.ellipse(o, 122.8, 104, 112, 0, 0, TAU); ctx.fill(); return; }
      for (const x of SIDES) { ctx.fillStyle = c.second; ctx.beginPath(); ctx.moveTo(x - 27, 760); ctx.bezierCurveTo(x - 27, 640, x - 22, 540, x, 470); ctx.bezierCurveTo(x + 22, 540, x + 27, 640, x + 27, 760); ctx.fill(); }
    }, shorts: stripe(22) },
  };
})());
