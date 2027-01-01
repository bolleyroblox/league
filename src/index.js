// The Bolley league's service (2026-12-26). The game sends the whole match after every point (Stats.MatchFeed), this keeps it, and
// tells everyone who has the page open what changed.
//
//   POST /api/feed            the game: one match document. Only with the password (secret LEAGUE_KEY, header X-League-Key)
//   POST /api/players         the game: listed players' height, hand, reaches and country (Stats.PlayerCards), with the password too
//   GET  /api/state?match=id  the league (teams and players from the Google Sheet), the matches, and one match in full
//   GET  /api/player/<id>     a player's matches
//   GET  /api/team/<short>    a team's attacks and receives over its finished matches; /photo: its own photo (src/team-photos.js)
//   GET  /api/league          the teams' names, the players' ids and shirts { id: [number, team, name, cm, the photo's model, captain 1 or 0, libero 1 or 0] } and kits { team: [name, five picture ids, colour, the libero's five, their colour, the two long sleeves, the libero's two] }, for the game (Modules.Player.LeagueSlots, LeagueTeams, TeamKits)
//   GET  /api/photos          how the photos that make themselves are doing (src/photos.js)
//   /api/kits, /api/desk      the kit maker: teams ask for a kit, the league says yes or no (src/kits.js; the desk with the secret DESK_KEY)
//   /api/discord              who's signed in with Discord, and the staff's channel there (src/discord.js)
//   GET  /api/live            WebSocket: { t: "hello" }, { t: "patch" }, { t: "gone" }, { t: "league" }
//
// Everything is in one Durable Object with its own small database. The sheet has the tabs Players, Teams and Matches; it's read again
// when it's older than SHEET_AGE and someone looks. A match is listed when both its teams are in the sheet (by name, or because at
// least half of its players are on that team's list), so test games never show up.
import { DurableObject } from "cloudflare:workers";
import { Booth } from "./photos.js";
import { Album } from "./team-photos.js";
import { Wardrobe, MOST_BODY } from "./kits.js";
import { Doorman, Herald } from "./discord.js";

const SHEET_AGE = 60e3, PICS_AGE = 24 * 3600e3, IDS_AGE = 3600e3; // milliseconds
const STOPPED = 5 * 60; // seconds without a word from the game: a live match shows as interrupted (it sends at least one a minute)
const MAX_BODY = 600e3, MAX_LIST = 300;
const KINDS = ["Kill", "Ace", "Block", "Serve error", "Attack error", "Error", "Point"];
const COLORS = ["#1737d1", "#d9480f", "#0f8a5f", "#8a2be2", "#b0126f", "#0b7a99", "#a35c00", "#5a6172"];

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const text = (v, max = 40) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, max);
const whole = (v, max = 9999) => (Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0);
const colour = v => (/^#?[0-9a-f]{6}$/i.test(String(v ?? "").trim()) ? "#" + String(v).trim().replace("#", "").toLowerCase() : null);
const same = async (a, b) => { // compares without giving away how much of it was right
	const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(d => new Uint8Array(d))));
	return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
};

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
		if (url.pathname === "/api/feed" || url.pathname === "/api/players") {
			if (request.method !== "POST") return json({ error: "POST only" }, 405);
			if (!env.LEAGUE_KEY || !(await same(request.headers.get("X-League-Key") || "", env.LEAGUE_KEY))) return json({ error: "wrong password" }, 403);
			if (Number(request.headers.get("Content-Length") || 0) > MAX_BODY) return json({ error: "too big" }, 413);
		} else if (/^\/api\/(kits|desk|discord)(\/|$)/.test(url.pathname)) { // (the desk's password is checked inside, where wrong ones are counted)
			if (request.method !== "GET" && request.method !== "POST") return json({ error: "GET or POST only" }, 405);
			if (Number(request.headers.get("Content-Length") || 0) > MOST_BODY) return json({ error: "That's too big." }, 413);
		} else if (request.method !== "GET") return json({ error: "GET only" }, 405);
		return env.LEAGUE.get(env.LEAGUE.idFromName("league")).fetch(request);
	},
};

