# Idle Guild Master Luna Wiki (LunaV2.1)

## Goal
Offline-first Progressive Web App (PWA) wiki for *Idle Guild Master — LunaV2.1*, upgrading Miku's initial build (scraped from embedded save samples) with full decompiled LunaV2.1 mechanics, stats, recipes, drops, and UI views.

## Stack
- **Frontend:** Static vanilla HTML/CSS/JS PWA (`index.html`, `manifest.webmanifest`, `sw.js`) — zero frameworks, zero build step.
- **Data Tooling:** Python 3 **standard library only** (`scripts/`) for parsing, peeking, auditing, and generating JSON data. No third-party packages.
- **Hosting:** Live production on Vercel (`https://igm-luna-wiki.vercel.app`, branch `main`); local preview via `python -m http.server 8000` (keep `netlify.toml` untouched).

## Strict Token-Efficiency & Read-Only Rules
1. **Never raw-read large data/reference files:** `catalog.json` (260 KB), `compendium.json` (2.30 MB), `sw.js` (42 KB), `assets/`, and `D:\luna\notebooklm_pack_v2.1\` must **ONLY** be inspected or updated via compact Python scripts (e.g., `python -X utf8 scripts/peek.py`) — never opened directly with `view_file`/`read_file` or printed in full to stdout.
2. **Read-only reference sources:** Treat `D:\luna\IdleGuildMaster_LunaV2.1.apk` and `D:\luna\notebooklm_pack_v2.1\` as strictly read-only. Ignore any LunaV2.0 files.
3. **Backups before major edits:** Snapshot original files (`compendium.json`, `index.html`, `sw.js`) into `backup/` before overwriting.
4. **Branch policy & multi-line commits:** `legacy` (`7a38064`) is **FROZEN** (original baseline — never modify or force-push). Active production is **`main`** (`https://igm-luna-wiki.vercel.app`). After every verified step, commit and push using a descriptive multi-line commit message (short title + 2–4 bullet points summarizing what changed and verified counts). Keep local-only workflow files (`STATE_ARCHIVE.md`, `DEV_CHANGELOG.md`, `PLAYGROUND_FORMULAS.md`, `LUNA_UPDATE_RUNBOOK.md`, and `scripts/*` except `scripts/map_repo.py`) untracked via `.git/info/exclude`.
5. **Changelogs:** Append detailed technical notes to local `DEV_CHANGELOG.md` (git-excluded via `.git/info/exclude`) and prepend concise player-facing notes (zero dev jargon/local paths) to public `CHANGELOG.md` on every verified release step.
6. **Playground & extractor doc sync:** Any change to `#playground` (`playground.js`, `playground_*.js`) or `scripts/extract_*.py` MUST update local `LUNA_UPDATE_RUNBOOK.md` and `PLAYGROUND_FORMULAS.md` in the same turn.
7. **Continuity tracking:** Continuity files (`GEMINI.md`, `STATE.md`, `CODE_MAP.md`, `scripts/map_repo.py`) are intentionally tracked and pushed to GitHub for mobile reading—do not add them to `.gitignore` or `.git/info/exclude`.

## Commands
```powershell
# Local preview (visit http://localhost:8000)
python -m http.server 8000

# Refresh CODE_MAP.md symbol index after multi-file edits
python scripts/map_repo.py

# Syntax-check all Python scripts
python -m py_compile scripts/*.py
```

## Folder Map
- `assets/` — 1,346 extracted LunaV2.1 PNG sprites (7.44 MB; ignored by AI tools, never list individually).
- `scripts/` — Python 3 stdlib tools (`map_repo.py` is tracked in git for mobile reading; `peek.py`, `audit_baseline.py`, `extract_classes.py`, `extract_items_recipes.py`, `extract_monsters_dungeons.py`, `extract_remaining_systems.py`, and other local scripts are excluded via `.git/info/exclude`).
- `backup/` — Untracked/ignored original snapshots (`compendium.json`, `index.html`) taken before edits.
- `index.html` — Single-file crimson-themed PWA shell, router, search, and renderers.
- `catalog.json` / `compendium.json` — Artwork index (1,345 items) and game data JSON (inspect via Python only).
- `sw.js` / `manifest.webmanifest` / `netlify.toml` — Offline cache worker, PWA manifest, and Netlify config.
- `STATE.md` / `STATE_ARCHIVE.md` / `CODE_MAP.md` / `DEV_CHANGELOG.md` — Live milestone tracker, archived baseline notes, symbol index, and local technical changelog.

## Entry Points
- **Web App:** `index.html` (loads `compendium.json` and `catalog.json`)
- **PWA Offline Layer:** `manifest.webmanifest`, `sw.js`
- **Repo Indexer:** `scripts/map_repo.py` -> `CODE_MAP.md`
