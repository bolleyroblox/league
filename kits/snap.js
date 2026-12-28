// Snapping while a logo is dragged (2026-12-28, the user: "add snapping when dragging around, with the options to turn it off, snap to another
// logo/text and to the jersey"). Only the sums, in the picture's pixels:
//   Snap.to(me, others, lines, reach, per) -> { x, y, guides }
// me and others = { x, y, hx, hy }: the middle and half the size. lines = [{ x or y, side }]: a line of the jersey for the middle (side 0), or for
// the left / top edge (-1) or the right / bottom edge (1). reach: how near is near enough. per: once round the body.
//   guides = [{ axis: "x" | "y", at, from, until }]: the lines to show, x = one that goes up and down
const Snap = (() => {
  const GAP = 8; // between two logos, one under the other or side by side
  // where things are on the jersey. The printed names and numbers and the maker's logo count as the jersey's
  const PRINTS = { torso: [{ x: 120.5, y: 450, hx: 38, hy: 42 }, { x: 470.5, y: 343, hx: 88, hy: 15 }, { x: 470.5, y: 441, hx: 62, hy: 70 }], rl: [{ x: 140.5, y: 341.5, hx: 23, hy: 20.5 }] };
  const LINES = { torso: [...[120.3, 295.4, 470.8, 646].map(x => ({ x, side: 0 })), { x: 13, side: -1 }, { x: 227.6, side: 1 }, { x: 364, side: -1 }, { x: 577.6, side: 1 }, { y: 722, side: 1 }] };
  const limb = (middle, low) => [...[58.4, 168.5, 278.6, 388.6].map(x => ({ x, side: 0 })), { y: middle, side: 0 }, { y: low, side: 1 }]; LINES.ra = LINES.la = limb(318, 382); LINES.rl = LINES.ll = limb(306, 364);
  const TWIN = { ra: "la", la: "ra", rl: "ll", ll: "rl" };
  // the same spot on the other half: the other side of the chest or the back, the other sleeve or leg
  const mirror = (part, o) => (part === "torso" ? { ...o, x: (o.x > 295 && o.x < 646 ? 941.6 : 240.6) - o.x } : { ...o, x: 337 - o.x });

  function to(me, others, lines, reach, per) {
    const best = {}, offer = (axis, at, line, o, cost) => { const d = Math.abs(at - me[axis]); if (d <= reach && (!best[axis] || d + cost < best[axis].d)) best[axis] = { d: d + cost, at, line, o }; };
    for (const q of others) { const o = { ...q, x: q.x + Math.round((me.x - q.x) / per) * per };
      for (const [axis, half, across, wide] of [["x", "hx", "y", "hy"], ["y", "hy", "x", "hx"]]) {
        offer(axis, o[axis], o[axis], o, 0); offer(axis, o[axis] - o[half] + me[half], o[axis] - o[half], o, reach * .3); offer(axis, o[axis] + o[half] - me[half], o[axis] + o[half], o, reach * .3); // middle on middle, edge on edge
        if (Math.abs(me[across] - o[across]) < me[wide] + o[wide]) for (const m of [-1, 1]) offer(axis, o[axis] + m * (o[half] + GAP + me[half]), o[axis] + m * (o[half] + GAP / 2), o, reach * .15); // next to it, with a little air
      } }
    for (const l of lines) { const axis = l.x !== undefined ? "x" : "y", half = axis === "x" ? "hx" : "hy", at = axis === "x" ? l.x + Math.round((me.x - l.x) / per) * per : l.y; offer(axis, at - l.side * me[half], at, null, l.side ? reach * .3 : 0); }
    const x = best.x ? best.x.at : me.x, y = best.y ? best.y.at : me.y, guides = [];
    for (const [axis, across, half, mid] of [["x", "y", "hy", y], ["y", "x", "hx", x]]) { const b = best[axis]; if (!b) continue; const a = [mid - me[half], mid + me[half]]; if (b.o) a.push(b.o[across] - b.o[half], b.o[across] + b.o[half]); else a.push(mid - 400, mid + 400); guides.push({ axis, at: b.line, from: Math.min(...a) - 6, until: Math.max(...a) + 6 }); }
    return { x, y, guides };
  }
  return { to, mirror, TWIN, PRINTS, LINES, GAP };
})();
