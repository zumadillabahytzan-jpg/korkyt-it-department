# Phase 4 — 3D Model Status & Optimization Report

**Engine:** Three.js (`GLTFLoader` + `DRACOLoader` + Procedural Typology Generator)  
**Total Objects:** 23 independent buildings (`id: 1`–`23`)

---

## 1. Model Inventory & Status

Because no public pre-built `.glb`/`.gltf` models exist for Korkyt Ata University buildings, all 23 objects use our optimized procedural Three.js architectural generator (`js/campus/campus-buildings.js`), while maintaining full `.glb` + Draco drop-in capability (`glbUrl` per building in `js/campus/buildings-data.js`).

| ID | Building (Excel) | Model Typology | Floors Used | Material / Mesh Optimization | Verification Status |
|---:|---|---|---:|---|---|
| 1 | Главный административный корпус | `main-rectorate` (winged edifice, portico, 4 instanced columns, crown) | 5 | Shared materials + `InstancedMesh` windows & columns | **VERIFIED** |
| 2 | Учебный корпус№1 | `academic-classic` | 4 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 3 | Учебный корпус№2 | `academic-wing` (L-shaped twin wing) | 4 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 4 | Учебный корпус№3 | `academic-classic` | 3 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 5 | Учебный корпус№4 | `academic-modern` (central glass atrium) | 4 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 6 | Учебный корпус№5 | `academic-wing` | 4 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 7 | Учебный корпус№6 | `academic-classic` | 3 (verified) | Shared materials + `InstancedMesh` windows | **VERIFIED** |
| 8 | Учебный корпус№7 | `academic-modern` | 4 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 9 | Учебный корпус№8 | `academic-classic` | 3 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 10 | Учебный корпус№9 | `academic-wing` | 4 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 11 | Общежитие№1 | `dormitory` (5-story slab + canopy) | 5 (verified) | Shared materials + `InstancedMesh` windows | **VERIFIED** |
| 12 | Общежитие№2 | `dormitory` | 5 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 13 | Общежитие№3 | `dormitory` | 5 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 14 | Общежитие№4 Дом ученых | `dormitory` | 5 (concept) | Shared materials + `InstancedMesh` windows | **PARTIALLY VERIFIED** |
| 15 | Общежитие№5 | `dormitory` | 5 (concept) | Shared materials + `InstancedMesh` windows | **VERIFIED** |
| 16 | Столовая "Жигер" | `dining-pavilion` | 2 (concept) | Shared materials + `InstancedMesh` windows | **CONCEPTUAL** |
| 17 | Материальный-технический Склад | `warehouse` | 1 (concept) | Shared materials + `InstancedMesh` windows | **CONCEPTUAL** |
| 18 | Библиотека | `library` (overhang + clerestory lantern) | 3 (concept) | Shared materials + `InstancedMesh` windows | **VERIFIED** |
| 19 | Спортивно-оздоровительный комплекс "Сейхун" | `sports-arena` (barrel vault + glazed lobby) | 2 (concept) | Shared materials, shared cylindrical vault | **VERIFIED** |
| 20 | Ботанический сад | `botanical-dome` (twin translucent conservatory domes) | 1 (concept) | Shared translucent glass & terrace materials | **VERIFIED** |
| 21 | Студенческий сарай | `student-palace` (circular concert drum + glass foyer) | 3 (concept) | Shared materials, low-poly radial cylinder | **PARTIALLY VERIFIED** |
| 22 | инженерный парк | `engineering-park` (twin R&D towers + skybridge) | 3 (concept) | Shared materials, gold louvered crown | **PARTIALLY VERIFIED** |
| 23 | студенческий городок | `campus-hub` | 3 (concept) | Shared materials + `InstancedMesh` windows | **CONCEPTUAL** |

---

## 2. Optimization Techniques Applied

- **Lazy Proximity Loading + LOD-0 Proxies:** At startup, only ultra-light 1-box `LOD0` proxies exist outside `lodDistance` (`130` in `HIGH`, `85` in `BALANCED`, `48` in `PERFORMANCE`). Detailed `LOD1` models are constructed/loaded incrementally (max `2` per frame when camera approaches or on click) and cached in memory.
- **Instanced Rendering:** Repeating facade windows and portico columns use `THREE.InstancedMesh` rather than creating hundreds of individual `Mesh` draw calls.
- **Material Reuse & Zero Heavy Textures:** All 23 buildings share 11 lightweight `MeshStandardMaterial` / `MeshBasicMaterial` instances with zero oversized bitmap textures.
- **Frustum Culling & Clean Disposal:** Every mesh has `frustumCulled = true`; `dispose()` releases all geometries, materials, caches, `OrbitControls`, `ResizeObserver`, `IntersectionObserver`, and `WebGLRenderer`.
