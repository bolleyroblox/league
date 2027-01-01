// The players' photos, which make themselves (2026-12-27, the user: "is it possible for us to do the hands behind the pose one? like all
// the time"). Nobody has to be playing. For a player in the sheet without a photo, or whose team colour, kit, number, armband or avatar
// changed:
//   1. Roblox starts a server for the empty place "Bolley Photo Booth" and runs photo/photo.lua there (Open Cloud, Luau Execution).
//      It dresses the posed body as the player and uploads it to the group as a model.
//   2. Roblox makes a picture of every model by itself. That picture is the photo. Once in a while it takes it before the chest's picture is
//      ready (the biggest, it's done last): a grey chest, and it never takes another (2027-01-01, the user: "his jersey is missing"). So every
//      new picture is looked at once (bare). One without a shirt never gets on the page: it's made again, three times a day at most.
// Until it's there the page shows the photo made by hand, or the player's normal Roblox picture.
//
// It needs BOOTH ("<universe id>/<place id>" of that place, wrangler.jsonc) and the secret PHOTO_KEY (an API key that can only run
// scripts in that place and upload models, set in Cloudflare). Without them it does nothing. It moves in small steps on the Durable
// Object's alarm: ask, look again, fetch the pictures.
import SCRIPT from "./photo-script.js"; // photo/photo.lua (build.py puts it there)
import { pixels } from "./png.js";

// (2027-01-01, the user: "can we disable the back and front accessories") what photo.lua leaves out: with or without one it's the same photo.
// RULES: one higher = everybody's avatar is looked at again right away, and who looks different now gets a new photo
const HIDDEN = new Set(["BackAccessory", "FrontAccessory"]), RULES = 2;
const KIT = 3; // one higher = every photo is taken again (3: the team's own kit from the sheet, and arms that bend)
const LOOK_AGE = 20 * 3600e3, URL_AGE = 24 * 3600e3, IDLE = 3600e3, STEP = 12e3, PAUSE = 90e3, GIVE_UP = 9 * 60e3; // milliseconds
const BATCH = 4, TRIES = 3, MAX_A_DAY = 200, LOOKS_A_STEP = 30, PEEKS = 10; // (five in real kits took 4 and a half minutes, 2026-12-27; Roblox stops a run after 280 seconds)
const API = "https://apis.roblox.com/cloud/v2/";

const fingerprint = async v => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)))].slice(0, 6).map(b => b.toString(16).padStart(2, "0")).join("");

// the kit somebody wears: a libero's own, if their team has one
const kitFor = (p, team) => p.kit || (p.pos === "Libero" && team?.libero) || team?.kit;

export class Booth {
	constructor(home) {
		this.home = home; // (League: its database, settings and the people watching)
		home.sql.exec("CREATE TABLE IF NOT EXISTS photos (id INTEGER PRIMARY KEY, look TEXT DEFAULT '', seen INTEGER DEFAULT 0, asset INTEGER DEFAULT 0, made TEXT DEFAULT '', url TEXT DEFAULT '', fresh INTEGER DEFAULT 0, tries INTEGER DEFAULT 0, tried INTEGER DEFAULT 0)");
		// (aim: which photo the tries were for; looked: the model whose picture was looked at. There already after the first time)
		for (const column of ["aim TEXT DEFAULT ''", "looked INTEGER DEFAULT 0"]) try { home.sql.exec("ALTER TABLE photos ADD COLUMN " + column); } catch {}
	}
	get on() { return !!this.home.env.PHOTO_KEY && /^[1-9]\d*\/[1-9]\d*$/.test(this.home.env.BOOTH || ""); }
	rows() { return Object.fromEntries(this.home.rows("SELECT * FROM photos").map(r => [r.id, r])); }
	set(id, values) {
		this.home.sql.exec("INSERT OR IGNORE INTO photos (id) VALUES (?)", id);
		for (const [k, v] of Object.entries(values)) this.home.sql.exec(`UPDATE photos SET ${k} = ? WHERE id = ?`, v, id); // (k: only from this file)
	}
	// everything a photo shows, as one word: another word = another photo
	want(p, team, look) { return p.shirt ? [KIT, "shirt", ...p.kit.flat()].join("|") : look && team && [KIT, team.color, p.n ?? "", p.captain ? 1 : 0, look, ...(kitFor(p, team) || []).flat()].join("|"); }
	// every kit, a libero's too: a picture of its empty shirt, made and kept like a player's photo (its id: the kit's torso picture). For the line-up
	shirts(league) { const seen = new Set(); return league.teams.flatMap(t => [t.kit, t.libero].filter(k => k && !seen.has(k[0][0]) && seen.add(k[0][0])).map(kit => ({ id: kit[0][0], shirt: true, team: t.short, n: null, kit }))); }
	shirtUrls(league) { if (!this.on) return {}; const rows = this.rows(); return Object.fromEntries(this.shirts(league).filter(s => rows[s.id]?.url && rows[s.id].made === this.want(s)).map(s => [s.id, rows[s.id].url])); }
	// { player id: photo } for the page, only the ones that are still right
	urls(league) { return this.right(league, "url"); }
	// { player id: the uploaded model } for the game's locker room (Player.LeagueTeams puts those players in it)
	models(league) { return this.right(league, "asset"); }
	right(league, what) {
		if (!this.on) return {};
		const rows = this.rows(), team = Object.fromEntries(league.teams.map(t => [t.short, t]));
		return Object.fromEntries(league.players.filter(p => rows[p.id]?.[what] && rows[p.id].made === this.want(p, team[p.team], rows[p.id].look)).map(p => [p.id, rows[p.id][what]]));
	}
	async wake(wait = 1000) { if (!this.on) return; const at = await this.home.ctx.storage.getAlarm(); if (at === null || at > Date.now() + wait) await this.home.ctx.storage.setAlarm(Date.now() + wait); }

