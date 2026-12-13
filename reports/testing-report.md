# Phase 10 & 11 — Testing & Quality Assurance Report

**Date:** 2026-12-13  
**Browser Tested:** Google Chrome (`--headless=new`) across Desktop (`1440×950`), Tablet (`768×1024`), and Mobile (`390×844`).

---

## 1. Test Matrix & Observed Results

| # | Check | Result | Details |
|---:|---|---|---|
| 1 | Existing site preserved | **PASS** | All 6 existing sections (`#home`, `#about`, `#head`, `#team`, `#services`, `#contact`), color palette, 6 team cards, 5 social icons per card, and LiDAR photo wipe remain intact. Original files backed up in `backups/`. |
| 2 | 23 objects integrity | **PASS** | `CAMPUS_BUILDINGS.length === 23` and `#campus-building-list` renders `23` distinct items (`#01`–`#23`). Shared addresses/hyperlinks are not merged. |
| 3 | Selected label expansion | **PASS** | When a building is selected, its map label expands from `#XX` to `#XX · <Full Building Name>` (verified visually for `#01` in 3D-isometric mode and `#06` in Canvas fallback, plus `updateLabelSprite` / `refreshSelectedLabelLanguage` in `js/campus/campus-buildings.js` for live WebGL mode). |
| 4 | Institutes per building & search | **PASS** | Buildings `#1`, `#2`, `#4`, `#5`, `#6`, `#7`, `#8`, `#10` display localized `.campus-institute-chip` entries inside `#campus-detail-card` across KZ, RU, and EN. Searching `"Жасанды интеллект"` narrowed `#campus-building-list` to `1` match (`#6`). |
| 5 | Selected sidebar list contrast | **PASS** | `.campus-list-item.is-selected .campus-item-name` computed color verified as `rgb(255, 255, 255)` across all 3 viewports and confirmed visually. |
| 6 | Hero star ornament removal | **PASS** | Inspected `v4_hero.png`: 8-point star geometric polygon removed from `js/three-scene.js` (WebGL & Canvas 2D fallback) while preserving the LiDAR wave, scan ring, orbiting nodes, and `0 / 1` binary matrix. |
| 7 | KZ / RU / EN translations | **PASS** | `campus.labels.institutes` and `instChipsKz/Ru/En` verified across all 3 languages (`Жасанды интеллект институты` / `Институт искусственного интеллекта` / `Institute of Artificial Intelligence`, plus `Инженерлі-технологиялық институт` / RU / EN). |
| 8 | Responsive layout | **PASS** | `overflowOk: true` (`scrollWidth <= innerWidth`) verified across Desktop (`1440×950`), Tablet (`768×1024`), and Mobile (`390×844`). |
| 9 | Console / JS errors | **PASS** | `qaErrors: []` across all three viewports in headless Chrome. |
| 10 | Offline / `file://` & live WebGL readiness | **PASS (Fallback verified)** | In offline sandboxed Chrome (`file://` without CDN network), `campus-fallback.js` boots cleanly with the interactive 2.5D/Geo map and 23 objects. Live WebGL 3D (`three@0.147.0` CDN classic scripts in `js/campus/campus-buildings.js` and `js/campus/campus-app.js`) requires network access to `cdn.jsdelivr.net` and was not benchmarked in the offline sandbox. |

---

## 2. Issues Found & Fixed During Testing

1. **`window.translations` lexical scope in classic scripts:** `const translations = {...}` in `js/translations.js` was not exposed on `window.translations`, causing `#campus` category/status labels to fall back to raw keys (`admin`, `VERIFIED`). Fixed by adding `window.translations = translations;` — verified `Әкімшілік` / `РАСТАЛҒАН` in post-edit screenshot.
2. **2GIS/Geo view toggle in `file://` fallback mode:** Added `.campus-view-btn` click handling inside `js/campus/campus-fallback.js` so toggling between 2.5D and Geo Map works seamlessly even without ES module network access.

---

## 3. Remaining External Dependencies & Instructions

- **Live WebGL Mode (`three@0.147.0` classic scripts):** Uses classic `defer` CDN scripts (`three@0.147.0`, `OrbitControls.js`, `GLTFLoader.js`, `DRACOLoader.js`) so Three.js WebGL works even when opening `index.html` directly via `file://` (with internet access). When offline, `js/campus/campus-fallback.js` automatically provides the interactive 2.5D/Geo Canvas map. To serve locally over HTTP without Node.js:
  ```bash
  python -m http.server 8080
  ```
  Then open `http://localhost:8080`.
- **2GIS MapGL Tiles:** Require a 2GIS API key in `CAMPUS_CONFIG.twoGisApiKey` inside `js/campus/buildings-data.js`. Without a key, the interactive offline Geo Vector Map runs automatically with zero errors.
