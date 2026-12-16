# LeetGraph

[Build your card](https://leetgraph-nine.vercel.app/)

Generate a self-contained SVG from a public LeetCode profile. The card combines a portrait, global rank, solved counts, difficulty bars and a 365-day submission calendar. The builder generates Markdown, centered HTML and direct image links.

<p align="center">
  <a href="https://leetgraph-nine.vercel.app/api/card?username=TANAY_UMRE&amp;theme=radical"><img src="https://leetgraph-nine.vercel.app/api/card?username=TANAY_UMRE&amp;theme=radical&amp;width=560&amp;hide_heatmap=true" width="560" alt="Tanay Umre’s LeetCode activity in Radical" /></a><br />
  <a href="https://leetgraph-nine.vercel.app/api/card?username=OmAmar&amp;theme=tokyo_night"><img src="https://leetgraph-nine.vercel.app/api/card?username=OmAmar&amp;theme=tokyo_night&amp;width=560&amp;hide_heatmap=true" width="560" alt="Om Amar’s LeetCode activity in Tokyo Night" /></a><br />
  <a href="https://leetgraph-nine.vercel.app/api/card?username=Ashish_Pakhale&amp;theme=github_dark"><img src="https://leetgraph-nine.vercel.app/api/card?username=Ashish_Pakhale&amp;theme=github_dark&amp;width=560&amp;hide_heatmap=true" width="560" alt="Ashish Pakhale’s LeetCode activity in GitHub Dark" /></a>
</p>

Select a compact preview to see its full heatmap. The builder follows your system’s light or dark appearance. The website displays three saved theme examples above one interactive preview. With the username blank, the browser renders a fictional demo profile named Nova Byte with illustrative statistics locally, without contacting LeetCode. Enter a username to load a live card and enable embed links. Clearing the field returns to the sample.

## Run locally

Install Node.js 24 LTS and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open the [builder](http://127.0.0.1:5173/) or the [SVG endpoint](http://127.0.0.1:5173/api/card?username=TANAY_UMRE). No LeetCode keys, sessions, database or environment variables are required. Local links only work on this machine.

## Deploy to Vercel

1. From the project root run `npm run build`, then `npx vercel@latest login`. Complete the sign-in in your browser.
2. Run `npx vercel@latest --prod`. Choose your personal scope, create a project named `leetgraph` and use `./` as the root. Keep the Vite build settings. The included `vercel.json` selects `npm run build`, output directory `dist` and a 15-second function limit. Vercel serves `api/card.ts` separately.
3. Alternatively, push the source and lockfile to GitHub, import that repository at [Vercel New Project](https://vercel.com/new), select Vite and deploy from the repository root. To override the default LeetGraph source link, set `VITE_SOURCE_URL` to the full HTTPS GitHub repository URL before building. This value is public.
4. Open the stable production domain in a signed-out browser. Check that `/api/card?username=TANAY_UMRE` returns a card and HTTP 200 without a sign-in prompt. A deployment that requires authentication cannot serve GitHub images.
5. Open the builder on that production domain, enter the profile and choose **HTML → Copy HTML**. Paste into your profile README. The builder uses the current origin, so avoid copying a preview deployment or localhost link.

See the [Vercel deployment CLI](https://vercel.com/docs/cli/deploy) and [Node.js functions](https://vercel.com/docs/functions/runtimes/node-js).

## GitHub profile README

Replace `TANAY_UMRE` with your username and remove or change the optional display name.

```html
<p align="center">
  <a href="https://leetcode.com/u/TANAY_UMRE/">
    <img src="https://leetgraph-nine.vercel.app/api/card?username=TANAY_UMRE&amp;name=Tanay%20Umre&amp;theme=radical"
         alt="Tanay Umre's LeetCode Activity" width="800" />
  </a>
</p>
```

```md
[![LeetCode Activity](https://leetgraph-nine.vercel.app/api/card?username=TANAY_UMRE)](https://leetcode.com/u/TANAY_UMRE/)
```

## API

`GET /api/card?username=TANAY_UMRE` returns `image/svg+xml; charset=utf-8`. HEAD is also supported. URL-encode values. Unknown and repeated keys are rejected.

| Key | Accepted values | Default |
| --- | --- | --- |
| username | 1–40 ASCII letters, digits, underscores or hyphens | Required |
| name | Up to 80 characters including letters, numbers, spaces and supported punctuation | Public name, then username |
| theme | radical, dark, github_dark, light, tokyo_night, dracula, nord, sunset, ocean, espresso, rose, mint | radical |
| width | Integer 320–2000 px | 800 |
| radius | Integer 0–32 in viewBox units | 18 |
| hide_border | true or false, outer border only | false |
| hide_avatar | true or false, skip avatar download | false |
| hide_rank | true or false | false |
| hide_streak | true or false, both streaks | false |
| hide_heatmap | true or false, shorten the SVG | false |
| bg_color | Six hex digits | Theme background |
| title_color | Six hex digits | Theme accent |
| text_color | Six hex digits | Theme foreground |
| border_color | Six hex digits | Theme border |

Colors also accept a URL-encoded leading hash (`%23`). For example, `/api/card?username=TANAY_UMRE&theme=github_dark&title_color=58a6ff&hide_rank=true`. Check contrast after overriding a theme. Long names are shortened to fit. The default viewBox is 800 × 380, or 800 × 238 without the grid.

Invalid input returns 400, unavailable users 404, unsupported methods 405, upstream throttling 429, unexpected service errors 500, invalid upstream data 502, blocked access 503 and timeouts 504. Errors include a short SVG message and `no-store`. Some image proxies suppress non-200 responses. Open the API URL directly to diagnose them.

## How the data works

- `api/card.ts` validates requests through `src/options.ts`, which also defines all twelve palettes. The Vite builder and the server share these settings.
- `src/leetcode.ts` sends one public [LeetCode GraphQL](https://leetcode.com/graphql/) query for the profile, site totals, accepted problem counts and the calendar years intersecting the window. The ring uses the All counts. Each bar uses its corresponding site total. Missing counts show N/A and unavailable ranks disappear.
- Avatar retrieval depends on the returned profile. Only HTTPS LeetCode and assets.leetcode.com images are accepted, with no redirects, a 512 KiB cap and a three-second timeout. Sharp decodes validated PNG, JPEG or WebP images and embeds a resized PNG. Other sources fall back to initials. The profile request has a seven-second timeout.
- `src/calendar.ts` includes today and the preceding 364 UTC dates. A day with at least one submission counts as active. Best streak is the longest consecutive run inside the window. Current streak ends today and is zero until today has a submission. Both are capped at 365 days. Submission totals include unsuccessful attempts. These numbers may differ from local-time or lifetime statistics.
- `src/render.ts` draws the card, icons and Sunday-first grid. The five shades correspond to 0, 1–2, 3–5, 6–9 and 10+ submissions. Short partial months may have no label. A missing or malformed calendar hides the grid and reports unavailability. An empty calendar shows zero activity.
- Successful responses request five minutes of browser caching, one hour of shared caching and up to one day of stale service during revalidation. Updates depend on requests, [CDN caching](https://vercel.com/docs/caching/cache-control-headers), GitHub’s image proxy and LeetCode. The data is not real-time.

The upstream schema is unofficial and can change. LeetCode can restrict hosting providers or rate-limit requests. There is no access-control bypass or example-data fallback. The builder requires JavaScript. The exported SVG works as a single image without scripts, remote fonts or external avatar requests.

## Contributing

Run `npm run lint`, `npm run check`, `npm test` and `npm run build` before opening a pull request. Tests use isolated offline fixtures. Use `npm run previews` to refresh the gallery and two full-size snapshots with live data, then inspect [the size checks](http://127.0.0.1:5173/tests/visual.html) with the development server running. Include relevant tests and visual evidence for changes to layout or date handling.

## License and credits

[MIT](LICENSE) for project code. This unofficial community tool is not affiliated with LeetCode. LeetCode branding belongs to its owner and profile images remain the property of their respective owners. SVG geometry is drawn in code. Image processing uses [Sharp](https://github.com/lovell/sharp) (Apache-2.0) and [libvips](https://github.com/libvips/libvips) (LGPL-2.1-or-later). Development uses Vite, TypeScript, tsx, Biome and Node’s test runner. Dependency licenses are distributed with their packages.
