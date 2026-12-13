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

Set `YOUTUBE_API_KEY` in the shell using a private YouTube Data API v3 key and run `npm run sync`. The script reads all pages of channel playlists and videos, skips non-public videos, writes the catalog, then downloads missing posters. Keep the key out of Git and browser code. To regenerate a specific poster, move its old WebP out of `public/posters/` and run `node scripts/posters.mjs`.

Review the changes, especially renamed playlists and films that have been removed or made private. Remove obsolete posters. For a new destination add `public/places/<slug>.webp`, `public/places/<slug>-wide.webp` and the matching credit before building. Run the checks and include the catalog and media updates together. The public site reflects a new snapshot after rebuilding and publishing.

## Routing and deployment

The home page, `/gallery/`, `/about/` and `/legal/` accompany `/drzava/<slug>/` and `/video/<id>/`. Existing Vue hash links are upgraded in the browser. Shared metadata lives in `src/lib/seo.tsx`. Search uses `/search.json` generated at build time. Canonical URLs assume the custom domain at the site root.

GitHub Actions checks pull requests and publishes successful builds from `master` to the existing `gh-pages` branch. The workflow preserves the custom domain and requests a Pages rebuild. It does not update the catalog.
