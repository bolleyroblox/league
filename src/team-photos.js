// The teams' own photos (2026-12-27, the user: "we can have the teams send their own team photos"). The sheet's Teams tab has a
// column "Photo" with a link to the picture. It's fetched once and kept here, so the page never loads anything from somebody else's
// server, the picture can't change behind our back, and a link that stops working later (Discord's do) doesn't matter. A new link
// replaces it, an emptied cell removes it.
const MOST = 8e6, PART = 1e6; // bytes: the biggest picture, and how much goes into one row (a row holds 2 MB at most)
const AGAIN = 10 * 60e3; // milliseconds until a link that didn't work is tried again

// the picture behind a link people copy: Google Drive's and Imgur's lead to a page, not to the picture
export function direct(link) {
	let u; try { u = new URL(String(link).trim()); } catch { return null; }
	if (u.protocol !== "https:" || u.username || u.password) return null;
	const drive = /^(drive|docs)\.google\.com$/.test(u.hostname) && (/\/d\/([\w-]{20,})/.exec(u.pathname)?.[1] || u.searchParams.get("id"));
	if (drive) return "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(drive);
	const imgur = /^(www\.)?imgur\.com$/.test(u.hostname) && /^\/(\w{5,8})$/.exec(u.pathname);
	return imgur ? `https://i.imgur.com/${imgur[1]}.jpg` : u.href;
}
// what it really is, by its first bytes (never by what the other server says)
export function kind(b) {
	if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
	if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "image/png";
	const word = i => String.fromCharCode(...b.subarray(i, i + 4));
	return b.length > 12 && word(0) === "RIFF" && word(8) === "WEBP" ? "image/webp" : null;
}
async function fetchPicture(link) {
	const url = direct(link); if (!url) throw new Error("not a link (it has to start with https://)");
	const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20e3) }); if (!r.ok) throw new Error("the link answers " + r.status);
	const big = "bigger than " + MOST / 1e6 + " MB"; if (Number(r.headers.get("Content-Length") || 0) > MOST) throw new Error(big);
	const parts = []; let size = 0;
	for (const reader = r.body.getReader(); ;) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > MOST) { await reader.cancel(); throw new Error(big); } parts.push(value); }
	const bytes = new Uint8Array(size); let at = 0; for (const p of parts) { bytes.set(p, at); at += p.length; }
	const type = kind(bytes); if (!type) throw new Error("no JPG, PNG or WebP picture at that link (is it shared with everyone who has the link?)");
	return { type, bytes };
}

export class Album {
	constructor(home) {
		this.home = home; this.busy = null;
		home.sql.exec("CREATE TABLE IF NOT EXISTS team_photos (team TEXT PRIMARY KEY, link TEXT, type TEXT, stamp TEXT, note TEXT, at INTEGER)");
		home.sql.exec("CREATE TABLE IF NOT EXISTS team_photo_parts (team TEXT, part INTEGER, data BLOB, PRIMARY KEY (team, part))");
	}
	all() { return Object.fromEntries(this.home.rows("SELECT * FROM team_photos").map(r => [r.team, r])); }
	url(row) { return row?.stamp ? `/api/team/${row.team}/photo?v=${row.stamp}` : ""; }
	status() { return Object.values(this.all()).map(r => ({ team: r.team, photo: !!r.stamp, problem: r.note || undefined })); }

	// after every look at the sheet: what's new is fetched. One look at a time
	check(teams) { return (this.busy ??= this.look(teams).finally(() => { this.busy = null; })); }
	async look(teams) {
		const { sql } = this.home, had = this.all(); let news = false;
		for (const team of Object.keys(had)) if (!teams.find(t => t.short === team)?.photo) {
			sql.exec("DELETE FROM team_photos WHERE team = ?", team); sql.exec("DELETE FROM team_photo_parts WHERE team = ?", team); news ||= !!had[team].stamp;
		}
		for (const { short, photo } of teams) {
			const old = had[short]; if (!photo || (old && old.link === photo && (!old.note || Date.now() - old.at < AGAIN))) continue;
			try {
				const { type, bytes } = await fetchPicture(photo), stamp = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join("");
				sql.exec("DELETE FROM team_photo_parts WHERE team = ?", short);
				for (let i = 0; i * PART < bytes.length; i++) sql.exec("INSERT INTO team_photo_parts (team, part, data) VALUES (?, ?, ?)", short, i, bytes.slice(i * PART, (i + 1) * PART).buffer);
				sql.exec("INSERT OR REPLACE INTO team_photos (team, link, type, stamp, note, at) VALUES (?, ?, ?, ?, '', ?)", short, photo, type, stamp, Date.now()); news = true;
			} catch (e) { // (the picture they had stays up)
				console.warn(`team photo of ${short}: ${e.message}`);
				sql.exec("INSERT OR REPLACE INTO team_photos (team, link, type, stamp, note, at) VALUES (?, ?, ?, ?, ?, ?)", short, photo, old?.type || "", old?.stamp || "", String(e.message).slice(0, 160), Date.now());
			}
		}
		if (news) this.home.tell({ t: "league" });
		return news;
	}
	serve(team) {
		const row = this.all()[team]; if (!row?.stamp) return null;
		const parts = this.home.rows("SELECT data FROM team_photo_parts WHERE team = ? ORDER BY part", team).map(r => new Uint8Array(r.data));
		return new Response(new Blob(parts), { headers: { "Content-Type": row.type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'" } });
	}
}