	status() {
		const job = this.home.read("booth")?.value || {}, league = this.home.read("league")?.value || { teams: [], players: [] };
		return { on: this.on, players: league.players.length, photos: Object.keys(this.urls(league)).length, busy: !!job.task, problem: job.problem || "" };
	}

	async ask(path, body) {
		try {
			const r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { "x-api-key": this.home.env.PHOTO_KEY, ...(body && { "Content-Type": "application/json" }) }, ...(body && { body: JSON.stringify(body) }) });
			let d = null; try { d = await r.json(); } catch {}
			return { status: r.status, d };
		} catch { return { status: 0, d: null }; }
	}

	// one step; gives back how long to wait for the next
	async step() {
		if (!this.on) return IDLE;
		const league = this.home.read("league")?.value; if (!league) return IDLE;
		const people = league.players.filter(p => p.id), team = Object.fromEntries(league.teams.map(t => [t.short, t]));
		const kept = this.home.read("booth")?.value || {};
		if (kept.rules !== RULES) { this.home.sql.exec("UPDATE photos SET seen = 0"); this.home.write("booth", { ...kept, rules: RULES }); }
		await this.looks(people);
		const job = this.home.read("booth")?.value || {}, now = Date.now(), save = v => this.home.write("booth", { ...job, ...v });
		const all = [...this.shirts(league), ...people], waiting = await this.pictures(all); // (also while the next ones are being made)

		if (job.task) {
			const r = await this.ask(job.task), state = r.d?.state;
			if (r.status === 200 && state === "COMPLETE") {
				const list = r.d.output?.results?.[0], results = Array.isArray(list) ? list : [];
				let problem = results.length ? "" : "no answer";
				for (const j of job.jobs) {
					const done = results.find(x => x?.id === j.id);
					if (done?.note) problem = j.id + ": " + String(done.note).slice(0, 200); // (it got a photo, but not in the team's kit)
					if (Number.isSafeInteger(done?.asset) && done.asset > 0) this.set(j.id, { asset: done.asset, made: j.want, url: "", fresh: 0 });
					else { problem = j.id + ": " + String(done?.error || "no answer").slice(0, 200); console.warn("photo of " + problem); }
				}
				save({ task: "", jobs: [], problem });
				return 5000;
			}
			const over = now - job.at > GIVE_UP, gone = r.status === 404 || state === "FAILED" || state === "CANCELLED";
			if (gone || over) {
				console.warn("photo task: " + (state || r.status) + " " + String(r.d?.error?.message || "").slice(0, 300));
				save({ task: "", jobs: [], problem: gone ? [r.d?.error?.code || state || r.status, String(r.d?.error?.message || "").slice(0, 240)].filter(Boolean).join(": ") : "too slow" });
				return PAUSE;
			}
			return STEP;
		}

		const rows = this.rows(), today = Math.floor(now / 86400e3), taken = job.day === today ? job.taken || 0 : 0;
		const due = all.map(p => ({ p, row: rows[p.id], want: this.want(p, team[p.team], rows[p.id]?.look) }))
			.filter(x => x.want && x.row?.made !== x.want && (!x.row || x.row.aim !== x.want || x.row.tries < TRIES || now - x.row.tried > 86400e3)).slice(0, Math.max(0, Math.min(BATCH, MAX_A_DAY - taken)));
		if (!due.length) return waiting ? STEP : IDLE;

		// (only numbers, yes / no and colours' hex go into the script)
		const jobs = due.map(({ p, want }) => { const t = team[p.team], [ids, ink] = kitFor(p, t) || []; return { id: p.id, ...(p.shirt && { shirt: true }), ...(p.n !== null && { n: p.n }), captain: !!p.captain, color: t.color.replace("#", ""), ...(ids && { kit: ids }), ...(ink && { ink: ink.replace("#", "") }), want }; });
		const script = `local JOBS, PREVIEW = game:GetService("HttpService"):JSONDecode([==[${JSON.stringify(jobs.map(({ want, ...j }) => j))}]==]), nil\n${SCRIPT}`;
		const [universe, place] = this.home.env.BOOTH.split("/"), r = await this.ask(`universes/${universe}/places/${place}/luau-execution-session-tasks`, { script, timeout: "280s" });
		if (r.status === 200 && /^universes\/[\w/-]+$/.test(r.d?.path || "")) {
			for (const { p, row, want } of due) this.set(p.id, { tries: !row || row.aim !== want || now - row.tried > 86400e3 ? 1 : row.tries + 1, tried: now, aim: want });
			save({ task: r.d.path, jobs: jobs.map(({ id, want }) => ({ id, want })), at: now, day: today, taken: taken + due.length, problem: "" });
			return STEP;
		}
		console.warn("photo task not started: " + r.status + " " + JSON.stringify(r.d || "").slice(0, 300));
		save({ problem: "not started: " + r.status });
		return r.status === 429 || r.status === 0 || r.status >= 500 ? PAUSE : IDLE; // (busy, or the key isn't right)
	}

	// what everyone wears now (public, no key): asked about once a day each
	async looks(people) {
		const rows = this.rows(), now = Date.now();
		await Promise.all(people.filter(p => !rows[p.id] || now - rows[p.id].seen > LOOK_AGE).slice(0, LOOKS_A_STEP).map(async p => {
			try {
				const r = await fetch(`https://avatar.roblox.com/v1/users/${p.id}/avatar`); if (!r.ok) throw new Error(r.status);
				const d = await r.json(), look = await fingerprint(JSON.stringify([(d.assets || []).filter(a => !HIDDEN.has(a.assetType?.name)).map(a => a.id).sort((a, b) => a - b), Object.entries(d.bodyColors || {}).sort()]));
				this.set(p.id, { look, seen: now });
			} catch (e) { this.set(p.id, { seen: now - LOOK_AGE + 600e3 }); console.warn("avatar of " + p.id + ": " + e.message); } // (again in ten minutes)
		}));
	}

	// Is the shirt missing on this picture? Then most of the chest is exactly one colour, the grey Roblox draws without a picture (96 of 255).
	// On a real shirt the commonest colour covers 5 % at most (24 measured): there's cloth in it. (Not all of the chest: hair may hang over it.)
	// null: it couldn't be looked at
	async bare(url, shirt) {
		try {
			const r = await fetch(url.replace("/700/700/", "/150/150/")); if (!r.ok) throw new Error(r.status);
			const p = await pixels(new Uint8Array(await r.arrayBuffer())); if (!p) return false;
			const [x0, x1, y0, y1] = (shirt ? [.35, .65, .4, .8] : [.39, .62, .5, .97]).map((v, i) => Math.round(v * (i < 2 ? p.w : p.h))), seen = new Map();
			for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = p.at(x, y).join(); seen.set(c, (seen.get(c) || 0) + 1); }
			const [most, count] = [...seen].reduce((a, b) => (b[1] > a[1] ? b : a)), c = most.split(",").map(Number);
			return count > .6 * (x1 - x0) * (y1 - y0) && Math.max(...c) - Math.min(...c) <= 2 && c[0] >= 88 && c[0] <= 104;
		} catch (e) { console.warn("photo not looked at: " + e.message); return null; }
	}

	// Roblox's pictures of the models: the new ones, and once a day all of them (their addresses change). true = some aren't ready
	async pictures(people) {
		const rows = this.rows(), now = Date.now(), ask = people.map(p => rows[p.id]).filter(r => r?.asset && (!r.url || r.looked !== r.asset || now - r.fresh > URL_AGE));
		if (!ask.length) return false;
		const shirts = new Set(people.filter(p => p.shirt).map(p => p.id));
		let news = false, waiting = false, peeks = PEEKS;
		for (let i = 0; i < ask.length; i += 50) {
			try {
				const part = ask.slice(i, i + 50), r = await fetch(`https://thumbnails.roblox.com/v1/assets?size=700x700&format=Png&isCircular=false&assetIds=${part.map(x => x.asset).join(",")}`);
				if (!r.ok) throw new Error(r.status);
				const got = Object.fromEntries(((await r.json()).data || []).map(d => [d.targetId, d]));
				for (const x of part) {
					const d = got[x.asset];
					if (d?.state === "Completed" && /^https:\/\/[\w.-]+\.rbxcdn\.com\//.test(d.imageUrl || "")) {
						const fresh = x.looked !== x.asset;
						if (fresh && peeks-- < 1) { waiting = true; continue; } // (in the next step: one may only ask for 50 things)
						const bare = fresh && await this.bare(d.imageUrl, shirts.has(x.id));
						if (bare) { console.warn("photo of " + x.id + " came without its shirt"); this.set(x.id, { asset: 0, made: "", url: "" }); news ||= !!x.url; continue; } // (step makes it again)
						news ||= !x.url; this.set(x.id, { url: d.imageUrl, fresh: now, ...(bare !== null && { looked: x.asset, tries: 0 }) });
					}
					else if (d?.state === "Blocked") { console.warn("photo of " + x.id + " was blocked"); this.set(x.id, { asset: 0, url: "" }); news ||= !!x.url; }
					else if (!x.url) waiting = true;
				}
			} catch (e) { console.warn("photo pictures: " + e.message); waiting = true; }
		}
		if (news) this.home.tell({ t: "league" });
		return waiting;
	}
}