// only what the page knows, in the shapes it expects, whatever was sent
export function clean(raw) {
	if (!raw || typeof raw !== "object" || raw.v !== 1 || !/^[0-9a-f-]{8,40}$/i.test(raw.id || "")) return null;
	const list = v => (Array.isArray(v) ? v : []);
	const count = o => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).slice(0, 12).map(([k, v]) => [text(k, 16), Array.isArray(v) ? v.slice(0, 2).map(n => whole(n)) : whole(v)]));
	const players = list(raw.players).slice(0, 60).map(p => ({
		id: Number.isSafeInteger(p?.id) && p.id > 0 ? p.id : 0, name: text(p?.name, 24) || "Player", team: p?.team === 1 || p?.team === 2 ? p.team : 0,
		cm: p?.cm >= 120 && p.cm <= 260 ? Math.round(p.cm * 10) / 10 : 0, hand: p?.hand === "Left" ? "Left" : p?.hand === "Right" ? "Right" : "", land: /^(?!ZZ|XX)[A-Z]{2}$/.test(p?.country) ? p.country : "",
		sets: Object.fromEntries(Object.entries(p?.sets && !Array.isArray(p.sets) ? p.sets : {}).filter(([k, v]) => /^[1-9]$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, Array.from({ length: 12 }, (_, i) => whole(v[i]))])),
		from: count(Array.isArray(p?.from) ? {} : p?.from), shots: count(Array.isArray(p?.shots) ? {} : p?.shots),
	}));
	const who = n => (Number.isInteger(n) && n > 0 && n <= players.length ? n : 0);
	const doc = {
		id: raw.id, rev: whole(raw.rev, 1e9), state: ["live", "final", "void"].includes(raw.state) ? raw.state : "live", kind: text(raw.kind, 16), reliable: raw.reliable === true,
		started: whole(raw.started, 1e11), arena: text(raw.arena), referees: list(raw.referees).slice(0, 4).map(r => text(r, 24)),
		teams: [0, 1].map(i => ({ name: text(raw.teams?.[i]?.name) || `Team ${i + 1}`, color: colour(raw.teams?.[i]?.color) || COLORS[i] })),
		sets: list(raw.sets).slice(0, 9).map(s => [whole(s?.[0], 99), whole(s?.[1], 99)]), set: whole(raw.set, 9) || 1, serving: raw.serving === 1 || raw.serving === 2 ? raw.serving : 0,
		players, events: list(raw.events).slice(0, 600).map(e => [whole(e?.[0], 9) || 1, e?.[1] === 2 ? 2 : 1, KINDS.includes(e?.[2]) ? e[2] : "Point", who(e?.[3]), whole(e?.[4], 99), whole(e?.[5], 99)]),
		lineup: Array.isArray(raw.lineup) && raw.lineup.length === 2 ? raw.lineup.map(l => Array.from({ length: 6 }, (_, i) => who(l?.[i]))) : null,
	};
	// sets won: every set that's over (while the match is on, the last one isn't)
	const over = doc.state === "live" ? doc.sets.slice(0, -1) : doc.sets;
	doc.won = [over.filter(s => s[0] > s[1]).length, over.filter(s => s[1] > s[0]).length];
	return doc;
}

// what the game says about players: { v: 1, players: [{ id, cm, hand, spike, block, league, country }] }
export function cards(raw) {
	if (!raw || raw.v !== 1 || !Array.isArray(raw.players)) return null;
	const size = (v, from, to) => (v >= from && v <= to ? Math.round(v) : 0);
	return raw.players.slice(0, 100).filter(p => Number.isSafeInteger(p?.id) && p.id > 0 && size(p.cm, 120, 260)).map(p => ({ id: p.id, cm: size(p.cm, 120, 260), hand: p.hand === "Left" ? "Left" : p.hand === "Right" ? "Right" : "",
		spike: size(p.spike, 150, 450), block: size(p.block, 150, 450), league: p.league === true ? 1 : 0, land: /^(?!ZZ|XX)[A-Z]{2}$/.test(p.country) ? p.country : "" }));
}

