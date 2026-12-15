# Idle Guild Master Luna Wiki — Offline App

A fan-made, installable Progressive Web App (PWA), created by Miku. No login, account, or cloud database is required.

## Install on Android

1. Publish this folder to any static HTTPS host (Netlify Drop, Cloudflare Pages, or GitHub Pages).
2. On your Android phone, open the published HTTPS address in Chrome while online.
3. Keep the page open until the first load and offline cache finish. The service worker saves the app, catalogue, and local artwork.
4. Tap **Install app** if shown, or Chrome menu → **Install app** / **Add to Home screen**.
5. Open the installed app. After the first successful online visit and cache, browsing/searching works offline.

## Important

- The app package is ready, but it is **not published to a public web address** yet. A hosting account or someone with hosting access must publish it once. I cannot publish it under your account without access/authorization.
- Keep the folder structure intact when uploading. `index.html`, `catalog.json`, `compendium.json`, `manifest.webmanifest`, `sw.js`, and `assets/` must stay together.
- A first online visit is required; offline installation cannot begin from a ZIP file alone.
- For local testing, run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Included

- `index.html` — responsive searchable wiki
- `catalog.json` — searchable catalogue of extracted APK artwork
- `assets/` — locally stored game artwork
- `compendium.json` — technical identifiers found in APK embedded sample data
- `manifest.webmanifest` — install metadata
- `sw.js` — offline cache

## Accuracy and rights

Artwork is authentic to the supplied APK. Display labels are derived from resource filenames and may not equal official in-game names. Image presence alone does not prove gameplay facts such as stats, unlock conditions, recipes, drops, or combat mechanics. This is an unofficial fan project; game artwork and intellectual property remain with their rights holder. Obtain permission before public redistribution.
