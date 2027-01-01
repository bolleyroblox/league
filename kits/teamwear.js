// Team shirts after the real ones the user picked (2027-01-01: 37 links to Errea, adidas, Mizuno, Puma and Hummel with "use these"). The real one is named
// over each; the drawing is our own: no crests, flags, sponsors or lettering, and each brand keeps its own line (Adimar's three blades, Hummela's chevrons
// that are split down the middle like a bee's wings). Where a real one has no sleeves it got some: every kit in the game has them.
Object.assign(Kit.DESIGNS, (() => {
  const { hash, noise, smooth, clamp, lerp, glass, deep, pale, mix, light, sheet, box, outer, canvas, TAU, F, B, SIDES, TOP, arm, end, ahead, shape, both, round, stripe, tone, ribbon, blade, seam, rgb, pixels, blend, facets, centre } = Kit.tools, HALF = 175.2;
  const turn = (S, x, n) => ((x - S.x0) / S.per) * n; // how far round the body, in n steps (for noise that closes)
  const ink = c => (light(c.main) < .3 ? "#ffffff" : "#15161c"); // what a maker's own line is in when it isn't one of the shirt's colours
  // only the front (mid = F) or the back (B) with half of each side: real shirts are cut there. x = 0 is its middle
  const panel = (ctx, S, mid, draw) => round(ctx, S, () => { ctx.translate(mid, 0); ctx.beginPath(); ctx.rect(-HALF, 0, HALF * 2, 1024); ctx.clip(); draw(); });
  const pair = (ctx, draw) => both(ctx, 0, draw); // (inside a panel: the same left and right)
  const path = (ctx, color, draw) => { ctx.fillStyle = color; ctx.beginPath(); draw(); ctx.closePath(); ctx.fill(); };
  // a picture of dots: value(x, y) 0 .. 1 = none .. solid
  const dots = (ctx, rect, value, color, cell = 5.2) => { const C = rgb(color); pixels(ctx, rect, (x, y) => { const v = value(x, y); return [C[0], C[1], C[2], v <= 0 ? 0 : v >= 1 ? 1 : smooth(-.1, .1, v * 1.04 - .02 - (.5 + .25 * (Math.cos((x / cell) * TAU) + Math.cos((y / cell) * TAU))))]; }, 1); };
  // Adimar's line: three blades from the collar over the shoulder, and on down the sleeve to row `to`
  const three = (ctx, S, part, color, to = 0) => {
    if (!arm(part)) { both(ctx, F, () => { for (const i of [-1, 0, 1]) { ctx.save(); ctx.transform(0, 2.07, 1, 0, 0, 158 + i * 31.3); if (to) box(ctx, color, -5, 30, 10, 90); else blade(ctx, color, 0, 30, 112 - (i + 1) * 7, 10); ctx.restore(); } }); return; }
    if (to) for (const i of [-1, 0, 1]) { box(ctx, color, 0, 122.8 + i * 30 - 10.5, 118, 21); blade(ctx, color, outer(part) + (part[0] === "r" ? 1 : -1) * i * 14.3, 230, to - (i + 1) * 15, 10); }
  };
  const threeDown = key => (ctx, S, c, part) => { for (const i of [-1, 0, 1]) blade(ctx, c[key], outer(part) + i * 14.3, 236, 376 - (i + 1) * 12, 10); }; // (on the shorts: adidas' Climacool shorts)
  // Hummela's line: n chevrons under each other, their points down
  const wings = (ctx, color, x, y, n, step = 31, w = 25, h = 21, t = 17) => { for (let i = 0; i < n; i++) for (const m of [1, -1]) shape(ctx, color, [[x + m * 2, y + i * step + h], [x + m * w, y + i * step], [x + m * w, y + i * step + t], [x + m * 2, y + i * step + h + t]]); };
  const mesh = (ctx, color, [x0, y0, x1, y1]) => { ctx.fillStyle = color; ctx.beginPath(); for (let y = y0, j = 0; y < y1; y += 5, j++) for (let x = x0 + (j % 2) * 3; x < x1; x += 6) { ctx.moveTo(x + 1.1, y); ctx.arc(x, y, 1.1, 0, TAU); } ctx.fill(); };

  // France's shirts of 2025/26: crescents on the chest like a ball that spins, and a broad band under them
  const spin = (ctx, S, { cloud, bow, band, chips }) => panel(ctx, S, F, () => {
    const low = x => 488 - 42 * (x / 117) ** 2, arc = (x, y, r, a, b, w) => { const pts = []; for (let i = 0; i <= 6; i++) { const t = lerp(a, b, i / 6); pts.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } ribbon(ctx, bow, pts, [0, w * .75, w, w * .8, 0]); };
    ctx.beginPath(); for (const [x, y] of [[-HALF, 330], [-118, 304], [-117, 266], [117, 266], [118, 304], [HALF, 330]]) ctx.lineTo(x, y); for (let x = HALF; x >= -HALF; x -= 6) ctx.lineTo(x, low(x)); ctx.clip();
    const g = ctx.createLinearGradient(0, 276, 0, 352); g.addColorStop(0, glass(cloud, .5)); g.addColorStop(1, cloud); ctx.fillStyle = g; ctx.fillRect(-HALF, 262, HALF * 2, 240); chips?.();
    for (const q of [[-52, 384, 64, 1.75, 4.75, 27], [-46, 390, 36, -.9, 2.1, 19], [-58, 384, 98, 2.3, 4.5, 15], [60, 374, 68, -1.75, 1.45, 27], [52, 384, 39, 2.1, 5.1, 19], [66, 376, 102, -1.35, 1.0, 14], [2, 296, 52, .45, 2.7, 15]]) arc(...q);
    path(ctx, band, () => { for (let x = -HALF; x <= HALF; x += 6) ctx.lineTo(x, low(x)); for (let x = HALF; x >= -HALF; x -= 6) ctx.lineTo(x, low(x) - 31 + 7 * Math.cos(x / 60)); });
  });
  const chip = (ctx, x, y, r, n, s) => { const k = 4 + Math.floor(hash(n, 1, s) * 2), t = hash(n, 2, s) * TAU, pts = []; for (let i = 0; i < k; i++) { const a = t + ((i + .55 * (hash(n, i + 3, s) - .5)) / k) * TAU, q = r * (.55 + .7 * hash(n, i + 9, s)); pts.push([x + q * 1.25 * Math.cos(a), y + q * .8 * Math.sin(a)]); } return pts; };

  return {
    // ---- ERRELA
    // the Final Eight of Italy's basketball league, 2026: colour runs down from the shoulders into black, and another one comes up from the hem
    finale: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), M = rgb(c.main), Q = rgb(c.second), T = rgb(c.trim), cool = rgb(mix(c.second, "#1d4fa8", .4)), dusk = rgb(mix(c.trim, "#3a1a8c", .5)), f = ahead(S), [n, k] = a ? [18, 7] : [31, 12];
      const ran = new Map(), run = x => { let r = ran.get(x); if (r === undefined) ran.set(x, r = 78 * noise(turn(S, x, n), 2, n, 220) + 52 * noise(turn(S, x, k), 5, k, 221)); return r; };
      pixels(ctx, [0, a ? 0 : 30, S.w, a ? end(part) : 766], (x, y) => {
        const near = smooth(-.2, .5, f(x)), e = a ? 268 + run(x) * .8 : lerp(258, 318, near) + run(x) * lerp(.35, 1, near), wet = smooth(e + 30, e - 18, y), top = wet > 0 ? blend(Q, cool, .8 * smooth(.42, .72, noise(turn(S, x, 24), y / 52, 24, 222))) : Q; if (wet === 1) return [top[0], top[1], top[2], 1]; if (!wet && (a || y < 420)) return [M[0], M[1], M[2], 1];
        const up = a ? 0 : clamp((y + 66 * (noise(turn(S, x, 9), y / 150, 9, 223) - .5) - 486) / 240, 0, 1), dark = smooth(.4, .68, noise(turn(S, x, 14), y / 104, 14, 224) * .8 + noise(turn(S, x, 29), y / 66, 29, 226) * .2) * .46 * smooth(.12, .45, up), dust = !a && y > 420 && y < 640 && hash(Math.round(x), Math.round(y), 225) > .993 ? .45 : 0;
        const low = blend(blend(blend(M, dusk, smooth(0, .62, up)), T, smooth(.3, .92, up)), M, dark); const o = blend(dust ? blend(low, T, dust) : low, top, wet); return [o[0], o[1], o[2], 1];
      }, 3);
      if (a) return; const m = Kit.MARKS.errela; for (const x of SIDES) { box(ctx, c.main, x - 20, 300, 40, 460); const g = ctx.createLinearGradient(0, 620, 0, 742); g.addColorStop(0, glass(c.second, 0)); g.addColorStop(1, c.second); ctx.fillStyle = g; ctx.fillRect(x - 12, 620, 24, 140); ctx.fillStyle = ink(c); for (let y = 330; y < 736; y += 27) { ctx.save(); ctx.translate(x, y); ctx.scale(20 / m.w, 20 / m.w); ctx.translate(-m.w / 2, -m.h / 2); ctx.fill(m.path); ctx.restore(); } }
    }, shorts(ctx, S, c, part) { const o = outer(part), m = Kit.MARKS.errela; for (const [d, k] of [[-13, c.second], [13, c.trim]]) box(ctx, k, o + d - 1.5, 236, 3, 150); ctx.fillStyle = ink({ main: c.shorts }); for (let y = 250; y < 372; y += 24) { ctx.save(); ctx.translate(o, y); ctx.scale(17 / m.w, 17 / m.w); ctx.translate(-m.w / 2, -m.h / 2); ctx.fill(m.path); ctx.restore(); } } },

    // Italy's green one: silk that falls in folds from one shoulder, and a fine line down each side
    speranza: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), M = rgb(c.main), Q = rgb(c.second), L = rgb(pale(c.second, .2));
      const fold = (x, y, n, s) => { const p = turn(S, x, n) + y / ((S.per / n) * 1.5) + .55 * (noise(turn(S, x, 4), y / 130, 4, s) - .5), i = Math.floor(p), r = p - i, k = smooth(.3, .75, noise(turn(S, x, 5), y / 100 + i * 3.1, 5, s + 1)); return (r < .09 ? r / .09 : (1 - (r - .09) / .91) ** 2.3) * k; };
      pixels(ctx, [0, a ? 0 : 30, S.w, a ? end(part) : 766], (x, y) => { const A = fold(x, y, a ? 4 : 6, 230), C = fold(x, y, a ? 7 : 11, 240), ground = a ? .46 : lerp(.62, .06, smooth(300, 620, y)); return [...blend(blend(M, Q, clamp(ground + A * .62 + C * .3, 0, 1)), L, .5 * smooth(.55, 1, A) + .2 * smooth(.6, 1, C)), 1]; });
      if (!a) for (const x of SIDES) box(ctx, c.trim, x - 1.6, 300, 3.2, 460);
    }, shorts: stripe(4, "trim") },

    // France's women's shirt of 2025/26
    arco: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; spin(ctx, S, { cloud: c.second, bow: mix(c.main, c.second, .3), band: mix(c.main, c.second, .62) });
    }, shorts(ctx, S, c, part) { const o = outer(part); ribbon(ctx, c.second, [[o - 26, 388], [o - 8, 340], [o + 2, 286], [o - 2, 244]], [22, 16, 9, 0]); } },

    // the same team's training shirt: the same ball, hardly there, and torn paper on the sleeves
    ombra: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const q = tone(c, .16), torn = (n, x0, w, y0, h, r, s) => { for (let i = 0; i < n; i++) shape(ctx, glass(hash(i, 20, s) > .45 ? q : c.main, .55 + .4 * hash(i, 21, s)), chip(ctx, x0 + hash(i, 22, s) * w, y0 + hash(i, 23, s) * h, r * (.6 + .8 * hash(i, 24, s)), i, s)); };
      if (arm(part)) { box(ctx, glass(q, .35), 0, 0, S.w, end(part)); round(ctx, S, () => torn(120, S.x0, S.per, 0, end(part) - 20, 17, 250)); return; }
      torn(26, 3, 234, 40, 250, 18, 251); spin(ctx, S, { cloud: mix(c.main, q, .6), bow: glass(c.main, .92), band: q, chips: () => torn(44, -HALF, HALF * 2, 268, 170, 15, 252) });
    }, shorts(ctx, S, c, part) { const o = outer(part), q = mix(c.shorts, tone(c, .16), .8); for (let i = 0; i < 16; i++) shape(ctx, glass(q, .5 + .4 * hash(i, 3, 253)), chip(ctx, o + (hash(i, 1, 253) - .5) * 50, 244 + i * 8.6, 11, i, 253)); } },

    // France's of 2024/25 (Brandon): one colour over the shoulders and the arms, another one from the chest down
    riva: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      if (arm(part)) { box(ctx, c.second, 0, 0, S.w, 660); return; } box(ctx, c.second, 0, 30, 245, TOP - 29);
      for (const [mid, to] of [[F, 393], [B, 312]]) panel(ctx, S, mid, () => { box(ctx, c.second, -HALF, 262, HALF * 2, to - 262); box(ctx, "rgba(0,0,14,.20)", -HALF, to, HALF * 2, 1.6); box(ctx, "rgba(0,0,14,.08)", -HALF, to - 5, HALF * 2, 1); });
    }, shorts: stripe(9) },

    // Everton, a plain team shirt: only its seams, and the little V under the collar
    puro: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const q = tone(c, .2), fine = (color, w, pts) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](...p)); ctx.stroke(); };
      if (arm(part)) { const i = part[0] === "r" ? 278.6 : 58.4; for (const y of [176, 186]) box(ctx, glass(q, .8), 0, y, 118, 3); mesh(ctx, glass(q, .75), [i - 34, 262, i + 34, end(part) - 22]); for (const m of [-36, 36]) box(ctx, glass(q, .8), i + m - .8, 240, 1.6, 400); return; }
      both(ctx, F, () => { for (const d of [0, 5]) fine(q, 1.9, [[22 - d * .4, 312 + d], [-.5, 343 + d * 1.2]]); for (const y of [206, 216]) box(ctx, glass(q, .8), 30, y, 100, 3); });
      const edge = y => 104 + 10 * smooth(330, 440, y); for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => mesh(ctx, glass(q, .75), [118, 330, HALF, 742]))); seam(ctx, glass(q, .9), edge, 1.6, 300);
    }, shorts(ctx, S, c, part) { const o = outer(part); mesh(ctx, tone({ main: c.shorts, second: c.second }, .2), [o - 15, 240, o + 15, 366]); } },

    // Adrien: a band from the collar over the front of the shoulder, past the arm and down the side
    ala: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return;
      both(ctx, F, () => { path(ctx, c.second, () => { ctx.moveTo(44, 158); ctx.lineTo(70, 158); ctx.lineTo(104, 30); ctx.lineTo(76, 30); }); });
      const down = front => pair(ctx, () => path(ctx, c.second, () => { if (front) { ctx.moveTo(44, 157); ctx.bezierCurveTo(47, 214, 52, 250, 64, 282); ctx.bezierCurveTo(78, 312, 95, 352, 96, 424); } else { ctx.moveTo(78, 274); ctx.bezierCurveTo(92, 306, 95, 350, 96, 424); } ctx.lineTo(95, 548); ctx.quadraticCurveTo(94, 560, 90, 568); ctx.lineTo(136, 584); ctx.lineTo(136, 380); if (front) { ctx.bezierCurveTo(124, 326, 108, 302, 93, 280); ctx.bezierCurveTo(80, 250, 73, 214, 70, 157); } else ctx.bezierCurveTo(128, 320, 118, 300, 107, 274); }));
      panel(ctx, S, F, () => down(true)); panel(ctx, S, B, () => down(false));
    }, shorts(ctx, S, c, part) { const o = outer(part); path(ctx, c.second, () => { ctx.moveTo(o - 15, 236); ctx.lineTo(o + 15, 236); ctx.quadraticCurveTo(o + 13, 310, o + 20, 346); ctx.lineTo(o - 20, 332); ctx.quadraticCurveTo(o - 13, 300, o - 15, 236); }); } },

    // Mark: two bars across the chest that don't meet
    ponte: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; panel(ctx, S, F, () => pair(ctx, () => { shape(ctx, c.second, [[43, 375], [50, 394], [119, 415], [119, 395]]); box(ctx, tone(c, .2) === c.second ? glass(c.second, .2) : tone(c, .2), 0, 385, 46, 1.2); }));
    }, shorts(ctx, S, c, part) { const o = outer(part); for (const m of [1, -1]) shape(ctx, c.second, [[o + m * 5, 288], [o + m * 7, 301], [o + m * 30, 311], [o + m * 30, 297]]); } },

    // Marcelo: big triangles of short brush strokes that run out towards one hip
    graffito: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), inks = [c.trim, mix(c.main, c.trim, .45), c.second, mix(c.main, c.trim, .75), mix(c.main, c.trim, .32), mix(c.main, c.second, .75)];
      const strip = (x, [x0, y0], [x1, y1], w, color, step) => { const l = Math.hypot(x1 - x0, y1 - y0); x.save(); x.translate(x0, y0); x.rotate(Math.atan2(y1 - y0, x1 - x0)); x.strokeStyle = color; x.lineWidth = step * .58; x.beginPath(); for (let i = w * .3; i < l - w * .2; i += step) { x.moveTo(i - w * .42, -w / 2); x.bezierCurveTo(i - w * .1, -w * .2, i + w * .02, w * .05, i + w * .42, w / 2); } x.stroke(); x.restore(); };
      const tri = x => (t, k) => { const m = centre(t), n = Math.floor(k * 97), P = q => t.map(p => [lerp(m[0], p[0], q), lerp(m[1], p[1], q)]), [A, C, D] = P(.8), [a, b, d] = P(.42), w = Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]) * .17; strip(x, A, C, w, inks[n % 6], 6.2); strip(x, C, D, w, inks[(n + 1) % 6], 6.2); if (k > .22) strip(x, D, A, w, inks[(n + 3) % 6], 6.2); if (k > .3) { strip(x, a, b, w * .8, inks[(n + 2) % 6], 5.4); strip(x, b, d, w * .8, inks[(n + 4) % 6], 5.4); } };
      const wash = (from, to) => { const g = ctx.createLinearGradient(0, from, 0, to); g.addColorStop(0, c.second); g.addColorStop(.66, glass(c.second, .92)); g.addColorStop(1, glass(c.second, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, S.w, to); }, top = (x0, w, y0, n, d) => { for (let j = 0; j < n; j++) strip(ctx, [x0, y0 + j * d], [x0 + w, y0 - 8 + j * d], d * .62, j % 2 ? mix(c.second, c.main, .8) : c.trim, 9); };
      if (a) { wash(60, 320); facets(S, 6, 226, 3, .95, 412, tri(ctx)); top(0, 118, 40, 4, 54); return; } wash(40, 340); top(0, 92, 58, 4, 60); top(150, 92, 58, 4, 60);
      const mask = canvas(S.w, S.h), y = mask.getContext("2d"); panel(y, S, F, () => { const g = y.createLinearGradient(-62, 330, 74, 700); g.addColorStop(0, "#000"); g.addColorStop(.5, "rgba(0,0,0,.84)"); g.addColorStop(.92, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(-HALF, 262, HALF * 2, 520); });
      sheet(ctx, S, x => { const one = tri(x); facets(S, 9, 268, 7, .9, 401, (t, k) => { const [u, v] = centre(t); if ((u < F + HALF + 30 || u > F + S.per - HALF - 30) && v < 690) one(t, k); }); }, x => x.drawImage(mask, 0, 0));
      for (const [x, y, r, k] of [[F, 452, 76, .72], [68, 372, 34, .95]]) { const g = ctx.createRadialGradient(x, y, r * .3, x, y, r); g.addColorStop(0, glass(c.main, k)); g.addColorStop(.6, glass(c.main, k * .8)); g.addColorStop(1, glass(c.main, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } // (calmer under the number and the logo)
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.save(); ctx.beginPath(); ctx.rect(o - 26, 236, 52, 150); ctx.clip(); for (let i = 0; i < 20; i++) { ctx.strokeStyle = [c.second, c.trim, c.second][i % 3]; ctx.globalAlpha = .25 + .75 * (i / 19); ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(o - 30, 246 + i * 7.6); ctx.bezierCurveTo(o - 8, 234 + i * 7.6, o + 6, 254 + i * 7.6, o + 30, 236 + i * 7.6); ctx.stroke(); } ctx.restore(); } },

    // Shane: a line that frames the chest, and light sides that stop over the hem
    fianco: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const i = part[0] === "r" ? 278.6 : 58.4, to = end(part); round(ctx, S, () => path(ctx, c.second, () => { ctx.moveTo(i - 13, 240); ctx.quadraticCurveTo(i - 20, to - 70, i - 52, to); ctx.lineTo(i + 52, to); ctx.quadraticCurveTo(i + 20, to - 70, i + 13, 240); })); return; }
      for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => { const top = mid === F ? 288 : 282; path(ctx, c.second, () => { ctx.moveTo(HALF + 2, 380); ctx.lineTo(118, 380); ctx.quadraticCurveTo(100, 400, 99, 432); ctx.bezierCurveTo(96, 520, 88, 590, 92, 690); ctx.quadraticCurveTo(108, 700, 118, 722); ctx.lineTo(HALF + 2, 722); }); ctx.strokeStyle = c.trim; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(40, top - 3); ctx.lineTo(74, top); ctx.quadraticCurveTo(99, top + 3, 99, top + 34); ctx.lineTo(99, 436); ctx.stroke(); }));
    }, shorts(ctx, S, c, part) { const o = outer(part); path(ctx, c.second, () => { ctx.moveTo(o - 9, 236); ctx.quadraticCurveTo(o - 11, 320, o - 30, 388); ctx.lineTo(o + 30, 388); ctx.quadraticCurveTo(o + 11, 320, o + 9, 236); }); } },

    // Peter: slanted lines whose ends make a jagged edge, one way at the top, the other way below
    tuono: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const a = arm(part), q = tone(c, .4), n = a ? 34 : 56, d = S.per / n, top = a ? 0 : 30, to = a ? end(part) : 766, zig = x => (a ? 0 : 404 + 70 * Math.abs((((x - S.x0) / S.per) * 6 % 2 + 2) % 2 - 1)); ctx.strokeStyle = q; ctx.lineWidth = d * .47;
      round(ctx, S, () => { for (const way of [1, -1]) for (let i = 0; i < n; i++) { const own = .11 * (hash(i, way + 2, 260) - .5), at = y => S.x0 + i * d + way * (y - 400) * .92; let from = null; for (let y = top; y <= to + 4; y += 4) { const x = at(y), u = ((x - S.x0) / S.per % 1 + 1) % 1, on = y <= to && (way === 1 ? y < zig(x) : y >= zig(x)) && noise(u * 8 + way * y / 58, y / 150 + (way === 1 ? 0 : 40), 8, 261) + .22 * (noise(u * 22, y / 30, 22, 262) - .5) + own > .41; if (on && from === null) from = y; if (!on && from !== null) { if (y - from > 9) { ctx.beginPath(); ctx.moveTo(at(from), from); ctx.lineTo(at(y - 4), y - 4); ctx.stroke(); } from = null; } } } });
    }, shorts(ctx, S, c, part) { const o = outer(part), q = tone({ main: c.shorts, second: c.main }, .3); ctx.strokeStyle = q; ctx.lineWidth = 4.4; for (let i = 0; i < 15; i++) { const y = 262 + i * 9.4, l = 14 + 22 * hash(i, 1, 263); ctx.beginPath(); ctx.moveTo(o - l, y + l * .6); ctx.lineTo(o + l * .8, y - l * .48); ctx.stroke(); } } },

    // ---- ADIMAR
    // Squadra 25: a broad band round each sleeve with a line in it
    binde: { cut: { collar: "main", cuff: "second" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.second); if (!arm(part)) return; const to = end(part); box(ctx, c.second, 0, to - 64, S.w, 64); box(ctx, c.main, 0, to - 49, S.w, 9);
    }, shorts: threeDown("second") },

    // Striped 24: broad stripes, the sleeves plain
    streifen: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.second, 338); if (arm(part)) return;
      panel(ctx, S, F, () => { for (const x of [-108, 0, 108]) box(ctx, c.second, x - 28, x ? 300 : 262, 56, 500); pair(ctx, () => { box(ctx, c.main, 117, 262, 70, 500); box(ctx, c.second, 126, 320, 4, 440); }); });
      panel(ctx, S, B, () => { pair(ctx, () => { box(ctx, c.second, 84, 300, 33, 460); box(ctx, c.second, 126, 320, 4, 440); }); box(ctx, c.second, -28, 524, 56, 240); });
    }, shorts: threeDown("second") },

    // Hilo, for women: plain, cut like a T-shirt that the arms grow out of
    glatt: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const q = light(c.main) < .5 ? deep(c.main, .42) : deep(c.main, .13), g = light(c.main) < .5 ? pale(c.main, .1) : pale(c.main, .5);
      if (arm(part)) { const i = part[0] === "r" ? 278.6 : 58.4; mesh(ctx, glass(q, .8), [i - 30, 262, i + 30, end(part) - 22]); return; }
      both(ctx, F, () => { for (const [d, k] of [[0, q], [2.4, g]]) { ctx.strokeStyle = k; ctx.lineWidth = d ? 1.2 : 2; ctx.beginPath(); ctx.moveTo(46 + d, 196); ctx.bezierCurveTo(56 + d, 262, 78 + d, 300, 117 + d, 388); ctx.stroke(); } });
      panel(ctx, S, B, () => pair(ctx, () => { ctx.strokeStyle = q; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(66, 274); ctx.quadraticCurveTo(88, 318, 119, 388); ctx.stroke(); })); for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => mesh(ctx, glass(q, .8), [120, 400, HALF, 742])));
    }, shorts() {} }, // (adidas' Entrada 26 shorts: plain too)

    // Paris FC's third shirt: the vault of a metro station, tone on tone
    bogen: { cut: { collar: "second", cuff: "second" }, shirt(ctx, S, c, part) {
      const q = light(c.main) > .2 ? deep(c.main, .2) : pale(c.main, .2);
      if (arm(part)) { three(ctx, S, part, c.second, 350); const to = end(part); for (let y = 250, j = 0; y < to - 40; y += 19, j++) for (let i = 0; i < 8; i++) box(ctx, glass(q, .3 + .3 * hash(i, j, 270)), S.x0 + (i + (j % 2) / 2) * S.per / 8 + 3, y, S.per / 8 - 6, 7); three(ctx, S, part, c.second, 350); box(ctx, c.trim, 0, to - 25, S.w, 4.5); return; }
      panel(ctx, S, F, () => {
        const line = (w, k, draw) => { ctx.strokeStyle = glass(q, k); ctx.lineWidth = w; ctx.beginPath(); draw(); ctx.stroke(); }, wall = y => 84 + 9 * smooth(330, 520, y);
        for (const d of [0, -5]) pair(ctx, () => line(d ? 1.2 : 2.6, .75, () => { for (let y = 318; y <= 566; y += 8) ctx.lineTo(wall(y) + d, y); })); // the walls, and three vaults that cross
        for (const [x0, y0, x1, y1, x2, y2] of [[-112, 540, -38, 716, 112, 664], [112, 540, 38, 716, -112, 664], [-100, 572, 0, 742, 100, 572]]) for (const [d, w] of [[0, 3.2], [7, 1.3], [-6, 1.1]]) line(w, .75, () => { ctx.moveTo(x0, y0 + d); ctx.quadraticCurveTo(x1, y1 + d, x2, y2 + d); });
        for (let i = -6; i <= 6; i++) { const top = 704 - 2.1 * i * i * .62 + (i % 2 ? 9 : 0); shape(ctx, glass(q, .42), [[i * 15.4 - 5, top], [i * 15.4 + 5, top], [i * 16.6 + 5.6, 766], [i * 16.6 - 5.6, 766]]); } // steps
        for (let y = 306, j = 0; y < 742; y += 24, j++) pair(ctx, () => { for (let i = 0; i < 3; i++) { const x = wall(y) + 9 + (i + (j % 2) / 2) * 33 - 16 * (j % 2 && !i ? 0 : 0); if (y > 640 && x < 104) continue; box(ctx, glass(q, .3 + .22 * hash(i, j, 271)), x, y, 27, 10); } }); // tiles
      }); three(ctx, S, part, c.second, 1);
    }, shorts(ctx, S, c, part) { threeDown("second")(ctx, S, c, part); } },

    // Hilo, for girls: another colour on the lower half of the sides
    kante: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => { shape(ctx, c.second, [[HALF + 1, 486], [118, 486], [107, 500], [105, 766], [HALF + 1, 766]]); mesh(ctx, glass(pale(c.second, .3), .5), [124, 500, HALF, 742]); }));
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, c.second, o - 20, 236, 40, 150); } },

    // Tiro 26 League: a sickle on the front of each shoulder
    sichel: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.second, 334); if (arm(part)) return;
      both(ctx, F, () => { path(ctx, c.second, () => { ctx.moveTo(47, 186); ctx.bezierCurveTo(49, 226, 54, 254, 64, 282); ctx.bezierCurveTo(80, 318, 98, 360, 106, 438); ctx.bezierCurveTo(116, 384, 116, 340, 104, 306); ctx.bezierCurveTo(98, 292, 92, 282, 88, 270); ctx.bezierCurveTo(78, 240, 73, 214, 71, 186); }); });
    }, shorts: threeDown("second") },

    // Tiro 24: a wedge on each side that opens towards the hem
    keil: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.second, 372); if (arm(part)) return; for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => { path(ctx, c.second, () => { ctx.moveTo(122, 418); ctx.bezierCurveTo(120, 540, 108, 640, 99, 766); ctx.lineTo(158, 766); ctx.bezierCurveTo(146, 640, 128, 540, 122, 418); }); ctx.strokeStyle = c.main; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(121, 470); ctx.bezierCurveTo(119, 580, 112, 660, 106, 766); ctx.stroke(); }));
    }, shorts: threeDown("second") },

    // F50: the band round the sleeve in two colours
    blitz: { cut: { collar: "main", cuff: "second" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.trim); if (!arm(part)) return; const to = end(part); box(ctx, c.second, 0, to - 62, S.w, 62); box(ctx, c.trim, 0, to - 42, S.w, 10);
    }, shorts: threeDown("trim") },

    // Adi365: only three short blades on each sleeve
    alltag: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (!arm(part)) return; const o = outer(part), m = part[0] === "r" ? 1 : -1, to = end(part); for (const i of [0, 1, 2]) { ctx.save(); ctx.translate(o + m * (i * 19 + 15), to - 27 - i * 5); ctx.rotate(m * .24); blade(ctx, c.second, 0, 0, -62 + i * 5, 11.5); ctx.restore(); }
    }, shorts(ctx, S, c, part) { const o = outer(part), m = part[0] === "r" ? 1 : -1; for (const i of [0, 1, 2]) { ctx.save(); ctx.translate(o + m * (i * 16 - 10), 372 - i * 4); ctx.rotate(m * .24); blade(ctx, c.second, 0, 0, -48 + i * 4, 9.5); ctx.restore(); } } },

    // Campeon 25: pinstripes on one half that light up and go out
    nadel: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.trim); if (arm(part)) return; panel(ctx, S, F, () => { for (let i = 0; i < 18; i++) { const x = 5 + i * 9.7, g = ctx.createLinearGradient(0, 296, 0, 738), k = .22 + .78 * smooth(0, 60, x) * smooth(180, 110, x), up = .1 + .16 * hash(i, 1, 280); g.addColorStop(0, glass(c.second, 0)); g.addColorStop(up, glass(c.second, k)); g.addColorStop(.5, glass(c.second, k * .7)); g.addColorStop(.78 + .2 * hash(i, 2, 280), glass(c.second, 0)); ctx.fillStyle = g; ctx.fillRect(x, 290, 5, 460); } });
    }, shorts: threeDown("trim") },

    // Hooped 26: hoops, the sleeves plain
    ringel: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      three(ctx, S, part, c.second, 340); if (arm(part)) return; for (const mid of [F, B]) panel(ctx, S, mid, () => { for (const y of [272, 345, 424, 503, 582, 661]) { const t = y === 272 ? 34 : 42; if (mid === F || y === 272 || y > 520) box(ctx, c.second, -HALF, y, HALF * 2, t); } });
    }, shorts: threeDown("second") },

    // ---- MIZORA
    // Basic, for women: a light patch where the sleeve begins, and light edges
    kata: { cut: { collar: "second", cuff: "second", thin: true }, shirt(ctx, S, c, part) {
      if (arm(part)) { const m = part[0] === "r" ? -1 : 1, x = m < 0 ? 113.5 : 3.4; shape(ctx, c.second, [[x + m * 4, 130], [x + m * 31, 142], [x + m * 27, 233], [x + m * 4, 233]]); shape(ctx, c.second, [[x + 110 - m * 3, 224], [x + 110 + m * 26, 224], [x + 110 + m * 15, 326], [x + 110 - m * 3, 336]]); return; }
      both(ctx, F, () => shape(ctx, c.second, [[92, 132], [119, 138], [119, 336], [106, 346], [99, 282]]));
    }, shorts(ctx, S, c, part) { const o = outer(part); shape(ctx, c.second, [[o - 14, 236], [o + 14, 236], [o + 9, 292], [o - 9, 286]]); } },

    // Team Training: one band that runs from the collar over the arm, and again from the arm to the hem
    kawa: { cut: { collar: "second", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { const o = outer(part), to = end(part); box(ctx, c.second, 0, 122.8 - 52, 118, 104); path(ctx, c.second, () => { ctx.moveTo(o - 25, 232); ctx.quadraticCurveTo(o - 19, 320, o - 15, to); ctx.lineTo(o + 15, to); ctx.quadraticCurveTo(o + 19, 320, o + 25, 232); }); return; }
      both(ctx, F, () => shape(ctx, c.second, [[30, 124], [118, 104], [118, 212], [30, 190]])); for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => path(ctx, c.second, () => { ctx.moveTo(HALF + 1, 300); ctx.lineTo(134, 300); ctx.bezierCurveTo(132, 420, 104, 520, 106, 766); ctx.lineTo(HALF + 1, 766); })));
    }, shorts(ctx, S, c, part) { const o = outer(part); path(ctx, c.second, () => { ctx.moveTo(o - 19, 236); ctx.quadraticCurveTo(o - 14, 310, o - 24, 388); ctx.lineTo(o + 24, 388); ctx.quadraticCurveTo(o + 14, 310, o + 19, 236); }); } },

    // Team Chiba: gusts, double lines across it and thin ones that shoot up through them
    hayate: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; const q = tone(c, .4); panel(ctx, S, F, () => {
        for (let j = 0; j < 34; j++) { const y = 290 + j * 13.4, l = -HALF - 40 * hash(j, 1, 290), m = -60 + 150 * hash(j, 2, 290), r = m + 10 + 46 * hash(j, 3, 290); for (const [a, b] of hash(j, 4, 290) > .35 ? [[l, m], [r, HALF]] : [[hash(j, 5, 290) > .5 ? -HALF : -112 + 60 * hash(j, 6, 290), HALF]]) { box(ctx, glass(q, .92), a, y, b - a, 3.5); box(ctx, glass(q, .7), a + 9, y + 5.4, b - a - 24 * hash(j, 7, 290), 1.3); } }
        ctx.strokeStyle = glass(q, .9); for (let i = 0; i < 40; i++) { const x = -176 + 200 * hash(i, 4, 291) ** 1.2, y = 772 - 330 * hash(i, 1, 291) ** 1.5 * (x < -40 ? 1 : .35), l = 50 + 330 * hash(i, 2, 291) ** 1.5; ctx.lineWidth = 1.2 + 1.5 * hash(i, 3, 291); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l * .62, y - l * .78); ctx.stroke(); } });
    }, shorts(ctx, S, c, part) { const o = outer(part), q = tone({ main: c.shorts, second: c.main }, .3); for (let j = 0; j < 10; j++) { const l = 14 + 18 * hash(j, 1, 292); box(ctx, q, o - l, 250 + j * 13.4, l * 1.8, 3.2); } } },

    // Team Meisaigara ("camouflage"): arms in another colour, and patches of herringbone that drift over the cloth
    kasumi: { cut: { collar: "main", cuff: "second", thin: true }, shirt(ctx, S, c, part) {
      if (arm(part)) { box(ctx, c.second, 0, 0, S.w, 660); return; } const T = rgb(mix(c.main, c.trim, .9)), f = ahead(S);
      pixels(ctx, [0, 300, S.w, 766], (x, y) => { const u = turn(S, x, 9), lean = y / 62 + u * .9 * (f(x) > 0 ? 1 : 1), a = noise(u * 1, lean, 999, 300) * .7 + noise(turn(S, x, 27), y / 21, 27, 301) * .3, near = smooth(330, 560, y + 46 * Math.sin(turn(S, x, TAU))) * (f(x) > -.2 ? 1 : .6), on = smooth(.56, .58, a * lerp(.8, 1.04, near)), zig = Math.abs((((x / 15) % 1) + 1) % 1 - .5) * 15, row = ((y + zig * .9) % 5.4) < 2.7 ? 1 : .42; return [T[0], T[1], T[2], on * row * near]; }, 1.25);
      both(ctx, F, () => { path(ctx, c.second, () => { ctx.moveTo(47, 30); ctx.lineTo(45, 210); ctx.bezierCurveTo(48, 272, 72, 318, 92, 366); ctx.quadraticCurveTo(106, 400, 120, 438); ctx.lineTo(120, 30); }); }); panel(ctx, S, F, () => pair(ctx, () => shape(ctx, c.second, [[112, 416], [118, 432], [HALF + 1, 300], [HALF + 1, 262], [112, 262]])));
      panel(ctx, S, B, () => pair(ctx, () => path(ctx, c.second, () => { ctx.moveTo(52, 262); ctx.bezierCurveTo(74, 300, 102, 352, 120, 432); ctx.lineTo(HALF + 1, 300); ctx.lineTo(HALF + 1, 262); })));
    }, shorts(ctx, S, c, part) { const o = outer(part); path(ctx, c.second, () => { ctx.moveTo(o - 16, 236); ctx.quadraticCurveTo(o - 10, 310, o - 2, 388); ctx.lineTo(o + 2, 388); ctx.quadraticCurveTo(o + 10, 310, o + 16, 236); }); } },

    // Team Game Iwata: a sash from the arm to the collar that breaks up into pinstripes towards the other shoulder
    obi: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const lines = (x0, n, k0, top, foot) => { for (let i = 0; i < n; i++) { const t = i / n, w = lerp(5.2, 1.4, t ** .7), x = x0 + i * 10.6 + (i < 3 ? 0 : 2); ctx.strokeStyle = glass(c.second, lerp(1, k0, t)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, foot(x)); ctx.lineTo(x + (foot(x) - top) * .92, top); ctx.stroke(); } };
      if (arm(part)) { if (part[0] === "l") { for (let i = 0; i < 7; i++) box(ctx, glass(c.second, .62 - i * .07), 3.4, 224 - i * 21, 74 - i * 6, 2.6 * 1.5); } return; }
      ctx.save(); ctx.beginPath(); ctx.rect(3, 30, 234.4, 500); ctx.clip(); ctx.translate(F, 0);
      shape(ctx, c.second, [[-118, 462], [-118, 380], [8, 243], [70, 243], [70, 258]]); lines(-103, 27, .45, 240, x => 452 - 92 * smooth(-110, 70, x) - 20 * smooth(60, 150, x));
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = glass(c.second, .75 - i * .1); ctx.lineWidth = 2.4 - i * .25; const d = 12 + i * 11; ctx.beginPath(); ctx.moveTo(-118, 380 - d); ctx.lineTo(-118 + (380 - d - 278) * .92, 278); ctx.stroke(); } ctx.restore();
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.save(); ctx.beginPath(); ctx.rect(o - 24, 236, 48, 150); ctx.clip(); for (let i = 0; i < 9; i++) { ctx.strokeStyle = glass(c.second, 1 - i * .08); ctx.lineWidth = i ? 4.4 - i * .4 : 15; const y = 380 - i * 10 - (i ? 8 : 0); ctx.beginPath(); ctx.moveTo(o - 30, y + 26); ctx.lineTo(o + 30, y - 26); ctx.stroke(); } ctx.restore(); } },

    // ---- PUMARA
    // a goalkeeper's shirt of 2025: a net of cells, the same left and right, that grows out of a spine
    panal: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      const a = arm(part), q = rgb(tone(c, .3)), D = rgb(deep(tone(c, .3), .34)), G = a ? 27 : 31, seed = a ? 311 : 310;
      const spots = []; for (let i = -2; i <= 14; i++) for (let j = -2; j <= 27; j++) { const k = Math.abs(i), s = k ? 1 : 0; spots[(i + 2) * 30 + j + 2] = [i + Math.sign(i) * .62 * (hash(k, j, seed) - .5), j + (k % 2 ? .5 : 0) + s * .7 * (hash(k, j, seed + 1) - .5)]; }
      pixels(ctx, [0, a ? 0 : 30, S.w, a ? end(part) : 766], (x, y) => { const mid = a ? outer(part) : S.front, u = Math.abs((((x - mid) / S.per + 1.5) % 1) - .5) * S.per / G, v = (a && y < 238 ? 238 - (238 - y) / 2.1 : !a && y < 278 ? 278 - (278 - y) / 2.07 : y) / G, i0 = Math.round(u), j0 = Math.floor(v); let p = 99, n = 99; for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const t = spots[(i + 2) * 30 + j + 2], dx = u - t[0], dy = v - t[1], e = Math.sqrt(dx * dx + dy * dy); if (e < p) { n = p; p = e; } else if (e < n) n = e; } const gap = (n - p) * G / 2, spur = smooth(.6, .78, noise(u * 1.9, v * 1.9, 999, seed + 2)); return gap < 1.8 + 2.3 * spur ? [...blend(q, D, spur * .8), .72 + .2 * spur] : [...q, .2 * smooth(.45, .8, noise(u * .7 + 7, v * .7, 999, seed + 3))]; }, 1.5);
      if (a) { const i = part[0] === "r" ? 278.6 : 58.4; box(ctx, c.trim, i - 26, 276, 52, end(part) - 276); } else for (const mid of [F, B]) panel(ctx, S, mid, () => pair(ctx, () => path(ctx, c.trim, () => { ctx.moveTo(HALF + 1, 300); ctx.lineTo(142, 300); ctx.quadraticCurveTo(146, 400, HALF + 1, 452); }))); if (!a) box(ctx, c.trim, 0, 731, S.w, 11);
    }, shorts(ctx, S, c, part) { const o = outer(part); box(ctx, c.trim, o - 3, 236, 6, 150); } },

    // Team Ultimate: scales of dots, the same left and right, down a spine
    escama: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; const scale = (x, y) => {
        const u = Math.abs((((x - S.front) / S.per * 2 + 2.5) % 1) - .5) * S.per / 2, wide = 1 + u / 240; let best = 0; // (from the middle of the front and of the back to the side seams)
        for (const o of [0, 1]) { const s = (y + 46 * Math.sin(u / 41 + .3) - u * .42) / 86 + o * .5, j = Math.floor(s), r = s - j, w = 46 * wide, q = u / w + (o ? .5 : 0) + .2 * Math.sin(j * 2.1 + o), n = Math.round(q), d = Math.abs(q - n) * 2, side = (q - n) * 2, tip = 1.04 - .9 * Math.abs(d) ** 1.5 + .22 * side; if (r < tip) best = Math.max(best, (1.2 * (1 - r / tip) ** .9 * smooth(.02, .07, r) - .3 * smooth(.25, .0, Math.abs(side - .12)) * smooth(.1, .5, r)) * (.55 + .6 * hash(n, j, 321 + o))); } return best * (.85 + .3 * noise(u / 40, y / 60, 999, 320)); };
      dots(ctx, [0, 278, S.w, 766], scale, c.second, 4.6); dots(ctx, [0, 158, 240, 280], (x, y) => { const u = Math.abs(x - F); return u < 50 ? 0 : .9 * smooth(158, 250, y) * (.4 + .6 * Math.abs(Math.sin(u / 13 + y / 60))); }, c.second, 4.6);
    }, shorts(ctx, S, c, part) { const o = outer(part); dots(ctx, [o - 24, 238, o + 24, 388], (x, y) => { const s = (y + 9 * Math.cos((x - o) / 24 * Math.PI)) / 26, r = s - Math.floor(s); return 1.1 * (1 - r) * smooth(26, 14, Math.abs(x - o)); }, mix(c.shorts, c.second, .9), 4.6); } },

    // teamGoal Graphic: slanted bars that break up into dots on one side, the sleeves and the sides plain
    rafaga: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) return; const bars = mid => (x, y) => { const u = x - mid, q = (u * .66 + y * .75) / 47, i = Math.floor(q), r = q - i, w = .14 + .34 * hash(i, 1, 330), along = (u * .75 - y * .66) / 150, k = .62 + .6 * smooth(.3, .6, noise(along + 9, i * 3.7, 999, 331)); return Math.abs(u) > 106 ? 0 : (r < w ? 1.1 : 1.02 - (r - w) / (.12 + .2 * hash(i, 2, 330))) * k * smooth(.0, .05, r); };
      dots(ctx, [F - 110, 278, F + 110, 766], bars(F), c.second, 4.6); dots(ctx, [B - 110, 530, B + 110, 766], (x, y) => bars(B)(x, y) * smooth(530, 640, y), c.second, 4.6); seam(ctx, deep(c.main, .45), () => 106, 1.6, 286);
    }, shorts(ctx, S, c, part) { const o = outer(part); ctx.save(); ctx.beginPath(); ctx.rect(o - 20, 236, 40, 150); ctx.clip(); for (let i = 0; i < 6; i++) { ctx.strokeStyle = c.second; ctx.lineWidth = 7 + 7 * hash(i, 1, 332); ctx.beginPath(); ctx.moveTo(o - 30, 272 + i * 25); ctx.lineTo(o + 30, 240 + i * 25); ctx.stroke(); } ctx.restore(); } },

    // ---- HUMMELA, after Hummel's
    // Logo, a plain set: only the chevrons on the arms and on the shorts
    vinkel: { cut: { collar: "main", cuff: "main" }, shirt(ctx, S, c, part) { if (arm(part)) wings(ctx, c.second, outer(part), end(part) - 96, 2); },
      shorts(ctx, S, c, part) { wings(ctx, c.second, outer(part), 262, 2); } },

    // Triumph: rain that a dry brush drove across the front, chevrons on the shoulders
    regn: { cut: { collar: "trim", cuff: "main" }, shirt(ctx, S, c, part) {
      if (arm(part)) { wings(ctx, ink(c), outer(part), 250, 2, 29, 24, 19, 15); return; }
      panel(ctx, S, F, () => { ctx.beginPath(); ctx.moveTo(-HALF, 1024); ctx.lineTo(-HALF, 420); for (const p of [[-118, 400], [-92, 326], [-62, 270], [62, 270], [92, 326], [118, 400], [HALF, 420], [HALF, 1024]]) ctx.lineTo(...p); ctx.clip();
        const fall = (x, y, l, w, color, rough, s) => { const pts = []; for (let i = 0; i <= 4; i++) pts.push([x + l * .56 * i / 4 + w * .22 * (hash(i, 1, s) - .5), y + l * .83 * i / 4]); ribbon(ctx, color, pts, [w * .25, w, w * .8, w * .55, 0], rough, s); };
        for (const [x, y, l, w] of [[-112, 290, 260, 30], [-176, 372, 240, 22], [-60, 410, 320, 26], [30, 274, 190, 30], [84, 400, 220, 18], [-150, 560, 230, 30], [-30, 590, 190, 20], [70, 560, 210, 26], [-96, 250, 420, 11], [60, 256, 260, 12]]) fall(x, y, l, w, c.second, .3, Math.round(x + y) + 400);
        for (let i = 0; i < 74; i++) { const x = -250 + 420 * hash(i, 1, 340), y = 262 + 440 * hash(i, 2, 340), l = 34 + 130 * hash(i, 3, 340) ** 1.7; fall(x, y, l, 2 + 3.6 * hash(i, 4, 340) ** 2, i % 4 ? glass(c.trim, .9) : mix(c.second, c.trim, .5), .35, i + 500); } });
    }, shorts(ctx, S, c, part) { wings(ctx, ink({ main: c.shorts }), outer(part), 268, 2); } },
  };
})());
