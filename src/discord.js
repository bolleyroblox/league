// Discord and the jersey maker (2027-01-01, the user: "i made a webhook in discord for jersey requests, can we link the jersey maker to the
// discord?", "and also a discord sign in could benefit us too, so we can see whos submitting"). Two people work here:
//
// Doorman: whoever sends a jersey signs in with Discord first. We ask Discord only who it is (scope identify: id, name, picture), keep that, and give
// Discord's key back at once. The browser is known by a cookie for 30 days; kept here is only the cookie's fingerprint.
//   GET  /api/discord              { on, me: { id, name, shown, pic } or null, desk, channel }   channel: "" = fine, else what's wrong with it
//   GET  /api/discord/in?to=make   off to Discord (to: where in the jersey maker they are)
//   GET  /api/discord/back         Discord sends them back here
//   POST /api/discord/out          not them any more
// Herald: every request gets a card in the staff's channel, with a picture of the jersey. The card changes when the staff says yes or no at the desk.
//
// Secrets, set in Cloudflare and nowhere else: DISCORD_ID and DISCORD_SECRET (the app people sign in with, from discord.com/developers; its Redirect
// has to be SITE/api/discord/back) and JERSEY_WEBHOOK (the channel's webhook link: whoever has it can write there). Without them the jersey maker
// works as before: people type their Discord name, and no card goes out. SITE is in wrangler.jsonc.
import { words, key } from "./kits.js";
import shirts from "./shirt-names.js";

const DISCORD = "https://discord.com", API = DISCORD + "/api/v10", AGENT = "DiscordBot (https://bolley-league.bolleyteam.workers.dev, 1.0)"; // (without a name like that Discord may turn us away)
const MINUTE = 60e3, HOUR = 60 * MINUTE, DAY = 24 * HOUR, STAY = 30 * DAY, TO = ["make", "custom"], ID = /^\d{15,21}$/;
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const random = () => b64(crypto.getRandomValues(new Uint8Array(32)));
const print = async s => b64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
const cookies = request => Object.fromEntries((request.headers.get("Cookie") || "").split(/;\s*/).map(c => [c.slice(0, c.indexOf("=")), c.slice(c.indexOf("=") + 1)]));

class Trouble extends Error { constructor(text, more = {}) { super(text); Object.assign(this, more); } }
async function ask(path, options = {}) { // one call to Discord. What goes wrong is said without the address: the webhook's is a secret
	let r, d = null; try { r = await fetch(path.startsWith("/") ? API + path : path, { ...options, headers: { "User-Agent": AGENT, ...options.headers }, signal: AbortSignal.timeout(15e3) }); } catch { throw new Trouble("Discord didn't answer"); }
	try { d = await r.json(); } catch {}
	if (!r.ok) throw new Trouble(`Discord said ${r.status} ${words(d?.message || d?.error || "", 80)}`.trim(), { status: r.status, code: d?.code, wait: r.status === 429 ? (Number(d?.retry_after ?? r.headers.get("Retry-After")) || 5) * 1000 : 0 });
	return d || {};
}

export class Doorman {
	constructor(home) { this.home = home; home.sql.exec("CREATE TABLE IF NOT EXISTS guests (print TEXT PRIMARY KEY, id TEXT, name TEXT, shown TEXT, pic TEXT, until INTEGER)"); }
	get app() { const { DISCORD_ID = "", DISCORD_SECRET = "", SITE } = this.home.env, id = DISCORD_ID.trim(), secret = DISCORD_SECRET.trim(); return ID.test(id) && secret && SITE ? { id, secret, back: SITE + "/api/discord/back" } : null; }
	get on() { return !!this.app; }
	cookie(name, value, seconds) { return `${name}=${value}; Path=/api; Max-Age=${seconds}; HttpOnly; SameSite=Lax${this.home.env.SITE?.startsWith("https:") ? "; Secure" : ""}`; }

	async who(request) { // { id, name, shown, pic } or null
		const c = cookies(request).bolley_guest, from = request.headers.get("Origin"); if (!this.on || !c || (from && from !== this.home.env.SITE)) return null; // (another site's page can't send anything in their name)
		return this.home.rows("SELECT id, name, shown, pic FROM guests WHERE print = ? AND until > ?", await print(c), Date.now())[0] || null;
	}

