# Changelog — Idle Guild Master LunaV2.1 Wiki

> **Live Side-by-Side Comparison**
> - **Original Baseline (`main`):** https://igm-luna-wiki.vercel.app
> - **Updated Preview (`v2-1`):** https://igm-luna-wiki-git-v2-1-quan-7bb1.vercel.app
> - **Work-in-Progress Draft PR:** https://github.com/lucaslantis/igm-luna-wiki/pull/1

All notable updates to the LunaV2.1 offline-first wiki are documented below in reverse chronological order.

---

## `main` — Show "Drops In", "Dropped By", & Single-Dungeon Ingredient Sources on Item Pages

### What Changed
- **"Drops In" Section (`#item/<id>`):** Added a deduplicated **Drops In** section displaying clickable `#dungeon/<id>` cards (with sprite, name, Dungeon/Raid tag, and drop/monster summary) for all `230` visible items that drop directly in an area or from monsters spawning there.
- **"Dropped By" Monster Table (`#item/<id>`):** Kept and refined the **Dropped By** table (`221` items with monster drops) with clickable `#enemy/<id>` entries, drop rates, quantities, and inline clickable `#dungeon/<id>` location pills.
- **"Farm Ingredients In" & Inline Recipe Sources (`#item/<id>`):** Added an in-memory ingredient resolver (including 1-level sub-ingredient lookup with cycle guards) that surfaces **Farm Ingredients In** single-dungeon cards for `337` crafted items, plus compact inline `Dropped by <Monster> in <Dungeon>` / `Direct drop in <Dungeon>` links directly on each ingredient row inside **Crafted From** (with `compendium.json` untouched).
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.12` to `igm-luna-wiki-offline-v2.1.13` while keeping all `1,353` precache entries (`1,346` assets) intact.

### Purpose
Let players immediately see where any item—or its single-dungeon crafting ingredients—can be farmed without clicking through multiple nested item, monster, and dungeon pages.

---

## `main` — Add Password-Gated Spoiler Lock for Hidden Hero Unlock Conditions

### What Changed
- **Password-Gated Spoiler Box (`index.html`):** Added a compact, dark-crimson spoiler-lock panel inside each Hidden Hero's **★ Unlock Clue & Encounter** section (`#hidden/<id>`). The official Clue, Unlock Area, and Hidden Boss Encounter cards remain visible by default while the true unlock condition stays hidden until unlocked via password (persisted in `sessionStorage` across all 12 Hidden Hero pages until the tab closes or **Lock** is clicked).
- **Spoiler-Safe Listings & Search:** Kept true unlock conditions excluded from Hidden Hero grid cards and global search snippets, and left `compendium.json` completely untouched.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.11` to `igm-luna-wiki-offline-v2.1.12` while preserving all `1,353` precache entries (`1,346` assets).

### Purpose
Keep Hidden Hero discovery spoiler-free by default while allowing players who want the exact unlock requirements to reveal them on demand with a session-wide spoiler lock.

---

## `main` — Hide XP Books from Items UI & Search

### What Changed
- **Exclude XP Books from Visible Items (`index.html`):** Extended `visibleItems()` to hide the 5 XP Book items (`XP Book (Tier 1)`, `XP Book (Tier 2)`, `XP Book (Tier 3)`, `XP Book (Tier 10)`, `XP Book (Tier C)`) from the Items list, category/sub-filter tabs (`All`: `736`, `Consumable`: `106`, `Consumable → Other`: `5`), sidebar/Overview item counters (`741 -> 736`), and global search, while leaving `compendium.json` untouched and keeping all 751 `#item/<id>` routes working.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.10` to `igm-luna-wiki-offline-v2.1.11` while keeping all `1,353` precache entries (`1,346` assets) intact.

### Purpose
Remove non-obtainable/internal XP Book consumables from the browsable Items catalog and search results without modifying game data or breaking any direct item links.

---

## `main` — Update Footer Credits & Add Mod Discord Link

