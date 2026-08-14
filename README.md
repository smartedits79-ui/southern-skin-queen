# Southern Skin Queen — Permanently Southern LLC

Marketing site for Raina Slater, LE · LP · PMUA — Victory Park, Dallas TX.

Plain static HTML/CSS/JS. No build step, no dependencies.

## Local preview

```
node server.js
```

Then open http://localhost:4321

## Deploy (Vercel)

The site is fully static, so Vercel serves it as-is — no framework, no build command.

```
npx vercel login
npx vercel --prod
```

When prompted:

| Prompt | Answer |
| --- | --- |
| Set up and deploy? | **Y** |
| Which scope? | your account |
| Link to existing project? | **N** |
| Project name | `southern-skin-queen` |
| In which directory is your code? | `./` |
| Modify build settings? | **N** |

`vercel.json` already sets caching and security headers. `server.js` is excluded
from deploys via `.vercelignore` — it is a local convenience only.

## Editing the content you'll actually want to change

| What | Where |
| --- | --- |
| Before/after treatment names + timeframes | `index.html`, search `← treatment name` |
| Opening hours | `index.html` `.hours` table **and** `SCHEDULE` in `assets/js/main.js` |
| Phone / email / booking links | `index.html` — search for `tel:`, `mailto:`, `squareup`, `vivwellness` |
| Colours | `assets/css/style.css`, the `:root` block at the top |
| Photos | `assets/img/` — keep the same filenames to avoid touching the HTML |

### Hours live in two places

The visible table is in `index.html`. The "Open now / Closed" badge is driven by
`SCHEDULE` in `assets/js/main.js` (minutes from midnight, **America/Chicago** —
it always uses the studio's timezone, never the visitor's). Update both together.

## After connecting a custom domain

1. Uncomment the `<link rel="canonical">` in `index.html` and set your domain.
2. Set `og:image` to an absolute URL so link previews work on social.
3. Uncomment the `Sitemap:` line in `robots.txt`.
