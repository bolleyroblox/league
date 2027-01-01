// The kit maker's service (2026-12-28, the user: "teams can add their logos and sponsors on it wherever they want, and request the
// jerseys to be put ingame from the same site"). It has to work without anybody's help, so there's nothing clever in here:
//
//   POST /api/kits                      a team asks for a jersey: { kind, team, who, discord, note, recipe, pics, shot } -> { code }. Everyone who's signed in
//                                       with Discord may, a few a day (src/discord.js; before that's set up: everyone). shot: how it looks, for the staff's channel
//                                       kind premade: the recipe draws it. kind custom: recipe = { idea, colors }, the staff makes it with them
//   GET  /api/kits/<code>               that request again, for whoever has the code: { kind, team, state, word, by, recipe, pics }
//   GET  /api/desk                      every request (from here on only with the password: secret DESK_KEY, header X-Kits-Key)
//   POST /api/desk/<code>/picture?set=team|libero&part=<part>    one finished picture (PNG) goes to Roblox -> { op }
//   GET  /api/desk/<code>/op?id=<op>    -> { id } once Roblox has it, {} until then
//   POST /api/desk/<code>/live          { team: 5 or 7 ids, libero: 0, 5 or 7, recipe | ink, liberoInk } this is the team's jersey now
//   POST /api/desk/<code>/talk          the staff is on it   /no { word }   /off: out of the game again
//
// A request is a recipe and the logos on it, never finished pictures: the desk's page draws those itself (kits/draw.js). Uploading needs a
// Roblox key that may write the group's assets (secret KIT_KEY, or PHOTO_KEY if that one may) and GROUP in wrangler.jsonc. Without it
// the desk does it by hand: download, upload, paste the ids. The sheet's Kit cell goes first: dress() only fills empty ones.
const PARTS = ["torso", "ra", "la", "rl", "ll", "ral", "lal"], NAMES = { torso: "torso", ra: "right arm", la: "left arm", rl: "right leg", ll: "left leg", ral: "long right arm", lal: "long left arm" };
const DESIGN = /^[a-z][a-z0-9-]{1,23}$/, HEX = /^#[0-9a-f]{6}$/, CODE = /^[A-Z0-9]{8}$/, LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // (no I, O, 0, 1: they get mixed up)
const MOST_PICS = 20, PIC = 460e3, SHOT = 420e3, MOST_ITEMS = 40, PICTURE = 4e6, ROOM = 300e6; // bytes; ROOM: all the logos of all requests together
const A_DAY = 6, WAITING = 150, DAY = 86400e3, OLD = 60 * DAY; // requests from one address a day, open ones in all, how long one nobody answers stays
export const MOST_BODY = 6.9e6;
const ASSETS = "https://apis.roblox.com/assets/v1/";

class Refused extends Error { constructor(text, status = 400) { super(text); this.status = status; } }
export const words = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
export const key = s => s.toLowerCase().replace(/\s+/g, " ");
const number = (v, from, to) => { if (!Number.isFinite(v)) throw new Refused("That isn't a jersey."); return Math.round(Math.min(to, Math.max(from, v)) * 10) / 10; };

// only what the page can draw, whatever was sent
export function recipe(raw, pics) {
	const no = () => { throw new Refused("That isn't a jersey."); }, colours = c => Object.fromEntries(["main", "second", "trim", "shorts", "ink"].map(k => [k, HEX.test(c?.[k]) ? c[k] : no()]));
	if (raw?.v !== 1 || !DESIGN.test(raw.design) || !Array.isArray(raw.items) || raw.items.length > MOST_ITEMS) no();
	return { v: 1, design: raw.design, colors: colours(raw.colors), libero: raw.libero ? colours(raw.libero) : null, items: raw.items.map(i => {
		const text = typeof i?.text === "string" ? words(i.text, 24) : ""; if (!i || !PARTS.slice(0, 5).includes(i.part) || !(text || (Number.isInteger(i.pic) && i.pic >= 0 && i.pic < pics))) no();
		return { part: i.part, x: number(i.x, 0, 708), y: number(i.y, 0, 1024), w: number(i.w, 4, 708), turn: number(i.turn, -180, 180), ...(i.flat === true && { flat: true }), ...(HEX.test(i.color) && { color: i.color }), ...(text ? { text } : { pic: i.pic }) };
	}) };
}
// what a team wants, in its own words
export function wish(raw) {
	const idea = String(raw?.idea ?? "").split(/\r?\n/).map(l => words(l, 1000)).join("\n").trim().slice(0, 1000); if (idea.length < 10) throw new Refused("Tell us a bit more about the jersey you want.");
	return { v: 1, idea, colors: (Array.isArray(raw.colors) ? raw.colors : []).filter(c => HEX.test(c)).slice(0, 4) };
}
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng = b => b.length > 60 && PNG.every((v, i) => b[i] === v), sizeOf = b => { const d = new DataView(b.buffer, b.byteOffset); return [d.getUint32(16), d.getUint32(20)]; };
function picture(p, custom) { // a logo as the page sends it: data:image/png;base64,... A custom jersey's examples may be photos too
	const m = (custom ? /^data:image\/(?:png|jpeg);base64,([A-Za-z0-9+/]+={0,2})$/ : /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/).exec(p?.data || ""); if (!m || m[1].length * .75 > PIC) throw new Refused("One of the logos is too big or isn't a picture.");
	const b = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)); const jpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, png = p.data.startsWith("data:image/png"); if (png ? !isPng(b) || sizeOf(b).some(v => v < 1 || v > (custom ? 1400 : 700)) : !jpg) throw new Refused("One of the logos is too big or isn't a picture."); return { name: words(p.name, 24), data: p.data };
}