### What Changed
- **Footer Credits & Discord Link (`index.html`):** Updated the global footer across all views to `IGM LunaV2.1 Wiki • Mod by LordKango • Wiki by Lantis (Base by Miku) • Mod Discord`, with `Mod Discord` styled as a crimson-accent external link (`https://discord.gg/QX7DCdetn`, `target="_blank" rel="noopener noreferrer"`) that wraps cleanly on mobile.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.9` to `igm-luna-wiki-offline-v2.1.10` while keeping all `1,353` precache entries (`1,346` assets) intact.

### Purpose
Properly credit the LunaV2.1 mod creator (LordKango), wiki maintainer (Lantis), and original base author (Miku), and give players direct one-click access to the official Mod Discord community.

---

## `v2-1` — Reorganize Items Tabs & Add Weapon / Armor / Consumable Sub-Filters

### What Changed
- **Reorganized Top-Level Items Tabs (`index.html`):** Updated the Items filter bar to logical RPG order — `All`, `Weapon` (160), `Armor` (114), `Accessory` (142), `Consumable` (111), `Evo Vial` (6), and `Material` (208). Grouped `Food` (82), `Potion` (11), `Egg` (8), and general `Consumable` (10) items under `Consumable`, and excluded the 10 non-inventory HQ `Upgrade` entries from the Items list, sidebar/overview counters (`741`), and global search while keeping `#item/<id>` routes intact.
- **Contextual Sub-Filter Pills (`index.html`):** Added a secondary sub-filter bar that appears when browsing **Weapon** (`All`, `Sword`, `Axe`, `Dagger`, `Staff`, `Bow`), **Armor** (`All`, `Heavy Armor`, `Medium Armor`, `Light Armor`), or **Consumable** (`All`, `Food`, `Potion`, `Egg`, `Other`), automatically resetting to `All` when switching top-level tabs or navigation pages.
- **Subtype Badges in Items Table:** Displayed weapon and armor subtype tags (e.g. `Weapon` + `Sword`, `Armor` + `Heavy Armor`) in the Meta column alongside preserved `Food` / `Potion` / `Egg` / `Consumable` badges.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.8` to `igm-luna-wiki-offline-v2.1.9` while keeping all `1,353` precache entries (`1,346` assets) intact.

### Purpose
Make browsing the 741 inventory items faster and cleaner by grouping consumables, hiding non-inventory headquarters upgrades from the items list, and letting players drill directly into specific weapon types, armor classes, and consumable categories.

---

## `v2-1` — Populate Missing Enemy & Boss Pools for Snake Pits & Metropolis bathed in Yellow

### What Changed
- **Snake Pits (`1 -> 9` enemies, `1 -> 2` bosses, `1 -> 4` direct drops):** Populated the full enemy roster (`Serpentide`, `Serpent Guard`, `Snake Tamer`, `Green Snake`, `Red Snake`, `Blue Snake`, `Gold Snake`, `World Devourer` [Boss], and `Snake Lord` [Hidden Hero Boss]) plus room search drops (`Serpent Egg`, `Ebony Ore`, `Snake Scales`, `Serpent Bone`).
- **Metropolis bathed in Yellow (`0 -> 17` enemies, `0 -> 3` bosses):** Populated all street formations and Museum / Military Base / Prison wave encounters (`Civilian` A/B/C, `Horseless Carriage`, `Poet in Yellow`, `Hitman`, `Militia`, `Gunman`, `Man-made Dragon`, `Bone Pile`, `Bone Pterodactyl`, `Bone Velociraptor`, `Bone T-Rex`, `Prisoner`, plus Wave 5 site bosses `The Keeper`, `Large Metal Monstrosity`, and `Man Devourer`).
- **Reverse Cross-Linking & Grammar:** Re-linked `enemies[].locations` and `items[].droppedBy[].locations` for both dungeons (without modifying the other 26 dungeons/raids) and fixed singular/plural grammar in dungeon summary notes (`1 enemy, 1 boss`).
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.7` to `igm-luna-wiki-offline-v2.1.8` while preserving all `1,353` precache entries (`1,346` assets).

### Purpose
Ensure LunaV2.1's two endgame expansion dungeons display their complete monster rosters, bosses, and drop links instead of empty/partial tables.

---

## `v2-1` — Spoiler-Free Hidden Hero Pages (Clue Only)