// a CSV file as rows of cells (quotes, commas and line breaks inside quotes)
export function csv(source) {
	const rows = [[]]; let cell = "", quoted = false;
	for (let i = 0; i < source.length; i++) {
		const c = source[i];
		if (quoted) { if (c === '"') { if (source[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
		else if (c === '"') quoted = true;
		else if (c === "," || c === "\n") { rows.at(-1).push(cell); cell = ""; if (c === "\n") rows.push([]); }
		else if (c !== "\r") cell += c;
	}
	rows.at(-1).push(cell);
	return rows.filter(r => r.some(c => c.trim()));
}
// rows as objects by what the headings start with ("Roblox username" -> username)
export function table(source, wanted) {
	const [head = [], ...rows] = csv(source), at = Object.fromEntries(Object.entries(wanted).map(([k, words]) => [k, head.findIndex(h => words.some(w => w.test ? w.test(h) : h.trim().toLowerCase().includes(w)))]));
	return rows.map(r => Object.fromEntries(Object.entries(at).map(([k, i]) => [k, i < 0 ? "" : text(r[i], k === "photo" || k === "kit" || k === "libero" ? 1000 : 60)])));
}
// the Teams tab's Kit: the blank kit's five pictures (torso, right arm, left arm, right leg, left leg: Roblox image ids) and, if wanted,
// the colour of the names and numbers (#ffd23c). The game prints the rest (Modules.Player.TeamKits).
// Libero Kit is the same for the team's liberos (2026-12-28, the user: "the site needs to tell the game that this person is a libero too"); empty = they wear the team's
// Two more after the five: the right and the left arm with long sleeves (2026-12-28), for players who pick those. The game looks at the pictures itself: if they
// don't reach the wrist, it doesn't offer them. They're kept apart from the kit: a photo is always in its own sleeves and isn't taken again for them
const numbersIn = (cell = "") => { const ink = cell.match(/#[0-9a-f]{6}\b/i)?.[0] || "", ids = (cell.replace(ink, "").match(/\d{6,16}/g) || []).map(Number); return ids.length === 5 || ids.length === 7 ? [ids, ink] : null; };
function kitOf(cell) { const all = numbersIn(cell); return all && [all[0].slice(0, 5), all[1]]; }
function longOf(cell) { const all = numbersIn(cell); return all && all[0].length === 7 ? all[0].slice(5) : null; }
export function readSheet(sources) {
	const teams = [], byName = {}, key = s => s.toLowerCase().replace(/\s+/g, " ");
	const add = (name, row = {}) => {
		if (!name) return null;
		if (byName[key(name)]) return byName[key(name)];
		let short = (row.short || name.split(/\s+/)[0]).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4) || "TEAM"; const base = short;
		for (let n = 2; teams.some(t => t.short === short); n++) short = base.slice(0, 3) + n;
		const team = { name, short, color: colour(row.color) || COLORS[teams.length % COLORS.length], coach: row.coach || "", photo: row.photo || "", kit: kitOf(row.kit), libero: kitOf(row.libero), long: longOf(row.kit), liberoLong: longOf(row.libero) };
		teams.push(team); byName[key(name)] = team; return team;
	};
	for (const r of table(sources.Teams, { name: ["team"], short: ["short"], color: ["colo"], coach: ["coach"], photo: ["photo", "picture"], kit: [/^(?!.*libero).*kit/i], libero: ["libero"] })) add(r.name, r);
	const players = [], seen = new Set();
	for (const r of table(sources.Players, { team: ["team"], user: ["user", "name"], number: ["number", "jersey"], pos: ["position"], captain: ["captain"], country: ["country"] })) {
		const user = r.user.replace(/^@/, ""), team = add(r.team);
		if (!team || !/^\w{3,20}$/.test(user) || seen.has(user.toLowerCase())) continue;
		seen.add(user.toLowerCase());
		const pos = ["Outside", "Middle", "Opposite", "Setter", "Libero"].find(p => r.pos.toLowerCase().startsWith(p.toLowerCase().slice(0, 3))) || r.pos;
		players.push({ user, team: team.short, n: /^\d{1,2}$/.test(r.number) ? Number(r.number) : null, pos, captain: /^(yes|y|x|c|true|1)/i.test(r.captain), country: r.country });
	}
	const schedule = table(sources.Matches, { date: ["date"], time: ["time"], home: ["home"], away: ["away"], round: ["round"], arena: ["arena"] })
		.filter(m => m.home && m.away).slice(0, 200).map(m => ({ ...m, home: byName[key(m.home)]?.short || m.home, away: byName[key(m.away)]?.short || m.away }));
	return { teams, players, schedule };
}
// which sheet team each side of a match is: the same name, or at least half of its players are on that list
export function place(doc, league) {
	const key = s => s.toLowerCase().replace(/\s+/g, " "), teamOf = new Map(league.players.flatMap(p => [[p.user.toLowerCase(), p.team], [p.id || p.user, p.team]]));
	const found = doc.teams.map((t, i) => {
		const named = league.teams.find(l => key(l.name) === key(t.name) || key(l.short) === key(t.name)); if (named) return named.short;
		const real = doc.players.filter(p => p.team === i + 1 && p.id), votes = {};
		for (const p of real) { const s = teamOf.get(p.id) || teamOf.get(p.name.toLowerCase()); if (s) votes[s] = (votes[s] || 0) + 1; }
		const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]; return best && best[1] >= Math.max(1, real.length / 2) ? best[0] : null;
	});
	return found[0] && found[0] === found[1] ? [null, null] : found;
}
// what's different between two versions of a match: small enough to send to everyone after every point
export function patch(old, doc) {
	const { players, events, ...head } = doc, equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
	let from = 0; while (from < events.length && from < old.events.length && equal(events[from], old.events[from])) from++;
	return { t: "patch", id: doc.id, base: old.rev, rev: doc.rev, head, from, events: events.slice(from), count: players.length, players: players.map((p, i) => [i, p]).filter(([i, p]) => !equal(p, old.players[i])) };
}

export class League extends DurableObject {
	constructor(ctx, env) {
		super(ctx, env);
		this.sql = ctx.storage.sql;
		this.sql.exec("CREATE TABLE IF NOT EXISTS matches (id TEXT PRIMARY KEY, started INTEGER, updated INTEGER, state TEXT, listed INTEGER, head TEXT, doc TEXT)");
		this.sql.exec("CREATE TABLE IF NOT EXISTS lines (match TEXT, player INTEGER, line TEXT, PRIMARY KEY (match, player))");
		this.sql.exec("CREATE TABLE IF NOT EXISTS people (id INTEGER PRIMARY KEY, name TEXT, cm REAL, hand TEXT)");
		this.sql.exec("CREATE TABLE IF NOT EXISTS lands (id INTEGER PRIMARY KEY, code TEXT)");
		this.sql.exec("CREATE TABLE IF NOT EXISTS store (key TEXT PRIMARY KEY, value TEXT, at INTEGER)");
		this.sql.exec("CREATE TABLE IF NOT EXISTS cards (id INTEGER PRIMARY KEY, card TEXT)");
		this.booth = new Booth(this); this.album = new Album(this); this.wardrobe = new Wardrobe(this); this.doorman = new Doorman(this); this.herald = new Herald(this);
		ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
	}
	rows(query, ...values) { return this.sql.exec(query, ...values).toArray(); }
	read(key) { const [row] = this.rows("SELECT value, at FROM store WHERE key = ?", key); return row ? { value: JSON.parse(row.value), at: row.at } : null; }
	write(key, value) { this.sql.exec("INSERT OR REPLACE INTO store (key, value, at) VALUES (?, ?, ?)", key, JSON.stringify(value), Date.now()); }
	tell(message) { const body = JSON.stringify(message); for (const ws of this.ctx.getWebSockets()) { try { ws.send(body); } catch {} } }

	async fetch(request) {
		const url = new URL(request.url);
		if (url.pathname === "/api/feed") {
			const body = await request.text(); if (body.length > MAX_BODY) return json({ error: "too big" }, 413);
			let doc = null; try { doc = clean(JSON.parse(body)); } catch {}
			return doc ? json(await this.feed(doc)) : json({ error: "not a match" }, 400);
		}
		if (url.pathname === "/api/players") {
			const body = await request.text(); if (body.length > MAX_BODY) return json({ error: "too big" }, 413);
			let list = null; try { list = cards(JSON.parse(body)); } catch {}
			return list ? json(await this.people(list)) : json({ error: "not players" }, 400);
		}
		if (/^\/api\/desk(\/|$)/.test(url.pathname)) {
			if (await this.wardrobe.often(request, "desk", 12, 3600e3, false)) return json({ error: "Too many wrong passwords. Try again in an hour." }, 429);
			if (!this.env.DESK_KEY || !(await same(request.headers.get("X-Kits-Key") || "", this.env.DESK_KEY))) { await this.wardrobe.often(request, "desk", 12, 3600e3); return json({ error: "That's not the password." }, 403); }
		}
		if (/^\/api\/(kits|desk)(\/|$)/.test(url.pathname)) return this.wardrobe.fetch(request, url, json);
		if (/^\/api\/discord(\/|$)/.test(url.pathname)) return this.doorman.fetch(request, url, json);
		if (url.pathname === "/api/live") {
			if (request.headers.get("Upgrade") !== "websocket") return json({ error: "WebSocket only" }, 426);
			const pair = new WebSocketPair(); this.ctx.acceptWebSocket(pair[1]);
			pair[1].send(JSON.stringify({ t: "hello", live: this.rows("SELECT id, doc FROM matches WHERE state = 'live' AND listed = 1").map(r => [r.id, JSON.parse(r.doc).rev]) }));
			return new Response(null, { status: 101, webSocket: pair[0] });
		}
		if (url.pathname === "/api/league") { const l = await this.league(), models = this.booth.models(l); return json({ teams: l.teams.map(t => t.name), players: l.players.map(p => p.id).filter(Boolean), shirts: Object.fromEntries(l.players.filter(p => p.id).map(p => [p.id, [p.n, p.team, p.user, p.cm, models[p.id] || 0, p.captain ? 1 : 0, p.pos === "Libero" ? 1 : 0]])), kits: Object.fromEntries(l.teams.filter(t => t.kit).map(t => [t.short, [t.name, ...t.kit, ...(t.libero || (t.long ? [[], ""] : [])), ...(t.long || t.liberoLong ? [t.long || [], t.liberoLong || []] : [])]])) }); }
		if (url.pathname === "/api/photos") return json({ ...this.booth.status(), teams: this.album.status() });
		if (url.pathname === "/api/state") {
			const league = await this.league(), id = url.searchParams.get("match") || "";
			const [one] = id ? this.rows("SELECT doc, updated FROM matches WHERE id = ?", id) : [];
			return json({ league, matches: this.heads("WHERE listed = 1 ORDER BY started DESC LIMIT " + MAX_LIST), match: one ? this.fresh({ ...JSON.parse(one.doc), updated: one.updated }) : null });
		}
		const player = /^\/api\/player\/(\d{1,16})$/.exec(url.pathname);
		if (player) return json({ log: this.rows("SELECT m.head, m.updated, l.line FROM lines l JOIN matches m ON m.id = l.match WHERE l.player = ? AND m.listed = 1 ORDER BY m.started DESC LIMIT 100", Number(player[1])).map(r => ({ match: this.fresh({ ...JSON.parse(r.head), updated: r.updated }), ...JSON.parse(r.line) })) });
		const club = /^\/api\/team\/([A-Z0-9]{1,4})(\/photo)?$/.exec(url.pathname);
		if (club) return (club[2] ? this.album.serve(club[1]) : json(this.totals(club[1]))) || json({ error: "no photo" }, 404);
		return json({ error: "not found" }, 404);
	}
	webSocketMessage() {} // (nobody has anything to say to us; "ping" is answered without waking up)
	webSocketClose(ws, code) { try { ws.close(code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code) ? code : 1000); } catch {} }

	// the photos' clock (src/photos.js). It also reads the sheet now and then, so a new player gets a photo even if nobody looks, and sends the
	// jersey requests Discord didn't take at first (src/discord.js)
	async alarm() {
		let wait = 3600e3;
		try {
			const kept = this.read("league"); if (!kept || Date.now() - kept.at > SHEET_AGE) await this.refresh();
			wait = await this.booth.step();
		} catch (e) { console.warn("photos: " + e.message); }
		this.wardrobe.tidy(); await this.herald.tell(); wait = Math.min(wait, this.herald.wait);
		await this.ctx.storage.setAlarm(Date.now() + wait);
	}

	// a team's attacks and receives over its finished matches (what the page can't add up from the matches' heads)
	totals(short) {
		const sum = { att: 0, kill: 0, rec: 0, good: 0 }, at = { rec: 3, good: 4, att: 7, kill: 8 }; // (where they are in a player's line: Stats.MatchFeed)
		const ids = this.rows("SELECT id, head FROM matches WHERE listed = 1 AND state = 'final'").filter(r => JSON.parse(r.head).teams.some(t => t.short === short)).map(r => r.id);
		for (const id of ids) {
			const doc = JSON.parse(this.rows("SELECT doc FROM matches WHERE id = ?", id)[0].doc), side = doc.teams.findIndex(t => t.short === short) + 1;
			for (const p of doc.players) if (p.team === side) for (const line of Object.values(p.sets)) for (const k in at) sum[k] += line[at[k]] || 0;
		}
		return sum;
	}

	// a live match the game has stopped talking about (its server closed): interrupted
	fresh(m) { return m.state === "live" && Date.now() / 1000 - m.updated > STOPPED ? { ...m, state: "stopped" } : m; }
	heads(where) { return this.rows("SELECT head, updated FROM matches " + where).map(r => this.fresh({ ...JSON.parse(r.head), updated: r.updated })); }

	async feed(doc) {
		const [row] = this.rows("SELECT doc FROM matches WHERE id = ?", doc.id), old = row && JSON.parse(row.doc);
		if (old && (doc.rev <= old.rev || old.state === "final")) return { ok: true, old: true }; // (a late or repeated message)
		if (doc.state === "void") {
			this.sql.exec("DELETE FROM matches WHERE id = ?", doc.id); this.sql.exec("DELETE FROM lines WHERE match = ?", doc.id);
			this.tell({ t: "gone", id: doc.id }); return { ok: true };
		}
		const known = this.read("league")?.value || (await this.league());
		// a player's country (the flag on the game's leaderboard, as two letters): only for the players in the sheet, and never in a match
		for (const p of doc.players) { if (p.id && p.land && known.players.some(x => x.id === p.id)) this.sql.exec("INSERT OR REPLACE INTO lands (id, code) VALUES (?, ?)", p.id, p.land); delete p.land; }
		this.keep(doc, known);
		for (const p of doc.players) if (p.id) this.sql.exec("INSERT INTO people (id, name, cm, hand) VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, cm = CASE WHEN excluded.cm > 0 THEN excluded.cm ELSE cm END, hand = CASE WHEN excluded.hand <> '' THEN excluded.hand ELSE hand END", p.id, p.name, p.cm, p.hand);
		if (doc.listed) this.tell(old && old.listed ? patch(old, doc) : { t: "new", head: this.head(doc) });
		return { ok: true, listed: doc.listed };
	}
	// their league slot's numbers, or (league: 0) the slot they're on while they haven't picked one. Only for players in the sheet
	async people(list) {
		const known = this.read("league")?.value || (await this.league()), had = Object.fromEntries(this.rows("SELECT * FROM cards").map(r => [r.id, r.card])); let news = 0;
		for (const { id, land, ...card } of list.filter(p => known.players.some(x => x.id === p.id))) {
			const text = JSON.stringify(card);
			if (land) this.sql.exec("INSERT OR REPLACE INTO lands (id, code) VALUES (?, ?)", id, land);
			if (text !== had[id]) { news++; this.sql.exec("INSERT OR REPLACE INTO cards (id, card) VALUES (?, ?)", id, text); }
		}
		if (news) this.tell({ t: "league" });
		return { ok: true, news };
	}
	head(doc) { const { id, rev, state, started, arena, teams, sets, set, serving, won, reliable } = doc; return { id, rev, state, started, arena, teams, sets, set, serving, won, reliable, updated: Math.round(Date.now() / 1000) }; }
	keep(doc, league, updated = Math.round(Date.now() / 1000)) {
		const at = place(doc, league); doc.teams.forEach((t, i) => { t.short = at[i] || ""; });
		doc.listed = !!(at[0] && at[1]) || this.env.LIST_ALL === "1";
		this.sql.exec("INSERT OR REPLACE INTO matches (id, started, updated, state, listed, head, doc) VALUES (?, ?, ?, ?, ?, ?, ?)", doc.id, doc.started, updated, doc.state, doc.listed ? 1 : 0, JSON.stringify(this.head(doc)), JSON.stringify(doc));
		for (const p of doc.players) if (p.id && p.team) this.sql.exec("INSERT OR REPLACE INTO lines (match, player, line) VALUES (?, ?, ?)", doc.id, p.id, JSON.stringify({ team: p.team, sets: p.sets, from: p.from, shots: p.shots }));
	}

	// the league from the sheet, with what the game told about the players. Country: the sheet's if it has one ("-" shows none), else the game's
	async league() {
		const kept = this.read("league");
		if (!kept) await this.refresh();
		else if (Date.now() - kept.at > SHEET_AGE) this.ctx.waitUntil(this.refresh());
		const league = this.read("league")?.value || { teams: [], players: [], schedule: [] }, people = Object.fromEntries(this.rows("SELECT * FROM people").map(p => [p.id, p])), pics = this.read("pics")?.value || {}, lands = Object.fromEntries(this.rows("SELECT * FROM lands").map(p => [p.id, p.code])), photos = this.booth.urls(league), cards = Object.fromEntries(this.rows("SELECT * FROM cards").map(r => [r.id, JSON.parse(r.card)]));
		const album = this.album.all(), shirts = this.booth.shirtUrls(league);
		return { ...league, teams: league.teams.map(t => ({ ...t, photo: this.album.url(album[t.short]), shirt: shirts[t.kit?.[0][0]] || "", liberoShirt: shirts[t.libero?.[0][0]] || "" })), players: league.players.map(p => ({ ...p, cm: cards[p.id]?.cm || people[p.id]?.cm || 0, hand: cards[p.id]?.hand || people[p.id]?.hand || "", spike: cards[p.id]?.spike || 0, block: cards[p.id]?.block || 0, sure: cards[p.id]?.league === 1, country: /^[-–—]$/.test(p.country) ? "" : p.country || lands[p.id] || "", pic: pics[p.id] || "", photo: photos[p.id] || "" })) };
	}
	refresh() { return (this.busy ??= this.reload().catch(e => console.warn("sheet: " + e.message)).finally(() => { this.busy = null; })); }
	async reload() {
		const old = this.read("league"), sources = {};
		if (old) this.sql.exec("UPDATE store SET at = ? WHERE key = 'league'", Date.now()); // (not again for a while, even if this fails)
		await Promise.all(["Players", "Teams", "Matches"].map(async tab => {
			const r = await fetch(this.env.SHEET + tab, { redirect: "follow" }), body = await r.text();
			if (!r.ok || body.trimStart().startsWith("<")) throw new Error(`${tab} can't be read (${r.status}): is the sheet shared with everyone who has the link?`);
			sources[tab] = body;
		}));
		const league = readSheet(sources); if (!league.players.length) throw new Error("no players in the sheet: the last good list stays");
		this.wardrobe.dress(league.teams); await this.identify(league);
		this.write("league", league); await this.booth.wake();
		this.ctx.waitUntil(this.album.check(league.teams)); this.herald.tell();
		if (old && JSON.stringify(old.value) === JSON.stringify(league)) return;
		// teams or players changed: the matches of late may belong to a team now
		for (const r of this.rows("SELECT doc, updated FROM matches ORDER BY started DESC LIMIT 60")) this.keep(JSON.parse(r.doc), league, r.updated);
		this.tell({ t: "league" });
	}
	// user ids and avatar pictures from Roblox. Without an answer the names still work, and the game sends ids with its matches
	async identify(league) {
		const ids = this.read("ids") || { value: {}, at: 0 }, missing = league.players.filter(p => !(p.user.toLowerCase() in ids.value) || (ids.value[p.user.toLowerCase()] === 0 && Date.now() - ids.at > IDS_AGE)).map(p => p.user);
		for (let i = 0; i < missing.length; i += 100) {
			const part = missing.slice(i, i + 100);
			try {
				const r = await fetch("https://users.roblox.com/v1/usernames/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usernames: part, excludeBannedUsers: false }) });
				if (!r.ok) throw new Error(r.status);
				for (const u of part) ids.value[u.toLowerCase()] = 0;
				for (const u of (await r.json()).data || []) ids.value[String(u.requestedUsername).toLowerCase()] = u.id;
			} catch (e) { console.warn("Roblox names: " + e.message); }
		}
		if (missing.length) this.write("ids", ids.value);
		for (const p of league.players) p.id = ids.value[p.user.toLowerCase()] || 0;
		const pics = this.read("pics") || { value: {}, at: 0 }, want = league.players.map(p => p.id).filter(id => id && (!pics.value[id] || Date.now() - pics.at > PICS_AGE));
		for (let i = 0; i < want.length; i += 100) {
			try {
				const r = await fetch("https://thumbnails.roblox.com/v1/users/avatar-bust?size=420x420&format=Png&isCircular=false&userIds=" + want.slice(i, i + 100).join(","));
				if (!r.ok) throw new Error(r.status);
				for (const d of (await r.json()).data || []) if (/^https:\/\/[\w.-]+\.rbxcdn\.com\//.test(d.imageUrl || "")) pics.value[d.targetId] = d.imageUrl;
			} catch (e) { console.warn("Roblox pictures: " + e.message); }
		}
		if (want.length) this.write("pics", pics.value);
	}
}
