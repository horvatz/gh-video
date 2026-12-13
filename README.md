# Geza Horvat Video

[gezahorvatvideo.si](https://gezahorvatvideo.si/) is a Slovenian collection of travel films and oil paintings. Next.js App Router and TypeScript generate a static site for GitHub Pages. The repository includes the catalog, film posters, destination photography, and original artwork. Builds use local content and need no YouTube credentials.

## Local development

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). The first run converts the original paintings to WebP with Sharp. Later runs reuse unchanged files from the ignored `public/art/` directory.

## Checks and production preview

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run verify
python3 -m http.server 3001 --bind 127.0.0.1 --directory out
```

Open [localhost:3001](http://localhost:3001/). The export in `out/` includes directory indexes, `404.html`, `CNAME`, and `.nojekyll`. The verification script checks the exported routes, metadata, structured video data, sitemap, local links and images. Test interactive changes at phone and desktop widths. Search for `crna gora`, open a film, navigate to the gallery, and try the arrow and Escape keys.

## YouTube consent

The archive serves its own posters, fonts and images. Both video entry points use the same consent dialog and `YouTubeFrame` in `src/components/consent.tsx`. Only a requested film with permission can load the privacy-enhanced embed. Direct external links take visitors to YouTube independently.

Allow and decline decisions are stored for 180 days in `ghv.youtube` on this origin. One-time access is held in memory for the active player. The site has no central consent database. When providers, purposes or scope change, update the Slovenian notice and `/legal/`, then increment `policyVersion` in `src/lib/consent.ts` to invalidate previous choices. Audit the player’s storage and the host’s privacy terms periodically. Keep unrelated optional services behind separate permission checks.

Before release, check the exported site in a fresh browser profile with the network panel open. Opening the dialog, dismissing it and declining must make no third-party requests. Try one-time playback on the home page and on a film page. Close or leave the player and confirm permission is requested again. Allow playback, reload, and confirm the player still waits for Play. Withdraw through the player or footer and verify the frame disappears, including in another open tab.

## Content

- `src/data/catalog.json` holds the public YouTube playlist snapshot. Each playlist becomes a destination. Each public film has a page keyed by its YouTube ID. The site contacts YouTube for the player only after a visitor requests a film and grants permission.
- `src/data/titles.json` stores optional editorial display titles by video ID. Search also matches original titles. The featured films and destination order live in `src/lib/catalog.ts`.
- `public/places/` contains a card photo and a larger banner per slug. The About page lists photographers and original [Unsplash](https://unsplash.com/) links from `src/data/credits.json`.
- `src/data/paintings.ts` maps the original numbered JPEGs under `src/assets/umetniske/` to subjects and alt text. The gallery preserves the previous site's selection of images 1 through 69. The descriptions identify visible subjects. They are not artist-supplied titles.

### Refresh the YouTube archive

Run `npm run sync` with `YOUTUBE_API_KEY` set in the shell. Supply a YouTube Data API v3 key privately and keep it out of Git and browser code. All public film metadata and all thumbnails are fetched again, even if the image URLs are unchanged. The script stages the new set before replacing `src/data/catalog.json` and `public/posters/`. A failed download leaves the existing set intact. A successful refresh removes unavailable films, empty playlists and obsolete posters.

Existing playlist IDs retain their local destination names and URLs. For a new destination add the credited card, banner and entry in `src/data/credits.json` first. The sync skips uncredited playlists. Run the full checks after syncing.

GitHub Actions uses the repository secret `YOUTUBE_API_KEY` on trusted `master` builds. The [weekly schedule](.github/workflows/gh-pages-deploy.yml) runs on Tuesdays at 04:17 UTC after this workflow reaches the default branch. Scheduled and manual runs on `master` also commit the verified snapshot there for offline builds. Pull requests use the checked-in snapshot without a secret. The public site only contacts YouTube on the visitor's request with permission.

Monitor failed runs in Actions. Rerun **Static site** on `master` promptly if a refresh fails. An unsuccessful refresh does not take down or replace the last published site. Production verification rejects snapshots aged 30 days or more, in line with [YouTube's data refresh policy, section III.E.4](https://developers.google.com/youtube/terms/developer-policies). Git history and older clones are not purged by a refresh.

### Reimport the same destination photos

The original destination WebPs came from scripted downloads. A photographer credit links to the source, but does not document a new download. Respect the [Unsplash terms, section 8](https://unsplash.com/terms) and [photo license](https://unsplash.com/license). Use a browser to obtain the original JPEGs individually. The following tooling only reads local files.

1. Run `npm run photos -- list` and open the printed HTML file in a browser. Click **Prenesi** for each missing original, or follow the photographer link to **Download free**. Keep the Unsplash ID in each filename.
2. Run `npm run photos -- import` for the Downloads folder, or append the path to another local folder. Each matching JPEG is checked against the current photo before regenerating its two WebPs with the existing framing. The script records the source URL, import time and SHA-256 hashes in `src/data/photo-imports.json`. It never adds the originals to Git.
3. Run `npm run photos -- check` to see whether any imports are outstanding. Run `npm test` to check the recorded hashes. Review the photos, then commit the WebPs and import records together. The records document local processing. They cannot establish how the original was acquired or retroactively change earlier access.

## Routing and deployment

The home page, `/gallery/`, `/about/` and `/legal/` accompany `/drzava/<slug>/` and `/video/<id>/`. Existing Vue hash links are upgraded in the browser. Shared metadata lives in `src/lib/seo.tsx`. Search uses `/search.json` generated at build time. Canonical URLs assume the custom domain at the site root.

GitHub Actions checks pull requests and publishes successful builds from `master` to the existing `gh-pages` branch. The workflow preserves the custom domain and requests a Pages rebuild.