export class Wardrobe {
	constructor(home) {
		this.home = home; const { sql } = home;
		sql.exec("CREATE TABLE IF NOT EXISTS kits (code TEXT PRIMARY KEY, team TEXT, who TEXT, note TEXT, recipe TEXT, state TEXT, word TEXT, ids TEXT, at INTEGER, done INTEGER, kind TEXT, discord TEXT)");
		sql.exec("CREATE TABLE IF NOT EXISTS kit_pics (code TEXT, n INTEGER, name TEXT, data TEXT, PRIMARY KEY (code, n))");
		sql.exec("CREATE TABLE IF NOT EXISTS kit_calls (who TEXT, at INTEGER)");
	}
	get roblox() { return this.home.env.KIT_KEY || this.home.env.PHOTO_KEY || ""; }
	get group() { return /^\d{3,14}$/.test(this.home.env.GROUP || "") ? this.home.env.GROUP : ""; }
	guest(code) { const g = this.home.rows("SELECT guest FROM kit_posts WHERE code = ?", code)[0]?.guest; return g ? JSON.parse(g) : null; } // who was signed in when it was sent
	find(code) { const [k] = CODE.test(code) ? this.home.rows("SELECT * FROM kits WHERE code = ?", code) : []; if (!k) throw new Refused("There's no request with that code.", 404); return k; }