	async fetch(request, url, json) {
		const act = url.pathname.split("/")[3] || "", post = request.method === "POST", { sql, env } = this.home, p = url.searchParams;
		if (!act && !post) return json({ on: this.on, me: await this.who(request), desk: !!env.DESK_KEY, channel: this.home.herald.status() });
		if (act === "out" && post) { const c = cookies(request).bolley_guest; if (c) sql.exec("DELETE FROM guests WHERE print = ?", await print(c)); const r = json({}); r.headers.append("Set-Cookie", this.cookie("bolley_guest", "", 0)); return r; }
		if (post || (act !== "in" && act !== "back")) return json({ error: "not found" }, 404);

		const go = (where, ...set) => { const h = new Headers({ Location: where, "Cache-Control": "no-store" }); for (const c of set) h.append("Set-Cookie", c); return new Response(null, { status: 302, headers: h }); };
		const [kept, r] = (cookies(request).bolley_door || "").split("."), to = [p.get("to"), kept].find(t => TO.includes(t)) || "make", page = (how, ...set) => go(`${env.SITE || ""}/jerseys?signin=${how}#${to}`, ...set);
		if (!this.on) return page("off");
		if (act === "in") {
			if (await this.home.wardrobe.often(request, "sign in", 30, HOUR)) return page("often");
			const mine = random(); // (stays in this browser. Discord only sees what's made from it: so nobody can send somebody else back signed in as them)
			return go(`${DISCORD}/oauth2/authorize?` + new URLSearchParams({ client_id: this.app.id, response_type: "code", redirect_uri: this.app.back, scope: "identify", state: await print("state " + mine), code_challenge: await print(mine), code_challenge_method: "S256" }), this.cookie("bolley_door", `${to}.${mine}`, 600));
		}
		const shut = this.cookie("bolley_door", "", 0);
		if (!r || p.get("state") !== await print("state " + r)) return page("late", shut); // (ten minutes are over, or it isn't this browser's)
		if (!p.get("code")) return page("no", shut); // (they pressed Cancel)
		try {
			const g = await this.meet(p.get("code"), r), mine = random(), now = Date.now(); sql.exec("DELETE FROM guests WHERE until < ?", now);
			sql.exec("INSERT INTO guests (print, id, name, shown, pic, until) VALUES (?, ?, ?, ?, ?, ?)", await print(mine), g.id, g.name, g.shown, g.pic, now + STAY);
			return page("ok", shut, this.cookie("bolley_guest", mine, STAY / 1000));
		} catch (e) { console.warn("sign in: " + e.message); return page("failed", shut); }
	}
	async meet(code, r) {
		const { id, secret, back } = this.app, form = more => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: id, client_secret: secret, ...more }).toString() });
		const t = await ask(DISCORD + "/api/oauth2/token", form({ grant_type: "authorization_code", code, redirect_uri: back, code_verifier: r })), u = await ask("/users/@me", { headers: { Authorization: "Bearer " + t.access_token } });
		this.home.ctx.waitUntil(ask(DISCORD + "/api/oauth2/token/revoke", form({ token: t.access_token, token_type_hint: "access_token" })).catch(() => {})); // (we know who it is, that's all we wanted)
		if (!ID.test(u.id || "") || !u.username) throw new Trouble("no name came back");
		return { id: u.id, name: words(u.username, 32) + (Number(u.discriminator) ? "#" + u.discriminator : ""), shown: words(u.global_name || u.username, 32), pic: /^\w{6,64}$/.test(u.avatar || "") ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64` : `https://cdn.discordapp.com/embed/avatars/${(BigInt(u.id) >> 22n) % 6n}.png` };
	}
}

