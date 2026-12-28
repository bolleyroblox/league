# Bolley League

Live scores, results and players of the Bolley League. The game sends every match here by itself.

- `src/index.js`: the service (Cloudflare Worker with one Durable Object). It stores matches, reads the teams from the Google Sheet and tells open pages what changed.
- `src/team-photos.js`: the teams' own photos. Put a link to the picture in the sheet's Teams tab, column Photo; the site keeps its own copy.
- `src/photos.js` + `photo/`: the players' photos and the teams' shirts, which make themselves. A team's kit: its five picture ids (torso, right arm, left arm, right leg, left leg; uploaded to the group) in the sheet's Teams tab, column Kit. Column Libero Kit is the same for the team's liberos; empty, they wear the team's. Two more ids after the five (right arm, left arm) are the kit's long sleeves, for players who pick them in the game.
- `public/`: the page and the players' photos.
- `wrangler.jsonc`: tells Cloudflare how to install it. Every change in this repo goes online by itself.

The password the game sends is the secret `LEAGUE_KEY` in Cloudflare and `BolleyLeagueKey` in Roblox. It never goes in this repo.