### What Changed
- **Hidden Hero Detail Pages (`#hidden/<id>`):** Removed the explicit spoiler `unlockCondition` text line from the UI and renamed the section heading to **★ Unlock Clue & Encounter**, keeping the official **Clue** callout box alongside the clickable **Unlock Area** and **Hidden Boss Encounter** cards.
- **Spoiler-Free Filtering & Global Search (`index.html`):** Removed `h.unlockCondition` from Hidden Hero search indexing (indexing `h.clue` instead) while preserving all underlying data in `compendium.json` untouched.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.6` to `igm-luna-wiki-offline-v2.1.7` while keeping all `1,353` precache entries (`1,346` assets) intact.

### Purpose
Preserve the fun of discovering Hidden Heroes via their official in-game clues while still letting players inspect each hero's area, boss encounter, stats, and skill kit.

---

## `v2-1` — Consolidated Sidebar Navigation (Hidden Heroes Inside Classes)

### What Changed
- **Hidden Heroes Moved into Classes (`index.html`):** Removed the standalone `Hidden Heroes` sidebar link and added **★ Hidden Heroes** (`12 heroes`) as the 6th branch tab inside **Classes** (responsive 6-column desktop grid alongside Footman, Apprentice, Archer, Rogue, and Outlander). Updated the `Classes` sidebar counter to the combined `194` total and header badge to `182 CLASSES • 12 HIDDEN`, hiding tree-only buttons when the Hidden Heroes tab is active.
- **Removed `Recipes` & `Upgrades` Sidebar Menus:** Removed standalone `Recipes` and `Upgrades` links from the left sidebar and Overview cards to keep navigation concise while preserving all `compendium.json` data and the `#recipe/<id>` and `#hidden/<id>` detail routes (with `#hidden` / `#hidden-heroes` routing directly into the Hidden Heroes tab inside Classes).
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.5` to `igm-luna-wiki-offline-v2.1.6` while keeping all `1,353` precache entries (`1,346` assets) intact.

### Purpose
Streamline the sidebar from 12 items down to 9 focused destinations and group all playable units (standard branch classes and Hidden Heroes) together in one unified Classes view without breaking any crafting or detail cross-links.

---

## `v2-1` — Cleaner Player-Facing UI & Simplified Achievements Categories

### What Changed
- **Hidden Internal Code IDs (`index.html`):** Removed visible raw internal code IDs underneath entity names across all list tables, detail page headers, ascension rows, recipe tags, pet ability badges, and global search chips (while keeping all `#item/`, `#hero/`, `#pet/`, and other hash routes fully intact).
- **Simplified Achievements Categories:** Merged `Vanilla`, `Luna Area`, and `Luna Boss` into **`General`**, leaving clean **`All`**, **`General`**, and **`Hidden Hero`** filter pills and badges while keeping search, gem rewards, and unlock conditions intact.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.4` to `igm-luna-wiki-offline-v2.1.5` while preserving all `1,353` precache entries.

### Purpose
Make every wiki page feel like a polished player-facing reference with clean in-game names instead of internal developer identifiers, and streamline achievement browsing to General vs. Hidden Hero.

---

## `v2-1` — Pets Guaranteed First Ability Pool Column & Placeholder Cleanup

### What Changed
- **Pets List Table (`index.html`):** Replaced the flavor `Summary` column with **Guaranteed First Ability Pool**, displaying each pet's Slot 1 guaranteed ability pills and compact effect line directly in the row while keeping the full flavor description on `#pet/<id>` detail pages.
- **Pets Search & Text Cleanup:** Extended the Pets filter to match guaranteed ability names/effects (e.g., `Bright`, `Curious`, `Magic`) and formatted raw Android placeholders (`%s%%` -> `X%`, `%s` -> `X`) across both the Pets list and `#pet/<id>` detail pages.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.3` to `igm-luna-wiki-offline-v2.1.4` while keeping all `1,353` precache entries intact.

### Purpose
Let players compare and search pets by their guaranteed Slot 1 abilities directly from the Pets directory with clean, human-readable ability descriptions.

---

## `v2-1` — Authoritative In-Game Toxicology Status Effects

### What Changed
- **Status Effects (`43 -> 37`, exact Toxicology order):** Rebuilt `compendium.json["statusEffects"]` directly from the in-game Toxicology source (`Toxicology.java` + `StatusEffectType.java`), replacing short combat-log phrases with the exact in-game detailed mechanical explanations, display order, and verified icon paths (`0` unresolved sprites, `0` empty descriptions).
- **Status Effects UI (`index.html`):** Upgraded the Status Effects (Toxicology) table to show crisp pixelated icons, exact Toxicology display order & names, Buff/Debuff + Stackable/Persists badges, and full non-truncated explanation text.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.2` to `igm-luna-wiki-offline-v2.1.3` while keeping all `1,353` precache entries intact.