const STATES = { new: ["Waiting for an answer", 0xf4b400], talk: ["The staff is talking to them", 0x1677d2], live: ["In the game", 0x2e9e5b], no: ["Said no", 0xc2182f], old: ["Replaced by a newer jersey", 0x8a90a6] };
// other people's words as they are: nothing in them turns into bold, a hidden link or a mention. Real links stay links
const md = s => String(s).split(/(https?:\/\/[^\s<>()[\]\\`*|~]+)/).map((p, i) => (i % 2 ? p : p.replace(/[\\*_~`|<>[\]()#@-]/g, "\\$&"))).join("");
const cut = (s, max) => (s.length > max ? s.slice(0, max - 1).replace(/\\$/, "") + "…" : s), some = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
const born = id => new Date(Number((BigInt(id) >> 22n) + 1420070400000n)); // (a Discord id says when the account was made)
const bytes = data => Uint8Array.from(atob(data.slice(data.indexOf(",") + 1)), c => c.charCodeAt(0));

export class Herald {
	constructor(home) { // kit_posts: guest = who was signed in, shot = the jersey's picture until it's sent, message = the card in the channel ("" = there's none and there won't be one), files = its pictures, said = what it says now
		this.home = home; home.sql.exec("CREATE TABLE IF NOT EXISTS kit_posts (code TEXT PRIMARY KEY, guest TEXT, shot TEXT, message TEXT, files TEXT, said TEXT)");
	}
	get hook() { const m = /^https:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/(\d{15,21})\/([\w-]{30,120})\/?$/.exec((this.home.env.JERSEY_WEBHOOK || "").trim()); return m ? `/webhooks/${m[1]}/${m[2]}` : ""; }
	status() { return this.hook ? this.home.read("herald")?.value.problem || "" : this.home.env.JERSEY_WEBHOOK ? "that isn't a webhook link" : "not set"; }
	get wait() { const next = this.hook && this.home.read("herald")?.value.next; return next ? Math.max(1000, next - Date.now()) : Infinity; }

	// sends what the channel doesn't know yet, one after the other. Doesn't it work, it's tried again later (League.alarm), so nothing gets lost
	tell() { this.busy ??= this.go().catch(e => console.warn("discord: " + e.message)).finally(() => { this.busy = null; }); this.home.ctx.waitUntil(this.busy); return this.busy; }
	async go() {
		if (!this.hook) return; const mark = await print(this.hook), was = this.home.read("herald")?.value || {}, had = was.hook === mark ? was : {}; if (had.next > Date.now()) return;
		try { for (let n = 0, k; n < 200 && (k = this.next()); n++) await this.card(k); if (was.problem) this.home.write("herald", {}); }
		catch (e) {
			const tries = (had.tries || 0) + 1, wait = e.dead ? 365 * DAY : Math.max(e.wait || 0, [1, 5, 15, 60][Math.min(tries, 4) - 1] * MINUTE); // (dead: until there's another link)
			console.warn("discord: " + e.message); this.home.write("herald", { hook: mark, tries, next: Date.now() + wait, problem: e.message });
			const { storage } = this.home.ctx, at = await storage.getAlarm(); if (!e.dead && (at === null || at > Date.now() + wait)) await storage.setAlarm(Date.now() + wait);
		}
	}
	next() { return this.home.rows("SELECT k.*, p.guest, p.shot, p.message, p.files FROM kits k LEFT JOIN kit_posts p ON p.code = k.code WHERE (p.message IS NULL AND k.state IN ('new', 'talk')) OR (p.message <> '' AND p.said <> k.state || '|' || k.word) ORDER BY k.at LIMIT 1")[0]; }

	async card(k) {
		const { sql } = this.home, said = k.state + "|" + k.word, quiet = { allowed_mentions: { parse: [] } }, refused = e => e.status === 400 || e.status === 413; // (refused: something on the card Discord doesn't take. The next ones mustn't wait behind it)
		if (k.message) {
			try { await this.send("/messages/" + k.message, "PATCH", { ...quiet, embeds: [this.draw(k)], attachments: JSON.parse(k.files || "[]").map(id => ({ id })) }); }
			catch (e) { if (e.code === 10008) k.message = ""; else if (!refused(e)) throw e; } // (10008: somebody deleted the card. It stays deleted)
			sql.exec("UPDATE kit_posts SET message = ?, said = ? WHERE code = ?", k.message, said, k.code); return;
		}
		const files = k.kind === "custom" ? this.home.rows("SELECT data FROM kit_pics WHERE code = ? ORDER BY n LIMIT 4", k.code).map(({ data }, n) => [`picture-${n + 1}.${data.startsWith("data:image/png") ? "png" : "jpg"}`, data]) : k.shot ? [["jersey.jpg", k.shot]] : [], full = this.draw(k); let d;
		try { d = await this.send("?wait=true", "POST", { ...quiet, embeds: [full], attachments: files.map(([filename], id) => ({ id, filename })) }, files); }
		catch (e) { if (!refused(e)) throw e; console.warn("discord: " + e.message); const { title, url, color, footer } = full; d = await this.send("?wait=true", "POST", { ...quiet, embeds: [{ title, url, color, footer }] }).catch(x => { if (refused(x)) return {}; throw x; }); }
		sql.exec("INSERT OR REPLACE INTO kit_posts (code, guest, shot, message, files, said) VALUES (?, ?, '', ?, ?, ?)", k.code, k.guest || "", d.id || "", JSON.stringify((d.attachments || []).map(a => a.id)), said);
	}
	async send(path, method, body, files = []) {
		const form = new FormData(); form.append("payload_json", JSON.stringify(body)); files.forEach(([name, data], n) => form.append(`files[${n}]`, new Blob([bytes(data)], { type: name.endsWith("png") ? "image/png" : "image/jpeg" }), name));
		for (let n = 0; ; n++) try { return await ask(this.hook + path, { method, ...(files.length ? { body: form } : { body: JSON.stringify(body), headers: { "Content-Type": "application/json" } }) }); }
		catch (e) {
			if (e.status === 429 && e.wait <= 10e3 && n < 3) { await new Promise(r => setTimeout(r, e.wait + 250)); continue; }
			if (e.status === 401 || (e.status === 404 && e.code !== 10008)) throw new Trouble("Discord doesn't know that webhook any more", { dead: true }); throw e;
		}
	}

	draw(k) {
		const r = JSON.parse(k.recipe), custom = k.kind === "custom", g = k.guest ? JSON.parse(k.guest) : null, desk = `${this.home.env.SITE}/jerseys#desk/${k.code}`, [now, color] = STATES[k.state] || STATES.new, open = k.state === "new" || k.state === "talk";
		const texts = (r.items || []).filter(i => i.text).length, logos = (r.items || []).length - texts, what = custom ? `**Custom jersey**${r.colors.length ? " in " + r.colors.join(", ") : ""}\n${md(r.idea)}` : `**${shirts[r.design] || "Premade jersey"}**, ${[logos && some(logos, "logo"), texts && some(texts, "text")].filter(Boolean).join(" and ") || "no logos on it"}${r.libero ? ", libero jersey too" : ""}`;
		const young = g && Date.now() - born(g.id) < 30 * DAY, from = g ? `<@${g.id}>\n${md(g.name)}\n${young ? "**New account**, made" : "Account from"} ${born(g.id).toLocaleDateString("en-GB", { ...(young && { day: "numeric" }), month: "long", year: "numeric", timeZone: "UTC" })}` : k.discord ? `${md(k.discord)}\nTyped in, not checked` : "Not given";
		return { title: cut(`Jersey request: ${md(k.team)}`, 250), url: desk, color, description: cut(what + (k.note ? `\n\n“${md(k.note)}”` : ""), 3500),
			fields: [{ name: "Discord", value: from, inline: true }, { name: "Roblox name they gave", value: `[${md(k.who)}](https://www.roblox.com/users/profile?username=${k.who})\n${this.known(k)}`, inline: true }, { name: now, value: cut((k.state === "no" && k.word ? `“${md(k.word)}”\n` : "") + `[${open ? "Open it on the staff page" : "See it on the staff page"}](${desk})`, 1000) }],
			...(!custom && (k.message ? JSON.parse(k.files || "[]").length : k.shot) && { image: { url: "attachment://jersey.jpg" } }), footer: { text: "Code " + k.code }, timestamp: new Date(k.at).toISOString() };
	}
	known(k) { // what the league's sheet says about that Roblox name
		const l = this.home.read("league")?.value, p = l?.players.find(q => q.user.toLowerCase() === k.who.toLowerCase()), own = p && l.teams.find(t => t.short === p.team), team = l?.teams.find(t => key(t.name) === key(k.team));
		return p && own === team ? (p.captain ? "Captain of this team" : "On this team's list") : p ? `On ${md(own?.name || p.team)}'s list, not on this team's` : team ? "Not on this team's list" : "This team isn't in the sheet yet";
	}
}
