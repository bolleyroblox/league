// A PNG's pixels (2027-01-01): 8 bits a channel, RGB or RGBA, not interlaced, which is what Roblox's pictures are. null for any other kind.
// Gives { w, h, at(x, y) -> [red, green, blue] }
export async function pixels(b) {
	const view = new DataView(b.buffer, b.byteOffset, b.length), parts = []; let pos = 8, w = 0, h = 0, ch = 0;
	while (pos + 12 <= b.length) {
		const size = view.getUint32(pos), type = String.fromCharCode(...b.subarray(pos + 4, pos + 8)), d = b.subarray(pos + 8, pos + 8 + size);
		if (type === "IHDR") { w = view.getUint32(pos + 8); h = view.getUint32(pos + 12); ch = { 2: 3, 6: 4 }[d[9]] || 0; if (d[8] !== 8 || d[12] || !ch || w * h > 4e6) return null; }
		else if (type === "IDAT") parts.push(d); else if (type === "IEND") break;
		pos += 12 + size;
	}
	if (!ch) return null;
	const raw = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer()), row = w * ch, out = new Uint8Array(row * h);
	for (let y = 0; y < h; y++) { // (every line is packed in one of five ways)
		const way = raw[y * (row + 1)];
		for (let x = 0; x < row; x++) {
			const i = y * row + x, left = x >= ch ? out[i - ch] : 0, up = y ? out[i - row] : 0, both = x >= ch && y ? out[i - row - ch] : 0; let guess = 0;
			if (way === 1) guess = left; else if (way === 2) guess = up; else if (way === 3) guess = (left + up) >> 1;
			else if (way === 4) { const p = left + up - both, a = Math.abs(p - left), b2 = Math.abs(p - up), c = Math.abs(p - both); guess = a <= b2 && a <= c ? left : b2 <= c ? up : both; }
			out[i] = raw[y * (row + 1) + 1 + x] + guess;
		}
	}
	return { w, h, at: (x, y) => { const i = (y * w + x) * ch; return [out[i], out[i + 1], out[i + 2]]; } };
}
