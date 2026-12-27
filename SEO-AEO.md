# Katch SEO and AI-search work

Done on 2026-12-01. This file records what changed in the repo and what still needs a human with account access.

## What changed in the repo

- `packages/client/index.html`: title, description, canonical, robots, theme color, Open Graph and Twitter cards, a 1200x630 social image, `VideoGame` / `WebSite` / `WebPage` / `Organization` JSON-LD, links to the markdown version and `llms.txt`, and crawlable HTML content inside `#root` for agents that do not run JavaScript. Also removed `user-scalable=no` from the viewport.
- `packages/client/public/how-to-play.html`: a standalone static rules page with its own metadata, `FAQPage` and `BreadcrumbList` JSON-LD. No JavaScript needed to read it.
- `packages/client/public/robots.txt`, `sitemap.xml`: both search and AI crawlers are allowed. Sitemap lists the home page and the rules page.
- `packages/client/public/llms.txt`, `llms-full.txt`, `index.md`, `how-to-play.md`: plain-text sources following the llms.txt v2.1 format, with `rel="alternate"` and `rel="describedby"` links from the HTML pages.
- `packages/client/public/og-image.svg` and `og-image.png`: social preview image, generated locally from SVG.

Primary URL is `https://katch.puto.me/`. The GitHub Pages mirror at `https://kavy-codes.github.io/katch/` can keep serving, but its canonical points to the primary domain.

## Deploy

The new files are staged but not committed. Commit and push to `main`, then confirm:

- `https://katch.puto.me/robots.txt`
- `https://katch.puto.me/sitemap.xml`
- `https://katch.puto.me/llms.txt`
- `https://katch.puto.me/how-to-play.html`
- `https://katch.puto.me/og-image.png`

All should return 200. `npm run build` copies everything in `public/` into `dist/`.

## Needs account access

1. Google Search Console: add `katch.puto.me` as a property, submit `sitemap.xml`, and use URL Inspection on the home page and rules page.
2. Bing Webmaster Tools: import the Google Search Console data or submit the sitemap directly. Copilot and several other assistants read the Bing index.
3. Check indexing after a few weeks with `site:katch.puto.me`. Expect no guarantees and no instant result.
4. Submit the `llms.txt` URL to the public llms.txt directories (`llmstxt.site`, `directory.llmstxt.cloud`, `llmstxthub.com`). This helps agents discover the plain-text files.
5. Publish the same factual description on external pages you control: the GitHub README, a Product Hunt launch, and game directories. Assistants lean on repeated, consistent facts from multiple sources. Use the same wording: "Katch is a free browser word game where you change one letter to make a new word before the timer expires."

## Limits of this work

The home page is a React SPA. The crawlable HTML in `index.html` is replaced when React mounts, so it mainly helps crawlers that do not execute JavaScript. Google and Bing render JavaScript and will see the app itself. The static rules page is fully readable by every crawler. If you want every in-app screen indexed, add prerendering or real routes later.

Google does not use the `keywords` meta tag, and no ratings or reviews were added to structured data because none were supplied. Fabricated ratings can get a manual penalty.

## Performance

The production JS bundle is about 603 KB uncompressed / 189 KB gzip. Vite warns about it. Splitting Framer Motion, GSAP and the canvas effects into lazy chunks would improve first load, which helps both search ranking and player retention. This was not changed as part of this pass.
