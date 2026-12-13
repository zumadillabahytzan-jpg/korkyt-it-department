# Phase 0 — Project Audit & Integration Plan

**Project:** Korkyt Ata University — IT Department & Digital Campus  
**Workspace:** `c:\Users\User\Downloads\IT`  
**Audit Date:** 2026-12-13  

---

## 1. Existing Website Architecture (Preserved 100%)

Before modification, a complete backup of all existing files was created under `backups/`:

| File / Directory | Purpose in Existing Site | Preservation Plan |
|---|---|---|
| `index.html` | Main landing page (`#home`, `#about`, `#head`, `#team`, `#services`, `#contact`) | Keep all 6 sections, branding, navigation, and modals untouched; integrate `#campus` section cleanly between `#services` and `#contact`. |
| `css/style.css` | Mandatory color tokens (`#f7faff`, `#113060`, `#dbc38f`, `#e9eff8`, `#091a33`), typography (`Manrope`, `Inter`, `JetBrains Mono`), responsive layout | Keep all existing variables and styles untouched; append modular `#campus` styling using the exact same tokens. |
| `js/config.js` | Centralized URLs, 6 verified team members, `THREE_CONFIG` | Keep intact. |
| `js/translations.js` | Full KZ / RU / EN dictionary | Keep all existing keys intact; add `nav.campus` and `campus.*` keys in KZ / RU / EN. |
| `js/three-scene.js` | Hero/page backdrop AI LiDAR + Neural Ornament + Binary 0/1 background canvas | Keep intact; ensure no WebGL context clash by using lazy/on-demand rendering and clean viewport isolation for the Campus 3D stage. |
| `js/animations.js` | Preloader, `IntersectionObserver` scroll reveals, magnetic buttons | Keep intact; trigger `AppAnimations.refreshReveals()` cleanly. |
| `js/interactions.js` | Sticky glass header, ScrollSpy underline, mobile drawer, org tree, photo reveal, lightbox | Keep intact; `#campus` automatically joins ScrollSpy via `main section[id]`. |
| `js/main.js` | KZ/RU/EN switcher (`localStorage`), dynamic team/head/gallery rendering | Keep intact; dispatch a lightweight `korkyt:langchange` custom event so the Digital Campus module synchronizes KZ/RU/EN labels instantly. |
| `assets/`, `photos/`, `Ереже_каз.docx`, `README.md` | Official logo, employee portraits, regulation, documentation | Keep intact. |

---

## 2. Existing 23-Building Data Source

Found `здание сооружение 12.10.2026г.xlsx` containing **23 independent campus objects** (rows 4–26) for **НАО «Кызылординский университет имени Коркыт Ата»**:
- **10 Academic Buildings:** Главный административный корпус (№1), Учебные корпуса №1–№9 (№2–№10).
- **5 Dormitories:** Общежития №1–№5 (№11–№15, incl. №4 Дом ученых).
- **8 Support, Science & Campus Facilities:** Столовая «Жигер» (№16), Материально-технический склад (№17), Библиотека (№18), СОК «Сейхун» (№19), Ботанический сад (№20), Студенческий сарай (№21), Инженерный парк (№22), Студенческий городок (№23).
- **Coordinates & Hyperlinks:** 22 of 23 entries contain explicit `lon, lat` coordinates embedded in their 2GIS URLs; 1 entry (№1 *Главный административный корпус*, `Айтеке би зд.29А`) links to `https://2gis.kz/kyzylorda/firm/70000001062561358/tab/inside` and requires external verification in Phase 2.
- **Shared-address / shared-hyperlink records:** Several pairs share addresses or 2GIS firm URLs in Excel (e.g., Жахаева 3; Төле би 36; Назарбаева 15; Жахаева 11). All 23 records are preserved strictly as separate entities with unique IDs (`1`–`23`).

---

## 3. Existing Map / 3D System & Integration Strategy

- **Current state:** No prior Digital Campus map, 2GIS MapGL code, or 23-building UI existed in `c:\Users\User\Downloads\IT`.
- **Integration architecture (Minimally Invasive + Dual-Mode Resilience):**
  1. **Dedicated ES Module Three.js Campus Engine (`js/campus/`):**
     - `js/campus/buildings-data.js` — Normalized single source of truth for all 23 objects (KZ/RU/EN names, categories, addresses, coordinates, 2GIS URLs, verification statuses, source links, architectural specs).
     - `js/campus/campus-buildings.js` — Procedural architectural 3D geometry generator + `GLTFLoader` / `DRACOLoader` pipeline with `InstancedMesh` window/column matrices, multi-tier LOD, frustum culling, proximity lazy loading, LRU cache, and disposal lifecycle.
     - `js/campus/campus-network.js` — Campus Digital Network visualization (`BufferGeometry` arcs, glowing `Points` nodes, `InstancedMesh` data pulse packets, selection highlighting).
     - `js/campus/campus-2gis.js` — Optional 2GIS MapGL JS API (`https://mapgl.2gis.com/api/js/v1`) integration + custom HTML/Canvas fallback map when API key is absent or offline.
     - `js/campus/campus-app.js` (ES Module) — `WebGLRenderer`, `OrbitControls`, `Raycaster`, smooth camera fly-to transitions, adaptive DPR, on-demand rendering when idle, and **3 Performance Modes (`HIGH`, `BALANCED`, `PERFORMANCE`)** with auto-detection.
     - `js/campus/campus-fallback.js` (Classic Script) — Seamless fallback when opened directly via `file://` (where browser CORS blocks `<script type="module">`) or without WebGL: renders interactive 2D Canvas campus map + digital network, all 23 building cards, search, filters, detail drawer, and 2GIS links.
  2. **UI Compatibility:**
     - `#campus` section uses the exact site palette (`#f7faff`, `#113060`, `#dbc38f`, `#e9eff8`, `#091a33`), sits inside `<main>` with isolated pointer/scroll bounds (cannot block page scrolling or overlap fixed header/buttons), and connects cleanly to the site-wide KZ/RU/EN language switcher.
