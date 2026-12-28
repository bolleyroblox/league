// The jersey maker's player: Bolley's own rig (2026-12-28, the user: "can we use our own rig from the bolley game? with the fake head, with
// its idle animation aswell"). The sizes, joints and the idle are the ones of BotMale in the game (1 = a stud), the round head with the smile
// is its FakeHead. The shapes are built here from those measurements. Drawn with WebGL, no library.
//   const stage = Stage(canvas);  stage.set(part, picture);  stage.look("front");  stage.hold(true): the idle waits
//   stage.wear({ fit: "tight" | "loose", arms: "" | "u" (undershirt) | "l" (long), suits: { torso, ra, la, rl, ll } }): how the jersey is worn. suits: which parts can be loose
//   stage.pick(x, y) -> { part, x, y }: what's under a point of the screen, in the picture's pixels
//   stage.pan(dx, dy): the camera goes along with the mouse (screen pixels); stage.zoom(f, x, y): nearer to that point; stage.visit(part, x, y, w): to a logo
let LOOSE = ""; // the loose jersey (kits/loose.b64: made in Blender for the game, bk\gear\loose), five pieces as numbers; build.py puts it there
let IDLE = []; // the idle: a look every 0.1 s (kits/idle.json; build.py puts it there): x y z of every joint in tenths of a degree, the hips' place too
const Stage = canvas => {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, preserveDrawingBuffer: true }); if (!gl) return null;
  const { TORSO, LIMB } = Kit, R = .07, GROW = .03, rad = Math.PI / 180;

  // ---- matrices (columns first)
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }, chain = (...m) => m.reduce(mul);
  const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }, ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const invert = m => { const n = 4, r = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => m[j * 4 + i]), ...Array.from({ length: n }, (_, j) => +(i === j))]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(r[i][c]) > Math.abs(r[p][c])) p = i; [r[c], r[p]] = [r[p], r[c]]; const d = r[c][c]; r[c] = r[c].map(v => v / d); for (let i = 0; i < n; i++) if (i !== c) { const f = r[i][c]; r[i] = r[i].map((v, k) => v - f * r[c][k]); } } return new Float32Array(Array.from({ length: 16 }, (_, k) => r[k % 4][4 + (k >> 2)])); };

  // ---- the joints: [its own middle at rest, the part it hangs on, the joint seen from that part, the joint seen from itself]
  const BONES = { hips: [[0, -1.4475, 0]], chest: [[0, .4053, 0], "hips", [0, .492, 0], [0, -1.3608, 0]], head: [[0, 2.7118, 0], "chest", [0, 1.55, 0], [0, -.7565, 0]],
    armR: [[1.4994, .9946, 0], "chest", [1, 1.0826, 0], [-.4994, .4932, 0]], foreR: [[1.4994, -.672, 0], "armR", [0, -.9273, 0], [0, .7393, 0]], handR: [[1.4994, -1.5708, 0], "foreR", [0, -.7418, 0], [0, .157, 0]],
    armL: [[-1.5006, .9946, 0], "chest", [-1, 1.0826, 0], [.5006, .4932, 0]], foreL: [[-1.5006, -.672, 0], "armL", [0, -.9273, 0], [0, .7393, 0]], handL: [[-1.5006, -1.5708, 0], "foreL", [0, -.7418, 0], [0, .157, 0]],
    legR: [[.4998, -2.9037, 0], "hips", [.5, -.5025, 0], [0, .9537, 0]], shinR: [[.4998, -4.572, 0], "legR", [0, -.6487, 0], [0, 1.0196, 0]], footR: [[.4998, -5.4708, 0], "shinR", [0, -.7867, 0], [0, .1121, 0]],
    legL: [[-.5002, -2.9037, 0], "hips", [-.5, -.5025, 0], [0, .9537, 0]], shinL: [[-.5002, -4.572, 0], "legL", [0, -.6487, 0], [0, 1.0196, 0]], footL: [[-.5002, -5.4708, 0], "shinL", [0, -.7867, 0], [0, .1121, 0]] };
  const NAMES = Object.keys(BONES), TALL = 1.95, bones = {}; // (TALL: the rig's height scale; the hips sink that much deeper. bones: from the place at rest to the place now)
  function pose(seconds) {
    const n = IDLE.length - 1, t = n > 0 ? (seconds * 10) % n : 0, i = Math.floor(t), f = t - i, a = IDLE[i], b = IDLE[i + 1] || a, now = {}, at = k => (a ? a[k] + (b[k] - a[k]) * f : 0); let k = 0;
    for (const name of NAMES) { const [rest, on, c0, c1] = BONES[name], turn = chain(ry(at(k + 1) / 10 * rad), rx(at(k) / 10 * rad), rz(at(k + 2) / 10 * rad)); k += 3; let m;
      if (on) m = chain(now[on], move(...c0), turn, move(-c1[0], -c1[1], -c1[2])); else { m = mul(move(at(k) / 1000 * TALL, rest[1] + at(k + 1) / 1000 * TALL, at(k + 2) / 1000 * TALL), turn); k += 3; }
      now[name] = m; bones[name] = mul(m, move(-rest[0], -rest[1], -rest[2])); }
  }

  // ---- shapes. Every point: place (3), direction (3), pixel (2), how much it goes along with the part next door (1), shade (1)
  // a block with rounded edges. map: where on the picture it is: cols (which side the picture starts with, then each side's first pixel
  // and width), rows (top and bottom), top / low (the square for that end). open: an end that another block goes on from
  const AFTER = [[1, -1], [-1, -1], [-1, 1], [1, 1]]; // the sides are right, front, left, back; this is the corner after each
  function block([w, h, d], middle, map, grow, open = {}, along = () => 0) {
    const hw = w / 2 + grow, hd = d / 2 + grow, r = R + grow, arc = Math.PI / 2 * r, len = s => (s % 2 ? 2 * (hw - r) : 2 * (hd - r)), wide = s => len(s) + arc, first = map.first, P = [], I = [];
    // once round, the way the picture goes. A side's part of the picture is its flat piece and half of the corner before and after it
    const round = [], put = (n, frac, corner, angle) => { const c = map.cols[n], a = angle * rad; round.push({ x: c[0] + c[1] * frac, cx: AFTER[corner][0] * (hw - r), cz: AFTER[corner][1] * (hd - r), nx: Math.cos(a), nz: Math.sin(a) }); };
    for (let n = 0; n < 4; n++) { const s = (first + n) % 4, before = (s + 3) % 4, W = wide(s), a = -90 * s; for (const k of [2, 3]) put(n, (k - 2) / 4 * arc / W, before, a + 90 - 22.5 * k); put(n, arc / 2 / W, before, a); put(n, (arc / 2 + len(s)) / W, s, a); for (const k of [1, 2]) put(n, (arc / 2 + len(s) + k / 4 * arc) / W, s, a - 22.5 * k); }
    const rings = [], top = h / 2 + (open.top ? 0 : grow), low = -h / 2 - (open.low ? .012 : grow), from = open.top ? top : top - r, to = open.low ? low : low + r; // (blocks overlap a hair, so no light comes through the joint)
    if (!open.top) for (let k = 4; k > 0; k--) { const a = k * 22.5 * rad; rings.push({ y: top - r + Math.sin(a) * r, r: Math.cos(a) * r, up: Math.sin(a), out: Math.cos(a) }); }
    for (let k = 0; k <= 12; k++) rings.push({ y: from + (to - from) * k / 12, r, up: 0, out: 1 }); // (enough rows to bend)
    if (!open.low) for (let k = 1; k < 5; k++) { const a = k * 22.5 * rad; rings.push({ y: low + r - Math.sin(a) * r, r: Math.cos(a) * r, up: -Math.sin(a), out: Math.cos(a) }); }
    const spot = (g, q) => [q.cx + q.nx * g.r, g.y, q.cz + q.nz * g.r], row = y => map.rows[0] + (map.rows[1] - map.rows[0]) * Math.min(1, Math.max(0, .5 - y / h)), add = (x, y, z, ...rest) => P.push(x + middle[0], y + middle[1], z + middle[2], ...rest, along(Math.min(.5, Math.max(-.5, y / h))), 1);
    for (const g of rings) for (const q of round) add(...spot(g, q), q.nx * g.out, g.up, q.nz * g.out, q.x, row(g.y));
    // (every triangle is turned so that it looks outwards)
    const tri = (a, b, c) => { const v = i => P.slice(i * 10, i * 10 + 6), [A, B, C] = [v(a), v(b), v(c)], e = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], f = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; I.push(...(n[0] * (A[3] + B[3] + C[3]) + n[1] * (A[4] + B[4] + C[4]) + n[2] * (A[5] + B[5] + C[5]) < 0 ? [a, c, b] : [a, b, c])); };
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i + 1 < round.length; i++) { const a = j * round.length + i, b = a + round.length; tri(a, a + 1, b); tri(a + 1, b + 1, b); }
    const lid = (g, up, square) => { const at = P.length / 10, v = z => (up ? .5 - z / hd / 2 : .5 + z / hd / 2), one = (x, z) => add(x, g.y, z, 0, up ? 1 : -1, 0, ...(square ? [square[0] + square[2] * (.5 - x / hw / 2), square[1] + square[3] * v(z)] : [map.cols[0][0] + 20, map.rows[up ? 0 : 1]])); one(0, 0); for (const q of round) { const [x, , z] = spot(g, q); one(x, z); } for (let i = 0; i + 1 < round.length; i++) tri(at, at + 1 + i, at + 2 + i); };
    if (!open.top) lid(rings[0], true, map.top); if (!open.low) lid(rings.at(-1), false, map.low);
    return { P: new Float32Array(P), I: new Uint16Array(I) };
  }
  // the fake head: round, flat on top and below, its edges rounded. The face is a picture on its front
  function roundHead(middle, front) {
    const side = [[0, .754], [.26, .75], [.45, .728], [.58, .67], [.675, .57], [.735, .44], [.754, .31]], line = [...side, ...side.slice().reverse().map(([r, y]) => [r, -y])], P = [], I = [], N = 40, up = line.map(([r, y], i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return i === 0 ? [0, 1] : i === line.length - 1 ? [0, -1] : [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    line.forEach(([r, y], j) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), x = c * r, z = s * r; P.push(x + middle[0], y + middle[1], z + middle[2] - (front ? .004 : 0), c * up[j][0], up[j][1], s * up[j][0], (.5 - x / 1.508) * 256, (.5 - y / 1.508) * 256, 0, 1); } });
    for (let j = 0; j + 1 < line.length; j++) for (let i = 0; i < N; i++) { if (front && Math.sin((i + .5) / N * Math.PI * 2) > -.35) continue; const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
    return { P: new Float32Array(P), I: new Uint16Array(I) };
  }

  // ---- the player: which shape hangs on which joint, shows which picture, and bends with which neighbour
  // the torso's picture starts with the front, a limb's with the right side
  const T = { first: 1, cols: [[3.6, 233.4], [237, 117], [354, 233.6], [587.6, 116.8]] }, L = { first: 0, cols: [[3.4, 110.1], [113.5, 110.1], [223.6, 110], [333.6, 110.1]] }, NONE = { ...L, rows: [0, 0] };
  const curve = pts => h => { for (let i = 0; i + 1 < pts.length; i++) if (h <= pts[i + 1][0]) { const [a, u] = pts[i], [b, v] = pts[i + 1]; return u + (v - u) * Math.min(1, Math.max(0, (h - a) / (b - a))); } return pts.at(-1)[1]; };
  // how the game's body bends (measured): the share the neighbour has, from the bottom (-.5) to the top (.5) of a part
  const BEND = { chest: curve([[-.5, .823], [-.426, .679], [-.279, .594], [-.131, .407], [.016, .271], [.164, .125], [.311, .02], [.459, 0]]), hips: curve([[-.5, 0], [-.22, .02], [.08, .08], [.3, .13], [.5, .177]]), arm: curve([[-.5, .36], [-.265, .05], [0, 0]]), fore: curve([[.2, 0], [.5, .64]]), leg: curve([[-.5, .64], [-.266, .15], [-.15, .05], [0, 0]]), shin: curve([[.1, 0], [.5, .36]]) };
  const SKIN = [.8, .557, .412], WHITE = [.93, .94, .96], shapes = [];
  const upload = s => { s.vao = gl.createVertexArray(); gl.bindVertexArray(s.vao); const v = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, s.P, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 1, 32], [4, 1, 36]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }); const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.I, gl.STATIC_DRAW); gl.bindVertexArray(null); return s; };
  // of: the picture whose loose piece takes this part's cloth's place. Then the body under it is a little thinner at the top (thin), so nothing comes
  // through, and wears what still shows under the loose piece itself (kind under: the shorts under the shirt, the undershirt)
  const thin = (s, by, full) => { const { P } = s, h = i => (full ? 1 : Math.min(1, Math.max(0, (P[i + 1] - s.low) / (s.high - s.low) * 2.2 - .75))); for (let i = 0; i < P.length; i += 10) { const k = by * h(i); P[i] += P[i + 3] * k; P[i + 2] += P[i + 5] * k; if (P[i + 4] > .3 && !full) P[i + 1] += by; } return s; };
  const body = (bone, with_, along, size, part, map, open, at = BONES[bone][0], of = null) => { const at_ = grow => ({ ...block(size, at, map, grow, open, along), bone, with: with_, low: at[1] - size[1] / 2, high: at[1] + size[1] / 2 }); shapes.push(upload({ ...at_(0), color: SKIN, of, kind: "tight" })); if (part) shapes.push(upload({ ...at_(GROW), part, of, kind: "tight" }));
    if (of) { shapes.push(upload({ ...thin(at_(0), -.045, of === "torso"), color: SKIN, of, kind: "loose" })); if (bone === "hips" || bone.startsWith("arm")) shapes.push(upload({ ...thin(at_(bone === "hips" ? 0 : GROW), bone === "hips" ? -.03 : -.06, bone === "hips"), part, of, kind: "under" })); } };
  const thing = (bone, size, at, color) => shapes.push(upload({ ...block(size, at, NONE, 0), bone, color }));
  body("chest", "hips", BEND.chest, [2, 3.0899, 1], "torso", { ...T, rows: [278.6, 667.9], top: TORSO.cap }, { low: true }, undefined, "torso");
  body("hips", "chest", BEND.hips, [2, .8106, 1], "torso", { ...T, rows: [667.9, 760.5], low: [3.6, 760.5, 233.4, 241] }, { top: true }, [0, -1.545, 0], "torso"); // (1.0056 tall in the rig, but its top fifth is inside the chest)
  for (const [s, k, a, l] of [[1, "R", "ra", "rl"], [-1, "L", "la", "ll"]]) {
    body("arm" + k, "fore" + k, BEND.arm, [1, 1.9112, 1], a, { ...L, rows: [238, 463.7], top: LIMB.cap }, { low: true }, undefined, a); body("fore" + k, "arm" + k, BEND.fore, [1, 1.4287, 1], a, { ...L, rows: [463.7, 641.8] }, { top: true, low: true }); body("hand" + k, null, undefined, [1, .7589, 1], null, NONE, { top: true });
    body("leg" + k, "shin" + k, BEND.leg, [1, 1.9079, 1], l, { ...L, rows: [238, 463.7], top: LIMB.cap }, { low: true }, undefined, l); body("shin" + k, "leg" + k, BEND.shin, [1, 1.4287, 1], null, NONE, { top: true, low: true });
    const x = BONES["leg" + k][0][0]; thing("shin" + k, [1.05, .8, 1.05], [x, -4.94, 0], WHITE); thing("foot" + k, [1.09, .6, 1.13], [x, -5.5, -.03], WHITE); thing("foot" + k, [1.13, .15, 1.2], [x, -5.79, -.03], [.2, .22, .3]);
  }
  shapes.push(upload({ ...roundHead(BONES.head[0]), bone: "head", color: SKIN })); shapes.push(upload({ ...roundHead(BONES.head[0], true), bone: "head", part: "face", size: [256, 256] }));
  if (LOOSE) { const raw = Uint8Array.from(atob(LOOSE), c => c.charCodeAt(0)), d = new DataView(raw.buffer); let o = 0;
    for (const [part, bone, near_] of [["torso", "chest", "hips"], ["ra", "armR"], ["la", "armL"], ["rl", "legR"], ["ll", "legL"]]) { const n = d.getUint16(o, true), t = d.getUint16(o + 2, true), P = new Float32Array(n * 10), I = new Uint16Array(t * 3), S = Kit.shape(part); o += 4;
      for (let i = 0; i < n; i++, o += 15) { for (let q = 0; q < 3; q++) { P[i * 10 + q] = d.getInt16(o + q * 2, true) / 7000; P[i * 10 + 3 + q] = d.getInt8(o + 6 + q) / 127; } P[i * 10 + 6] = d.getUint16(o + 9, true) / 65535 * S.w; P[i * 10 + 7] = d.getUint16(o + 11, true) / 65535 * S.h; P[i * 10 + 8] = d.getUint8(o + 13) / 255; P[i * 10 + 9] = d.getUint8(o + 14) / 255; }
      for (let i = 0; i < t * 3; i++, o += 2) I[i] = d.getUint16(o, true); shapes.push(upload({ P, I, bone, with: near_, part, of: part, kind: "loose" })); } }
  // how it's worn, and which shapes that shows with which picture
  let worn = { fit: "tight", arms: "", suits: null };
  const isLoose = of => worn.fit === "loose" && !!LOOSE && (!worn.suits || worn.suits[of]) && !(of[1] === "a" && worn.arms === "l"), visible = s => !s.of || (s.kind === "tight" ? !isLoose(s.of) : isLoose(s.of) && (s.kind === "loose" || s.of === "torso" || worn.arms === "u"));
  const pictureOf = s => (s.part && s.part[1] === "a" && s.part.length === 2 && !(s.kind === "loose") ? s.part + worn.arms : s.part);
  const FLOOR = -5.92, face = Kit.canvas(256, 256); { const x = face.getContext("2d"); x.fillStyle = x.strokeStyle = "#0b0a0a"; for (const m of [-1, 1]) { x.beginPath(); x.ellipse(128 + m * 23.5, 72, 8.7, 17.5, 0, 0, 7); x.fill(); } x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(79, 156); x.bezierCurveTo(100, 214, 156, 214, 177, 156); x.stroke(); }

  // ---- drawing
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); return p; };
  const main = make(`layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t; layout(location=3) in float k; layout(location=4) in float s; uniform mat4 view, own, near; uniform vec2 size; out vec3 N, W; out vec2 U; out float D; void main(){ D = s; vec4 w = mix(own * vec4(p, 1.), near * vec4(p, 1.), k); W = w.xyz; N = mix(mat3(own) * n, mat3(near) * n, k); U = t / size; gl_Position = view * w; }`,
    `in vec3 N, W; in vec2 U; in float D; uniform sampler2D pic; uniform vec3 color, eye; uniform float dressed; out vec4 o;
    void main(){ vec3 n = normalize(N), v = normalize(eye - W); vec4 c = dressed > .5 ? texture(pic, U) : vec4(color, 1.); if (c.a < .02) discard; vec3 b = pow(c.rgb / c.a, vec3(2.2)) * mix(.45, 1., D);
      float key = max(dot(n, normalize(vec3(.55, .75, -.8))), 0.), fill = max(dot(n, normalize(vec3(-.8, .25, -.45))), 0.), back = max(dot(n, normalize(vec3(-.35, .5, .9))), 0.), sky = .5 + .5 * n.y;
      vec3 l = vec3(.40, .42, .47) * (.62 + .38 * sky) + vec3(.80, .78, .74) * key + vec3(.20, .23, .30) * fill + vec3(.52, .53, .56) * back; float rim = pow(1. - max(dot(n, v), 0.), 4.) * .10;
      o = vec4(pow(b * l + rim * (.25 + b), vec3(1. / 2.2)) * c.a, c.a); }`);
  const ground = make(`layout(location=0) in vec3 p; uniform mat4 view; out vec2 q; void main(){ q = p.xz; gl_Position = view * vec4(p, 1.); }`, `in vec2 q; out vec4 o; void main(){ vec2 d = (q - vec2(0., -.3)) * vec2(.62, .85); float a = .44 * exp(-dot(d, d) * .9); o = vec4(0., 0., .03 * a, a); }`);
  const at = (p, n) => gl.getUniformLocation(p, n), U = Object.fromEntries(["view", "own", "near", "size", "color", "eye", "dressed"].map(n => [n, at(main, n)])), GV = at(ground, "view");
  const floor = upload({ P: new Float32Array([[-6, -6], [6, -6], [6, 6], [-6, 6]].flatMap(([x, z]) => [x, FLOOR, z, 0, 1, 0, 0, 0, 0, 1])), I: new Uint16Array([0, 1, 2, 0, 2, 3]) });
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic"), tex = {}, still = matchMedia("(prefers-reduced-motion: reduce)"); let dirty = true, cam = { yaw: 0, pitch: 4 }, goal = null, inverse = null, held = false, clock = 0, before = 0;
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const set = (part, picture) => { const t = tex[part] ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); dirty = true; };
  set("face", face);
  function render(w, h, c, box) { // box: how much of the body has to fit, and its middle's height
    const f = 1 / Math.tan(13 * rad), aspect = w / h, dist = Math.max(box.h / 2, box.w / 2 / aspect) * f + 1, n = 1, fa = 90;
    const world = chain(move(0, 0, -dist), rx(c.pitch * rad), ry(c.yaw * rad + Math.PI), move(-(box.x || 0), -box.y, -(box.z || 0))); // (the front looks to -z, so the camera stands there)
    const view = mul(new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]), world), eye = invert(world).slice(12, 15);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(ground); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.uniformMatrix4fv(GV, false, view); gl.bindVertexArray(floor.vao); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    gl.useProgram(main); gl.uniformMatrix4fv(U.view, false, view); gl.uniform3fv(U.eye, eye);
    for (const dressed of [false, true]) for (const s of shapes) { if (!!s.part !== dressed || !visible(s)) continue; const name = pictureOf(s); if (dressed && !tex[name]) continue;
      gl.uniform1f(U.dressed, +dressed); gl.uniformMatrix4fv(U.own, false, bones[s.bone]); gl.uniformMatrix4fv(U.near, false, bones[s.with || s.bone]); if (dressed) { const k = s.size ? { w: s.size[0], h: s.size[1] } : Kit.shape(s.part); gl.uniform2f(U.size, k.w, k.h); gl.bindTexture(gl.TEXTURE_2D, tex[name]); } else gl.uniform3fv(U.color, s.color);
      gl.bindVertexArray(s.vao); gl.drawElements(gl.TRIANGLES, s.I.length, gl.UNSIGNED_SHORT, 0); }
    return view;
  }
  const WHOLE = { h: 11.1, w: 5.4, x: 0, y: -1.5, z: 0 }, near = { torso: { h: 5.7, w: 4.5, x: 0, y: .35, z: 0 }, whole: WHOLE }; let frameBox = { ...WHOLE }, boxGoal = null;
  function tick(now) {
    const gone = Math.min(.1, (now - before) / 1000); before = now;
    if (goal) { const k = 1 - Math.exp(-gone * 11); let d = ((goal.yaw - cam.yaw + 540) % 360) - 180; cam.yaw += d * k; cam.pitch += (goal.pitch - cam.pitch) * k; if (boxGoal) for (const q in frameBox) frameBox[q] += (boxGoal[q] - frameBox[q]) * k; if (still.matches) { cam.yaw += d * (1 - k); cam.pitch = goal.pitch; Object.assign(frameBox, boxGoal || {}); d = 0; } if (Math.abs(d) < .1 && (!boxGoal || Object.keys(frameBox).every(k => Math.abs(boxGoal[k] - frameBox[k]) < .01))) { goal = boxGoal = null; } dirty = true; }
    if (!held && !still.matches) { clock += gone; pose(clock); dirty = true; }
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k); if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; dirty = true; }
    if (dirty && w && h) { dirty = false; inverse = invert(render(w, h, cam, frameBox)); for (const s of shapes) s.now = null; }
    requestAnimationFrame(tick);
  }
  // what's under a point of the screen: the nearest piece of cloth and the picture's pixel there
  const placed = s => { if (s.now) return s.now; const { P } = s, a = bones[s.bone], b = bones[s.with || s.bone], o = s.now = new Float32Array(P.length / 10 * 3); for (let i = 0, j = 0; i < P.length; i += 10, j += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], k = P[i + 8]; for (let r = 0; r < 3; r++) { const u = a[r] * x + a[4 + r] * y + a[8 + r] * z + a[12 + r]; o[j + r] = k ? u + (b[r] * x + b[4 + r] * y + b[8 + r] * z + b[12 + r] - u) * k : u; } } return o; };
  function pick(clientX, clientY) {
    if (!inverse) return null; const q = canvas.getBoundingClientRect(), x = (clientX - q.left) / q.width * 2 - 1, y = 1 - (clientY - q.top) / q.height * 2, un = z => { const o = [0, 1, 2, 3].map(i => inverse[i] * x + inverse[4 + i] * y + inverse[8 + i] * z + inverse[12 + i]); return o.slice(0, 3).map(v => v / o[3]); };
    const O = un(-1), end = un(1), D = end.map((v, i) => v - O[i]); let best = null, close = Infinity;
    for (const s of shapes) { if (s.part === "face" || !visible(s)) continue; const V = placed(s), { P, I } = s;
      for (let i = 0; i < I.length; i += 3) { const A = I[i] * 3, B = I[i + 1] * 3, C = I[i + 2] * 3, e0 = V[B] - V[A], e1 = V[B + 1] - V[A + 1], e2 = V[B + 2] - V[A + 2], f0 = V[C] - V[A], f1 = V[C + 1] - V[A + 1], f2 = V[C + 2] - V[A + 2], g0 = D[1] * f2 - D[2] * f1, g1 = D[2] * f0 - D[0] * f2, g2 = D[0] * f1 - D[1] * f0, det = e0 * g0 + e1 * g1 + e2 * g2; if (Math.abs(det) < 1e-9) continue;
        const s0 = O[0] - V[A], s1 = O[1] - V[A + 1], s2 = O[2] - V[A + 2], u = (s0 * g0 + s1 * g1 + s2 * g2) / det; if (u < 0 || u > 1) continue; const h0 = s1 * e2 - s2 * e1, h1 = s2 * e0 - s0 * e2, h2 = s0 * e1 - s1 * e0, v = (D[0] * h0 + D[1] * h1 + D[2] * h2) / det; if (v < 0 || u + v > 1) continue;
        const t = (f0 * h0 + f1 * h1 + f2 * h2) / det; if (t > 0 && t < close - 1e-6) { close = t; const a = I[i] * 10, b = I[i + 1] * 10, c = I[i + 2] * 10; best = s.part ? { part: s.part, x: P[a + 6] * (1 - u - v) + P[b + 6] * u + P[c + 6] * v, y: P[a + 7] * (1 - u - v) + P[b + 7] * u + P[c + 7] * v } : null; } } }
    if (best) { const S = Kit.shape(best.part); best.x = S.x0 + ((((best.x - S.x0) % S.per) + S.per) % S.per); } return best;
  }
  // studs a pixel of the screen is, where the camera looks; and which way right and up are for it
  const grain = () => (2 * (Math.max(frameBox.h / 2, frameBox.w / 2 / (canvas.clientWidth / canvas.clientHeight)) + Math.tan(13 * rad))) / canvas.clientHeight;
  function shift(right, up) { const m = mul(rx(cam.pitch * rad), ry(cam.yaw * rad + Math.PI)), lim = { x: 2.6, y: 6, z: 1.6 }; ["x", "y", "z"].forEach((k, n) => { frameBox[k] = Math.min(k === "y" ? 3.4 : lim[k], Math.max(-lim[k], frameBox[k] + m[n * 4] * right + m[n * 4 + 1] * up)); }); dirty = true; }
  // the place on the body a pixel of a picture is at, and which way it looks there
  function spot(part, x, y) {
    for (const s of shapes) { if (s.part !== part || !visible(s)) continue; const { P, I } = s, V = placed(s); for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]], u = k => P[k * 10 + 6], v = k => P[k * 10 + 7], d = (u(b) - u(a)) * (v(c) - v(a)) - (u(c) - u(a)) * (v(b) - v(a)); if (Math.abs(d) < 1e-6) continue; const q = ((x - u(a)) * (v(c) - v(a)) - (u(c) - u(a)) * (y - v(a))) / d, r = ((u(b) - u(a)) * (y - v(a)) - (x - u(a)) * (v(b) - v(a))) / d; if (q < -1e-6 || r < -1e-6 || q + r > 1 + 1e-6) continue; const at = (A, w, n) => A[a * w + n] * (1 - q - r) + A[b * w + n] * q + A[c * w + n] * r; return { at: [0, 1, 2].map(n => at(V, 3, n)), look: [3, 4, 5].map(n => at(P, 10, n)) }; } }
    return null;
  }
  const VIEWS = { front: 0, back: 180, right: 90, left: -90 }; // (the player's own right and left)
  pose(0); requestAnimationFrame(tick);
  return { set, pick, wear(how) { worn = { ...worn, ...how }; dirty = true; for (const s of shapes) s.now = null; }, get worn() { return worn; }, hold(on) { held = on; }, look(yaw, how) { goal = { yaw: VIEWS[yaw] ?? yaw, pitch: 4 }; if (how) boxGoal = { ...near[how] }; dirty = true; }, spin(dx, dy) { goal = boxGoal = null; cam.yaw += dx; cam.pitch = Math.min(60, Math.max(-35, cam.pitch + dy)); dirty = true; },
    zoom(f, x, y) { goal = boxGoal = null; const h = Math.min(12.5, Math.max(1.1, frameBox.h * f)), k = h / frameBox.h, was = grain(); frameBox.h = h; frameBox.w *= k; if (x !== undefined) { const q = canvas.getBoundingClientRect(), less = was - grain(); shift((x - q.left - q.width / 2) * less, -(y - q.top - q.height / 2) * less); } dirty = true; },
    pan(dx, dy) { goal = boxGoal = null; const k = grain(); shift(-dx * k, dy * k); }, get grain() { return grain() * 117; }, // (117 pixels of a picture are a stud)
    visit(part, x, y, w) { const s = spot(part, x, y); if (!s) return; const [nx, ny, nz] = s.look, top = ny > .75, h = Math.min(5.6, Math.max(3.4, w / 117 * 8)); goal = { yaw: top ? 0 : Math.atan2(nx, -nz) / rad, pitch: top ? 38 : 6 }; boxGoal = { h, w: h * .8, x: s.at[0], y: s.at[1], z: s.at[2] }; dirty = true; }, get yaw() { return cam.yaw; },
    // a small picture of the player in these clothes, for the cards
    photo(pictures, w, h, c = { yaw: 22, pitch: 5 }, box = { h: 5.3, w: 4.4, y: .3 }, how = { fit: "tight", arms: "", suits: null }) { const kept = { ...tex }, was = worn, cw = canvas.width, ch = canvas.height; for (const k in tex) if (k !== "face") delete tex[k]; for (const k in pictures) set(k, pictures[k]); worn = how; pose(0); canvas.width = w; canvas.height = h; render(w, h, c, box); const out = Kit.canvas(w, h); out.getContext("2d").drawImage(canvas, 0, 0); for (const k in pictures) { gl.deleteTexture(tex[k]); delete tex[k]; } Object.assign(tex, kept); worn = was; pose(clock); canvas.width = cw; canvas.height = ch; if (inverse) render(cw, ch, cam, frameBox); dirty = true; return out; } };
};
