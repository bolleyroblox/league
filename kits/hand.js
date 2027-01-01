// The drawing hand behind the brands' shirts (brands.js, teamwear.js): bands, blades, side panels, paint pixel by pixel. They are added to Kit.tools.
// Where things are on the pictures: macora.js, at the top. On a shoulder seen from above the front is below; a sleeve's top (the square over its first side)
// has the arm's outside on the left for ra and on the right for la. Both tops are drawn 2.1 times as deep as they are wide.
Object.assign(Kit.tools, (() => {
  const { hash, noise, smooth, clamp, lerp, glass, deep, pale, mix, light, contrast, sheet, box, wave, outer, canvas, TAU } = Kit.tools, F = 120.3, B = 470.8, SIDES = [295.4, 646], TOP = 278.6;
  const arm = part => part !== "torso", end = part => (part.length === 3 ? 642 : 410), out = (S, part) => x => Math.cos(((x - outer(part)) / S.per) * TAU), ahead = S => x => Math.cos(((x - S.front) / S.per) * TAU); // (1 on the arm's outside; 1 on the front)
  const shape = (ctx, color, pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x, y)); ctx.closePath(); ctx.fill(); };
  const both = (ctx, mid, draw) => { for (const m of [1, -1]) { ctx.save(); ctx.translate(mid, 0); ctx.scale(m, 1); draw(m); ctx.restore(); } }; // the same on the left and on the right
  const round = (ctx, S, draw) => { for (const r of [-S.per, 0, S.per]) { ctx.save(); ctx.translate(r, 0); draw(); ctx.restore(); } }; // what goes on over the picture's edge
  const stripe = (width, key = "second") => (ctx, S, c, part) => box(ctx, c[key], outer(part) - width / 2, 236, width, 150);
  const tone = (c, t = .14) => (contrast(c.main, c.second) < 1.12 ? (light(c.main) < .3 ? pale(c.main, t) : deep(c.main, t)) : c.second); // (somebody picks the same colour twice: the pattern still shows)
  // a band along a bent line, its width running through ws. rough: torn edges
  const ribbon = (ctx, color, pts, ws, rough = 0, seed = 1) => {
    const n = rough ? 90 : 48, P = [pts[0], ...pts, pts.at(-1)], m = pts.length - 1, at = t => { const k = Math.min(m - 1, Math.floor(t * m)), f = t * m - k, [a, b, c, d] = [P[k], P[k + 1], P[k + 2], P[k + 3]]; return [0, 1].map(i => .5 * (2 * b[i] + (c[i] - a[i]) * f + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * f * f + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * f ** 3)); }, L = [], R = [];
    for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), q = at(Math.min(1, t + .01)), o = at(Math.max(0, t - .01)), dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, k = t * (ws.length - 1), j = Math.min(ws.length - 2, Math.floor(k)), w = lerp(ws[j], ws[j + 1], k - j) / 2, r = s => Math.max(0, w * (1 + rough * (hash(i, s, seed) - .5) * 2)); L.push([p[0] - dy / l * r(1), p[1] + dx / l * r(1)]); R.push([p[0] + dy / l * r(2), p[1] - dx / l * r(2)]); }
    shape(ctx, color, [...L, ...R.reverse()]);
  };
  // a leaf's blade, cut straight at its foot: Adimar's line. From (x, y0) to (x, y1), pointed at y1
  const blade = (ctx, color, x, y0, y1, w) => { const h = y1 - y0; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - w / 2, y0); ctx.lineTo(x + w / 2, y0); ctx.lineTo(x + w / 2, y0 + h * .72); ctx.quadraticCurveTo(x + w * .46, y0 + h * .9, x, y1); ctx.quadraticCurveTo(x - w * .46, y0 + h * .9, x - w / 2, y0 + h * .72); ctx.fill(); };
  // the flanks in another colour: edge(y) = how far from the middle of the front (and the back) they begin, 117 = at the seam
  const flanks = (ctx, color, edge, from = TOP - 4) => { for (const mid of [F, B]) both(ctx, mid, () => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(178, from); for (let y = from; y <= 766; y += 6) ctx.lineTo(edge(y), y); ctx.lineTo(178, 766); ctx.fill(); }); };
  const seam = (ctx, color, edge, w, from = TOP - 4, mids = [F, B]) => { ctx.strokeStyle = color; ctx.lineWidth = w; for (const mid of mids) both(ctx, mid, () => { ctx.beginPath(); for (let y = from; y <= 766; y += 6) ctx.lineTo(edge(y), y); ctx.stroke(); }); };
  const rgb = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16));
  // pixel by pixel: paint(x, y) -> [r, g, b, how much of it], on the piece from x0 to x1 and y0 to y1
  const pixels = (ctx, [x0, y0, x1, y1], paint, k = 2) => { const w = Math.ceil((x1 - x0) / k), h = Math.ceil((y1 - y0) / k), m = canvas(w, h), x = m.getContext("2d"), d = x.createImageData(w, h); for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) { const p = paint(x0 + i * k, y0 + j * k); d.data[o] = p[0]; d.data[o + 1] = p[1]; d.data[o + 2] = p[2]; d.data[o + 3] = p[3] * 255; } x.putImageData(d, 0, 0); ctx.imageSmoothingQuality = "high"; ctx.drawImage(m, x0, y0, w * k, h * k); };
  const blend = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  // paint that was poured and pulled: 0 .. 1, the same lines lie close where it was pulled
  const poured = (x, y, s, n = 999) => { const u = x / 84, v = y / 150, a = noise(u * 1.1 + 3, v * 1.3, n, s), b = noise(u * 1.3 + 9, v * 1.1 + 4, n, s + 1); return noise(u * .9 + 2.3 * a, v * 1.5 + 2.1 * b, n, s + 2); };
  // a net of triangles whose corners are a little off: draw(three corners, a number 0 .. 1 of its own)
  const facets = (S, nx, y0, rows, tall, seed, draw) => { const d = S.per / nx, P = (i, j) => { const m = ((i % nx) + nx) % nx; return [S.x0 + (i + (j % 2 ? .5 : 0) + .55 * (hash(m, j, seed) - .5)) * d, y0 + (j + .55 * (hash(m, j, seed + 1) - .5)) * d * tall]; }; for (let j = 0; j < rows; j++) for (let i = -1; i <= nx; i++) { const m = ((i % nx) + nx) % nx, odd = j % 2, A = P(i, j), C = P(i + 1, j), L = P(i + odd, j + 1), N = P(i + odd + 1, j + 1); draw([A, C, L], hash(m, j, seed + 2)); draw([C, N, L], hash(m, j, seed + 3)); } };
  const centre = t => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
  return { F, B, SIDES, TOP, arm, end, out, ahead, shape, both, round, stripe, tone, ribbon, blade, flanks, seam, rgb, pixels, blend, poured, facets, centre };
})());
