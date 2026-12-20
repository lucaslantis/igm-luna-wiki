# Project State — IGM Luna Wiki (LunaV2.1)

> Last updated: 2026-12-21 | Branch: `main` (`ad116fd`) | Live: https://igm-luna-wiki.vercel.app

## Overall Goal & Live Counts
- **[Done]** Full LunaV2.1 data extraction, cross-linked PWA UI (`index.html`), and production Vercel deploy (`main`, `legacy` frozen at `7a38064`).
- **GitHub:** https://github.com/lucaslantis/igm-luna-wiki | **APK / Pack (RO):** `D:\luna\IdleGuildMaster_LunaV2.1.apk`, `D:\luna\notebooklm_pack_v2.1\` (26 MD files).
- **Classes & Heroes:** `182` standard classes (+ `260` `Plus1..Plus5` ascensions, `20` T9 -> `40` T10 Promotion Rune links) + `12` Hidden Heroes (`194` total).
- **Items & Recipes:** `750` total items (`735` browsable; `10` HQ Upgrades + `5` XP Books hidden from list, `AbyssalScarletMantle` excluded), `392` recipes, `256` items with `droppedBy`.
- **Areas & Enemies:** `28` areas (`13` Dungeons, `8` Repeatable Raids, `7` 1x Epic Raids), `175` enemies (`37` bosses, `20` zero-drop; `175/175` exact drop math).
- **Other Systems:** `24` pets (`8` families), `8` Doctrine trees (`40` abilities / `149` records), `68` achievements, `37` Toxicology status effects, `10` HQ upgrades.
- **Assets & PWA:** `1,346` PNG sprites (`7.44 MB`, `0` missing), `compendium.json` (`2.37 MB`), `playground_skills.js` (`72/72`), `playground_gear_traits.js` (`39` traits, `127` scripted / `9` fallback items), `sw.js` `v2.1.26`.

## Current Focus
Upgraded `#playground` with LunaV2.1 item passives/status procs (`127` scripted / `9` fallback / `279` plain), searchable sprite/stat/effect gear picker modal, and `39` Hero Traits (fixed on `12/12` Hidden Heroes, persisted in `Save Setup` & Build JSON; `sw.js` `v2.1.26`).

## Recent Milestones
- **Step 6.26 (uncommitted):** Extracted `39` traits + `415` items (`127` scripted / `9` fallback) to `playground_gear_traits.js`; added gear modal, trait picker, item combat hooks & scale fixes; `sw.js` `v2.1.26`.
- **Step 6.25 (uncommitted):** Extracted `72/72` T9/T10 + Hidden skills to `playground_skills.js` (active `41/30/1`, passive `57/10/5`); upgraded `playground.js` (37 statuses, UI pills, Save Setup, Clear Log); `sw.js` `v2.1.25`.
- **Step 6.24 (`ad116fd`):** Upgraded `playground.js` to 1-slot (`<Lv.50`) / 2-slot (`>=Lv.50` T10 & Hidden) Doctrine skill-point picker (`19` stat + `4` combat nodes, legacy JSON compat); `sw.js` `v2.1.24`.
- **Step 6.23 (`ad116fd`):** Added standalone `playground.js` (`#playground` T9/T10 + spoiler-gated Hidden sim, `16` starter skills, verified LunaV2.1 math, `8/8` browser checks); `sw.js` `v2.1.23`.
- **Step 6.22 (`f5822d6`):** Dynamic `#changelog` parser loading `CHANGELOG.md` (`V1.0.3`/`V1.0.2`/`V1.0.1`), cached `"./CHANGELOG.md"` in `sw.js` `v2.1.22`.

## Dead Ends & Gotchas (Do Not Repeat)
- **Large files:** Never raw-read `compendium.json` (`2.30 MB`), `catalog.json` (`260 KB`), `sw.js`, or `assets/`; use `scripts/peek.py` or bounded Python scripts.
- **Public repo hygiene:** Keep `scripts/`, `DEV_CHANGELOG.md`, and `STATE_ARCHIVE.md` untracked in `.git/info/exclude` (not `.gitignore` for `scripts/`, so `map_repo.py` maps them).
- **Hidden Hero spoilers:** Keep `#hidden/<id>` spoiler-free by default (password-gated `sessionStorage` unlock only; never put plaintext password in UI/docs).
- **Service Worker:** Always bump `CACHE_NAME` in `sw.js` (`v2.1.x`) whenever `index.html` or `compendium.json` changes.
- **Frozen baseline:** Never modify or force-push `legacy` (`7a38064`); `backup/baseline/` holds original snapshots.

## Exact Next Steps
1. Await next user bug report, UI tweak, or LunaV2.x APK update; verify any `compendium.json` edits against `0` broken refs and `0` unresolved sprites.
2. On any release edit, bump `sw.js`, update local `DEV_CHANGELOG.md` + public `CHANGELOG.md`, and re-run `python -B scripts/map_repo.py`.