	// counts what comes from one address (kept as a fingerprint, for a day at most). true = too many
	async often(request, what, most, span, add = true) {
		const { sql } = this.home, now = Date.now(), print = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(what + "|" + (request.headers.get("CF-Connecting-IP") || "") + "|bolley kits")), who = [...new Uint8Array(print)].slice(0, 9).map(b => b.toString(16).padStart(2, "0")).join("");
		sql.exec("DELETE FROM kit_calls WHERE at < ?", now - DAY); if (this.home.rows("SELECT COUNT(*) AS n FROM kit_calls WHERE who = ? AND at > ?", who, now - span)[0].n >= most) return true;
		if (add) sql.exec("INSERT INTO kit_calls (who, at) VALUES (?, ?)", who, now); return false;
	}

	async fetch(request, url, answer) { // answer: (data, status) => Response
		try { return answer(await this.route(request, url)); }
		catch (e) { if (!(e instanceof Refused)) console.warn("kits: " + e.stack); return answer({ error: e instanceof Refused ? e.message : "Something went wrong. Try again in a minute." }, e.status || 500); }
	}
	async route(request, url) {
		const [, , where, code = "", act = ""] = url.pathname.split("/"), post = request.method === "POST";
		const body = async max => { const b = new Uint8Array(await request.arrayBuffer()); if (b.length > max) throw new Refused("That's too big.", 413); return b; }, data = async max => { try { return JSON.parse(new TextDecoder().decode(await body(max))) || {}; } catch (e) { if (e instanceof Refused) throw e; throw new Refused("That isn't a jersey."); } };
		if (where === "kits") {
			if (post && !code) return this.ask(request, await data(MOST_BODY));
			if (post || !code) throw new Refused("not found", 404);
			if (await this.often(request, "look", 200, 3600e3)) throw new Refused("Too many tries. Come back in an hour.", 429);
			const k = this.find(code), by = this.guest(code); return { code: k.code, kind: k.kind, team: k.team, state: k.state, word: k.word, by: by?.name || "", recipe: JSON.parse(k.recipe), pics: this.home.rows("SELECT name, data FROM kit_pics WHERE code = ? ORDER BY n", code) };
		}
		// the desk (index.js has checked the password)
		if (!code) return { roblox: !!(this.roblox && this.group), kits: this.home.rows("SELECT code, kind, team, who, discord, note, state, word, ids, at FROM kits ORDER BY state IN ('new', 'talk') DESC, at DESC LIMIT 200").map(k => ({ ...k, ids: (({ team = [], libero = [] }) => [...team, ...libero])(JSON.parse(k.ids)), sheet: this.inSheet(k.team), guest: this.guest(k.code) })) };
		const k = this.find(code), { sql } = this.home;
		if (act === "op" && !post) return this.look(url.searchParams.get("id") || "");
		if (!post) throw new Refused("not found", 404);
		if (act === "picture") return this.upload(k, url.searchParams.get("set"), url.searchParams.get("part"), await body(PICTURE));
		if (act === "no") { const d = await data(4e3); sql.exec("UPDATE kits SET state = 'no', word = ?, done = ? WHERE code = ?", words(d.word, 200), Date.now(), code); this.home.herald.tell(); return {}; }
		if (act === "talk") { sql.exec("UPDATE kits SET state = 'talk' WHERE code = ? AND state = 'new'", code); this.home.herald.tell(); return {}; }
		if (act === "off") { sql.exec("UPDATE kits SET state = 'new', done = 0 WHERE code = ?", code); this.home.herald.tell(); await this.home.refresh(); return {}; }
		if (act === "live") {
			const d = await data(60e3), custom = k.kind === "custom", r = custom ? JSON.parse(k.recipe) : recipe(d.recipe, this.home.rows("SELECT COUNT(*) AS n FROM kit_pics WHERE code = ?", code)[0].n), right = (l, ...sizes) => Array.isArray(l) && sizes.includes(l.length) && l.every(i => Number.isSafeInteger(i) && i > 99999);
			if (custom ? !right(d.team, 5, 7) || !right(d.libero, 0, 5, 7) : !right(d.team, 7) || !right(d.libero, r.libero ? 7 : 0)) throw new Refused("The picture ids aren't right.");
			const ink = c => (HEX.test(c) ? c : ""), ids = { team: d.team, libero: d.libero, ink: custom ? ink(d.ink) : r.colors.ink, liberoInk: custom ? ink(d.liberoInk) : r.libero?.ink || "" };
			sql.exec("UPDATE kits SET state = 'old' WHERE state = 'live' AND lower(team) = lower(?) AND code <> ?", k.team, code); // (a team has one kit)
			sql.exec("UPDATE kits SET state = 'live', word = '', ids = ?, recipe = ?, done = ? WHERE code = ?", JSON.stringify(ids), JSON.stringify(r), Date.now(), code); this.home.herald.tell(); await this.home.refresh(); return {};
		}
		throw new Refused("not found", 404);
	}

	// what nobody wears and nobody works on goes after 60 days, with everything about who sent it (the privacy notice says so). Every hour: League.alarm
	tidy() { for (const { code } of this.home.rows("SELECT code FROM kits WHERE state IN ('new', 'no', 'old') AND at < ?", Date.now() - OLD)) for (const t of ["kits", "kit_pics", "kit_posts"]) this.home.sql.exec(`DELETE FROM ${t} WHERE code = ?`, code); }
	async ask(request, d) {
		const { doorman, herald } = this.home, guest = await doorman.who(request); if (doorman.on && !guest) throw new Refused("Sign in with Discord first.", 401);
		const custom = d.kind === "custom", team = words(d.team, 40), who = words(d.who, 21).replace(/^@/, ""), discord = guest ? guest.name : words(d.discord, 40).replace(/^@/, ""), note = words(d.note, 200); if (team.length < 2) throw new Refused("Pick your team first."); if (!/^\w{3,20}$/.test(who)) throw new Refused("That isn't a Roblox name."); if (!guest && (custom || discord) && !/^[\w.]{2,32}(#\d{4})?$/.test(discord)) throw new Refused("That isn't a Discord name.");
		const pics = (Array.isArray(d.pics) ? d.pics : []).slice(0, MOST_PICS).map(p => picture(p, custom)), r = custom ? wish(d.recipe) : recipe(d.recipe, pics.length), { sql } = this.home, now = Date.now();
		this.tidy();
		if (this.home.rows("SELECT COUNT(*) AS n FROM kits WHERE state IN ('new', 'talk')")[0].n >= WAITING || (this.home.rows("SELECT SUM(LENGTH(data)) AS n FROM kit_pics")[0].n || 0) > ROOM) throw new Refused("There are too many requests waiting right now. Try again in a few days.", 429);
		if ((guest && this.home.rows("SELECT COUNT(*) AS n FROM kits k JOIN kit_posts p ON p.code = k.code WHERE k.at > ? AND p.guest LIKE ?", now - DAY, `{"id":"${guest.id}"%`)[0].n >= A_DAY) || await this.often(request, "ask", A_DAY, DAY)) throw new Refused("That's enough requests for one day. Try again tomorrow.", 429);
		const code = [...crypto.getRandomValues(new Uint8Array(8))].map(b => LETTERS[b % 32]).join("");
		sql.exec("INSERT INTO kits (code, team, who, note, recipe, state, word, ids, at, done, kind, discord) VALUES (?, ?, ?, ?, ?, 'new', '', '{}', ?, 0, ?, ?)", code, team, who, note, JSON.stringify(r), now, custom ? "custom" : "premade", discord);
		pics.forEach((p, n) => sql.exec("INSERT INTO kit_pics (code, n, name, data) VALUES (?, ?, ?, ?)", code, n, p.name, p.data));
		const shot = typeof d.shot === "string" && d.shot.length * .75 < SHOT && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]{100,}={0,2}$/.test(d.shot) ? d.shot : ""; // (only a picture for the channel: not there or not right, it's sent without)
		sql.exec("INSERT INTO kit_posts (code, guest, shot, message, files, said) VALUES (?, ?, ?, NULL, '[]', '')", code, guest ? JSON.stringify(guest) : "", custom ? "" : shot); herald.tell(); return { code };
	}

	// ---- Roblox
	async call(path, options) {
		if (!this.roblox || !this.group) throw new Refused("The key for Roblox isn't set yet.", 409);
		let r; try { r = await fetch(ASSETS + path, { ...options, headers: { "x-api-key": this.roblox }, signal: AbortSignal.timeout(30e3) }); } catch { throw new Refused("Roblox didn't answer. Try again in a minute.", 502); }
		let d = null; try { d = await r.json(); } catch {}
		if (r.status === 401 || r.status === 403) throw new Refused("Roblox doesn't take the key: it's too old, or it may not upload to the group.", 409);
		if (!r.ok) { console.warn("kit upload: " + r.status + " " + JSON.stringify(d || "").slice(0, 300)); throw new Refused(r.status === 429 ? "Roblox wants us to wait. Try again in a minute." : "Roblox didn't take the picture: " + words(d?.message || d?.errors?.[0]?.message || r.status, 120), 502); }
		return d || {};
	}
	async upload(k, set, part, bytes) {
		if (!["team", "libero"].includes(set) || !PARTS.includes(part)) throw new Refused("not found", 404); const [w, h] = isPng(bytes) ? sizeOf(bytes) : [];
		if (w !== (part === "torso" ? 708 : 454) || h !== 1024) throw new Refused("That picture has the wrong size.");
		const form = new FormData(); form.append("request", JSON.stringify({ assetType: "Image", displayName: `Kit ${NAMES[part]}`, description: `League kit ${k.code} ${set}`, creationContext: { creator: { groupId: this.group }, expectedPrice: 0 } })); form.append("fileContent", new Blob([bytes], { type: "image/png" }), "kit.png");
		const d = await this.call("assets", { method: "POST", body: form }), op = String(d.operationId || d.path || "").replace(/^.*operations\//, ""); if (!/^[\w-]{6,80}$/.test(op)) throw new Refused("Roblox gave no answer to the upload.", 502); return { op };
	}
	async look(op) {
		if (!/^[\w-]{6,80}$/.test(op)) throw new Refused("not found", 404); const d = await this.call("operations/" + op, {}); if (!d.done) return {};
		const id = Number(d.response?.assetId), state = d.response?.moderationResult?.moderationState || ""; if (!Number.isSafeInteger(id) || id <= 0) throw new Refused("Roblox didn't take a picture: " + words(d.error?.message || "no reason", 120), 502);
		if (/reject/i.test(state)) throw new Refused("Roblox's check turned a picture down. Is there something on it that isn't allowed?", 502); return { id };
	}

	// ---- into the league: a team without picture ids in the sheet gets the kit it was given here
	inSheet(team) { return (this.home.read("sheet-kits")?.value || []).includes(key(team)); }
	dress(teams) {
		const own = teams.filter(t => t.kit).map(t => key(t.name)), had = this.home.read("sheet-kits")?.value; if (JSON.stringify(had) !== JSON.stringify(own)) this.home.write("sheet-kits", own);
		const kits = Object.fromEntries(this.home.rows("SELECT team, ids FROM kits WHERE state = 'live' ORDER BY done").map(k => [key(k.team), k]));
		for (const t of teams) { const k = kits[key(t.name)]; if (!k || t.kit) continue; const { team, libero, ink, liberoInk } = JSON.parse(k.ids); t.kit = [team.slice(0, 5), ink]; t.long = team.length === 7 ? team.slice(5) : null; if (libero.length && !t.libero) { t.libero = [libero.slice(0, 5), liberoInk]; t.liberoLong = libero.length === 7 ? libero.slice(5) : null; } }
	}
}