### Purpose
Ensure every status effect in the wiki matches the exact in-game Toxicology reference word-for-word, including full curse summon rules, bleed/thorns/leech stack decay, and turn-timing mechanics.

---

## `v2-1` — T9 → T10 Promotion Rune Tree Wiring & Inline Skill Explanations

### What Changed
- **Full T9 → T10 Promotion Tree (`182 / 182` reachable, `0` unlinked):** Wired all `20` T9 classes to their exact `40` T10 Promotion Rune evolutions (`promotesTo` / `promotesFrom`) and added structured T10 metadata (`promotionType: "PromotionRune"`, `promotionItemId: "PromotionScroll"`, eligibility requirement, and T10 reversion refund note).
- **T1–T9 vs. T10 Visual Distinction:** Nested all 40 T10 classes directly under their T9 parents with gold dashed connectors, gold `T10` badges, and compact `Promotion Rune • Ascended Lv.45` tags. Upgraded `#hero/<id>` pages with a gold **Promotion Rune Evolution** callout box (T10) and **"T10 Promotion Rune Evolutions"** section (T9) with clickable `#item/PromotionScroll` links.
- **`Show All Skills` Toggle & Full Branch Expand:** Added a one-click `Show All Skills` / `Hide Skills` toggle in the Classes toolbar to reveal inline Active/Passive skill descriptions (and T10 Promotion Rune rules) directly under every visible row, and verified `Expand All` recursively opens every tier from T1 through T10.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1.1` to `igm-luna-wiki-offline-v2.1.2` while preserving all `1,353` precache entries.

### Purpose
Give players a complete, unbroken T1–T10 class progression map with clear Promotion Rune rules and instant inline skill explanations without having to open each class individually.

---

## `v2-1` — Inline Clickable Drop Chips on Dungeon & Raid Pages

### What Changed
- **Enemies Table (`#dungeon/<id>`):** Replaced plain item-count text in the `Drops` column with a wrapping flex list of clickable `#item/<itemId>` drop chips displaying each item's `20px` pixel sprite, name, drop chance `%`, and quantity when `> 1` (or muted `—` if empty).
- **Bosses Cards (`#dungeon/<id>`):** Upgraded the Bosses section to structured cards that keep the boss header clickable to `#enemy/<enemyId>` while rendering inline clickable `#item/<itemId>` drop chips underneath without nested `<a>` tags or click conflicts.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v2.1` to `igm-luna-wiki-offline-v2.1.1` while keeping all `1,353` precache entries intact.

### Purpose
Let players inspect every monster and boss drop directly from any Dungeon or Raid page without clicking into each individual enemy, while ensuring returning browsers pick up the updated UI immediately.

---

## `v2-1` — Step 6: Pets, Doctrines, Achievements, Status Effects, Upgrades & Service Worker Cache Bump

### What Changed
- **Pets (`5 -> 24`):** Expanded from 5 stub identifiers to all 24 LunaV2.1 pets across 8 families (`Avian`, `Construct`, `Esoteric`, `Insect`, `Reptile`, `Serpent`, `Wild`, `Wooden`) with hatch rates (`75%` / `20%` / `5%`), ability slot counts (`2–4`), guaranteed first-ability pools with scaling formulas, resolved sprites (`0` missing), and bidirectional egg cross-links (`eggItemId` on pets + `hatchesPets` on all 8 egg items). Added clickable `#pet/<id>` detail pages and clickable pet chips on Egg item pages.
- **Doctrines (`8` trees, `40` abilities, `149` records enriched):** Added all 8 ascension Doctrine trees (`Affliction`, `Control`, `Fortitude`, `Grace`, `Illusion`, `Knowledge`, `Ruin`, `War`) with tier, point cost, max level, per-level scaling, unlock notes, and icons; enriched all 149 baseline DEX doctrine records.
- **Achievements (`50 -> 68`):** Enriched all 50 vanilla achievements with human-readable titles, unlock conditions, and gem rewards, and added 18 LunaV2.1 expansion achievements (bosses, areas, and hidden heroes).
- **Status Effects (`43`) & Upgrades (`10`):** Added top-level `statusEffects` (all combat buffs/debuffs, covering `29/29` status icons) and `upgrades` (all 10 permanent Headquarters upgrades with gem prices and purchase caps, covering `9/9` upgrade icons).
- **Sidebar & Search UI:** Added searchable views, filter pills, home cards, global search coverage, and live sidebar counters for **Doctrines**, **Achievements**, **Status Effects**, and **Upgrades**.
- **Offline Cache (`sw.js`):** Bumped `CACHE_NAME` from `igm-luna-wiki-offline-v3` to `igm-luna-wiki-offline-v2.1` while keeping all `1,346` precache asset entries intact.

