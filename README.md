# Bolley League

Live scores, results and players of the Bolley League. The game sends every match here by itself.

- `src/index.js`: the service (Cloudflare Worker with one Durable Object). It stores matches, reads the teams from the Google Sheet and tells open pages what changed.
- `src/team-photos.js`: the teams' own photos. Put a link to the picture in the sheet's Teams tab, column Photo; the site keeps its own copy.
- `src/photos.js` + `photo/`: the players' photos and the teams' shirts, which make themselves. A team's kit: its five picture ids (torso, right arm, left arm, right leg, left leg; uploaded to the group) in the sheet's Teams tab, column Kit. Column Libero Kit is the same for the team's liberos; empty, they wear the team's. Two more ids after the five (right arm, left arm) are the kit's long sleeves, for players who pick them in the game.
- `src/discord.js`: signing in with Discord before sending a jersey, and the staff's Discord channel, which gets a card for every request.
- `src/kits.js` + `kits/`: the jersey maker at `/jerseys`. A team manager picks a premade shirt (brand, shirt, colours, logos) or fills in the form for a custom one, sends it, and gets a code. The staff opens `/jerseys#desk`, looks at it on the player and says yes: the pictures go to the Roblox group and the game puts the jersey on. The parts of the page are in `kits/` (a premade shirt = its pattern in `macora.js`, `brands.js` or `teamwear.js` and one line in `models.js`; `src/shirt-names.js` has their names for Discord); `public/jerseys.html` is all of them in one file, and that file is what people see.
- `public/`: the pages and the players' photos.
- `wrangler.jsonc`: tells Cloudflare how to install it. Every change in this repo goes online by itself.

The staff's password for the desk is the secret `DESK_KEY` in Cloudflare. Uploading needs a Roblox key that may write the group's assets: either `PHOTO_KEY` has that permission too, or it's a key of its own, the secret `KIT_KEY`. Without one the desk still works by hand (download, upload to the group, paste the ids). A Roblox key nobody uses for 60 days stops working.

Discord needs three secrets in Cloudflare: `JERSEY_WEBHOOK` (the link of a webhook in the staff's channel: Discord, channel settings, Integrations), and `DISCORD_ID` + `DISCORD_SECRET` (Client ID and Client Secret of an app at discord.com/developers, OAuth2, with the Redirect `https://bolley-league.bolleyteam.workers.dev/api/discord/back`). Without the first no cards go out, without the other two people type their Discord name instead of signing in. `/api/discord` says what's set and whether the channel works. Keep that channel for the staff only: a card has the request's code on it.

The password the game sends is the secret `LEAGUE_KEY` in Cloudflare and `BolleyLeagueKey` in Roblox. It never goes in this repo.
