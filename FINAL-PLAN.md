# Katch final plan

Updated 2026-12-01.

## The call

SEO is not the growth engine for a browser game. People find these games through a friend's link, a group chat, a Discord lobby, or a streamer. Search catches the people who already heard about it. Keep the SEO work, but treat it as a net, not an engine.

The engine for Katch is a shareable result artifact plus a room link that one player can use to pull in a friend.

## Shipped in this pass

Auth
- Removed the simulated Google sign-in and the fake "Alex Rivera" profile.
- `profileStore.ts` keeps only a local name, avatar and personal records in `localStorage`. No account, no server identity, no fake stats on first load.
- Profile modal now says plainly that data stays in this browser.

Safety
- `lobby:config` is revalidated on both the Worker and the Node server, so a host cannot set arbitrary timers or word lengths after room creation.
- Reaction codes are allowlisted as hex codepoints and player names are capped, on both backends and in the client store.
- Worker and server CORS now use an origin allowlist instead of `*`. Origin is checked on the WebSocket upgrade too.
- Input validation for player names and room codes on both backends.
- Unbiased room codes with rejection sampling. The legacy server no longer uses `Math.random()` for invite codes.
- Session tokens expire after 24 hours on both backends.
- HTTP API rate limit of 60 requests per minute per IP, and 60 socket events per minute per player.
- Removed the public `/api/stats` endpoint and stopped returning raw exception text from joins.

Growth
- Result cards in `src/lib/share.ts`. Duels and solo practice both produce a short tile-summary artifact with a link. Native share sheet when available, clipboard otherwise.
- A share button on the results screen and on solo game over.
- Startup splash cut from 1.1 seconds to 350 ms so a new player reaches the game faster.

SEO and AI search
- Full metadata, Open Graph and Twitter cards, canonical, structured data, a static rules page, sitemap, robots.txt, llms.txt and markdown versions. See `SEO-AEO.md`.

Build and tests pass. 42 engine tests pass.

## Remaining build plan

### Phase 1: fix the domain (you, blocking everything else)

`puto.me` contains a severe profanity in Spanish and Portuguese, two of the biggest browser-game markets. It will get blocked by school and work filters, flagged by chat automods, and avoided by people who do not want to send that link to friends.

Move to a clean short domain such as `katch.gg`, `katch.io` or `playkatch.game`. Keep `katch.puto.me` serving as a mirror for existing links. Point the canonical and sitemap at the new domain in `packages/client/index.html`, `public/sitemap.xml`, `public/llms.txt`, `public/*.md` and `SEO-AEO.md`.

Do this before any promotion. Changing the domain later throws away the links you worked to spread.

### Phase 2: make the share artifact earn its place (me, after your domain choice)

The text card is live but plain. Next steps:
- Render the card as a PNG with the tile row and the run stats, then put it on the clipboard as an image. WhatsApp and Discord show images inline.
- Put "Copy invite link" on the home screen as a first-class action, next to Create room.
- Show the share card on a win and on a narrow loss. A loss by one word is the moment most likely to get a "beat this" reply.

### Phase 3: make it clip-worthy (me, with your call on scope)

- Add a round recap that replays the word chain like the existing history rail, so a viewer can follow what happened in ten seconds.
- Add an exportable recap link with the chain visible to anyone who opens it, without installing.
- Keep the nine VFX effects. They are the visual hook.

A streamer does not need a polished trailer. They need a round where something absurd happens at the last second.

### Phase 4: retention, if you want it

There is no daily puzzle today. A daily fixed starting word, one attempt per day, a spoiler-free emoji tile result, and a streak would create the ritual Wordle has. That is a real product decision, not a small patch, because it adds a second mode and a date-based seed. Say the word and I will spec it.

I left out streak-loss anxiety, forced scarcity and variable-ratio reward loops. They move short-term numbers and burn trust. I would not add them by default.

### Phase 5: seeding (you)

- Post in `r/WebGames`, `r/IndieGaming` and party-game Discord servers. Show a 15-second clip of a real round, not a feature list.
- Send the link to ten friends and watch what they do in the first 60 seconds. If nobody copies a room link, the loop is broken.
- Reach out to small streamers who play party games with chat. A hundred viewers who play beats a thousand impressions.
- Post vertical clips of real reactions. No trailers.

## What you need to do from your side

1. **Pick and register the new domain.** This blocks promotion. Tell me the name and I will update every URL and config.
2. **Commit and push the staged changes.** Nothing deploys until you do. Then open `https://katch.puto.me/how-to-play.html` and `https://katch.puto.me/llms.txt` to confirm the new files are live.
3. **Add `katch.puto.me` (or the new domain) to Google Search Console and Bing Webmaster Tools** and submit `sitemap.xml`. This catches people who hear about the game and then search for it.
4. **Test the first 15 seconds yourself in incognito.** Can a stranger understand the rules and play a word without reading a modal? If not, tell me where you stalled.
5. **Decide on the daily mode** in Phase 4, yes or no.
6. **Seed the launch** in the communities above once the domain is final. I cannot create accounts or post for you.

## What to measure

- Share rate: share clicks divided by finished matches. If it is under 5 percent, the card is not good enough.
- Invite conversion: room links opened divided by room links copied.
- Second-session rate within seven days.
- Where new players come from. Search traffic is a lagging signal; direct links and referrals are the leading one.

Numbers first, then more features. If share rate is low, fixing the card beats adding a game mode.