### Purpose
Complete full LunaV2.1 gameplay coverage beyond core combat/gear so players can look up pet hatching, ascension doctrines, achievement rewards, status mechanics, and HQ upgrades offline, while ensuring browsers automatically drop stale v3 service worker caches.

---

## `v2-1` — Footer Credit Update

### What Changed
- Updated the bottom wiki footer attribution in `index.html` to `Made by Miku/Lantis`.

### Purpose
Credit both Miku's original crimson PWA layout and Lantis's LunaV2.1 data/UI overhaul consistently across every wiki view.

---

## `v2-1` — Collapsible Branch-Tree Classes UI

### What Changed
- Replaced the flat Classes table with an interactive collapsible branch-tree view (`Footman`, `Apprentice`, `Archer`, `Rogue`, `Outlander`) displaying tier progression (`T1–T10`), inline Active/Passive skill pills, and a collapsible Tier 10 group.

### Purpose
Make class promotion paths and tier forks immediately readable at a glance instead of scrolling through 182 flat rows.

---

## `v2-1` — Step 5: Clickable Cross-Linked Detail UI

### What Changed
- Upgraded `index.html` with dynamic live sidebar counters, `entry.sprite`-first sprite resolution, category filter pills, cross-category global search, and hash-routed detail pages (`#item/`, `#recipe/`, `#enemy/`, `#dungeon/`, `#hero/`, `#hidden/`) with Back/Forward navigation.

### Purpose
Turn the wiki into a true interconnected reference where players can jump directly between items, crafting recipes, enemy drop tables, dungeons, raids, and hero kits.

---

## `v2-1` — Step 4: Monsters, Dungeons & Raids + Drop Linker

### What Changed
- Expanded `enemies` (`49 -> 175`, including `28` bosses) and `dungeons` (`23 -> 28`: `13` Dungeons + `15` Raids) with full stats, skills, enemy pools, room drops, and unlock requirements.
- Wired `droppedBy` back-references onto `229 / 751` items (`0` broken refs, `0` unresolved sprites; fixed `TutorialWolf` sprite mapping).

### Purpose
Provide accurate LunaV2.1 bestiary stats and exact drop-rate routing so players can trace every farmable item back to its monster and dungeon/raid.

---

## `v2-1` — Step 3: Items & Recipes + Cross-Linking

### What Changed
- Expanded `items` (`198 -> 751`) and `recipes` (`388 -> 392`), replacing all `388` null-ingredient stubs with verified crafting ingredients, gold costs, and workshop requirements.
- Wired bidirectional `craftedFrom` and `usedIn` links across all items (`0` broken `itemId` refs, `0` unresolved sprites; fixed all 8 previously unmatched sprites).

### Purpose
Eliminate stub recipes and enable full crafting tree navigation from raw materials to endgame gear.

---

## `v2-1` — Step 2: Classes & Hidden Heroes Data

### What Changed
- Expanded `heroes` (`13 -> 182` standard classes with `260` nested `Plus1..Plus5` ascension tiers) and added `hiddenHeroes` (`12`) with exact unlock conditions, boss encounters, base stats, skills, and resolved sprites (`0` missing stats, `0` unresolved sprites).

### Purpose
Replace the partial save-scraped hero list with complete, verified LunaV2.1 class progression and hidden hero unlock mechanics.

---

## `main` (`7a38064`) — Baseline Static Wiki

### What Changed
- Preserved Miku's original crimson-themed offline-first PWA (`index.html`, `catalog.json`, `compendium.json`, `sw.js`, `manifest.webmanifest`, and `1,346` extracted sprites) as the frozen `main` baseline.

### Purpose
Maintain a stable, public reference deployment (`main`) for side-by-side comparison while LunaV2.1 upgrades are developed and verified on `v2-1`.
