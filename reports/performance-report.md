# Phase 7 & 11 — Performance Report

**Environment:** Windows Desktop, Headless Chrome (`--headless=new`), offline sandbox mode (`file://`, Canvas 2.5D fallback active because external Three.js ESM CDN is unreachable offline).

---

## 1. Measured Resource & Bundle Sizes

| File | Size (bytes) | Role |
|---|---:|---|
| `index.html` | 50,286 | Semantic structure, importmap, all 7 sections |
| `css/style.css` | 57,266 | Design system, responsive layout, `#campus` UI |
| `js/config.js` | 4,253 | IT Department config & verified 6 team members |
| `js/translations.js` | 35,815 | Complete KZ / RU / EN dictionary (incl. 23 campus objects) |
| `js/three-scene.js` | 25,107 | Hero AI LiDAR + Neural Ornament + Binary 0/1 scene |
| `js/animations.js` | 3,305 | Top bar loader, `IntersectionObserver` reveals |
| `js/interactions.js` | 8,286 | Sticky glass nav, ScrollSpy, hierarchy, lightbox |
| `js/main.js` | 15,308 | Dynamic team/head rendering & i18n controller |
| `js/campus/buildings-data.js` | 30,618 | 23 buildings dataset + performance presets |
| `js/campus/campus-buildings.js` | 18,076 | LOD0/LOD1 procedural 3D generator, `InstancedMesh`, `GLTFLoader`/`DRACOLoader` |
| `js/campus/campus-network.js` | 5,723 | Digital Network arcs (`BufferGeometry`), `Points`, `InstancedMesh` pulses |
| `js/campus/campus-2gis.js` | 7,611 | 2GIS MapGL adapter + offline Geo Vector Map |
| `js/campus/campus-app.js` | 21,250 | Three.js `WebGLRenderer`, `OrbitControls`, `Raycaster`, Performance Modes |
| `js/campus/campus-fallback.js` | 13,418 | Non-module 2.5D Canvas fallback for `file://` & offline |
| **Total Core + Campus Code** | **296,322 (~289.4 KB)** | Unminified, heavily commented source |
| **Campus Module Subset** | **96,696 (~94.4 KB)** | 6 modular campus files |

---

## 2. Measured Load & Interaction Timings (Headless Chrome, `file://`)

- **DOMContentLoaded (`navigationStart` → `domContentLoadedEventEnd`):**
  - Desktop `1440×950`: **156 ms**
  - Tablet `768×1024`: **148 ms**
- **Synchronous filter/selection/i18n cycle (`campus-search`, category filter, building #19 selection, KZ→RU→EN switch, HIGH/BALANCED/PERFORMANCE toggle):** **< 1 ms** (`0 ms` measured via `performance.now()`).

---

## 3. Implemented Optimization Architecture

1. **Three Performance Modes (`HIGH`, `BALANCED`, `PERFORMANCE`):**
   - Auto-selected via `navigator.deviceMemory`, `navigator.hardwareConcurrency`, and viewport width (`< 768px` defaults to `PERFORMANCE`).
   - Controls `devicePixelRatio` caps (`2.0` / `1.5` / `1.0`), shadows (`true` / `false` / `false`), antialiasing, LOD detail threshold (`130` / `85` / `48`), network pulse count (`24` / `12` / `6`), and frame rate cap (`60` / `45` / `30` FPS).
2. **Rendering & Idle Efficiency:**
   - `IntersectionObserver` pauses Three.js rendering when `#campus` is scrolled out of view.
   - `document.hidden` pauses animation when the browser tab is inactive.
   - On-demand render trigger (`this.needsRender`) avoids unnecessary redraws when camera and pulses are idle.
   - `OrbitControls.enableZoom = false` prevents page-scroll trapping; zoom activates only via `+` / `−` buttons or `Ctrl + Scroll`.
3. **Geometry, Instancing & Memory:**
   - All 23 buildings start as lightweight `LOD0` proxies and build/cache `LOD1` models on camera proximity (`<= lodDistance`) or selection.
   - Facade windows and columns use `THREE.InstancedMesh` sharing 11 materials across all 23 objects.
   - Full `dispose()` cleans up geometries, materials, caches, `DRACOLoader`, `OrbitControls`, observers, and `WebGLRenderer`.

---

## 4. Measurement Limitations

- Live WebGL Three.js ES module **FPS** (`campus-app.js` fetching `three@0.160.0` from `cdn.jsdelivr.net`) could not be measured inside the offline Windows sandbox. Real-time FPS telemetry is built directly into `#campus-telemetry` (`HIGH/BALANCED/PERFORMANCE · XX FPS · LOD x/23`) and displays live rolling FPS when opened in an online browser via `python -m http.server 8080`.
