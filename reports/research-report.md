# Phase 2 — Autonomous Internet Research Report (23 Campus Objects)

**Institution:** НАО «Кызылординский университет имени Коркыт Ата»  
**Primary Dataset:** `здание сооружение 12.10.2026г.xlsx` (23 independent campus objects)  
**Secondary Sources:** `korkyt.edu.kz`, `2gis.kz`, `yandex.kz`, `gov.kz`

---

## 1. Geographic Clustering Overview

Mapping the 23 Excel 2GIS coordinates reveals **three primary geographic clusters** across Kyzylorda (plus 2 standalone satellite facilities):

1. **Historic / Central Cluster (Aiteke bi – Abulkhair Khan – Zhakhaeva – Tole bi):**
   - №1 Главный административный корпус (`44.843573, 65.504638`) — verified via web mapping
   - №2 Учебный корпус №1 (`44.836992, 65.502425`)
   - №3, №4, №5 Учебные корпуса №2–№4 (`44.836992–44.839500, 65.502425–65.504992`)
   - №7 Учебный корпус №6 & №21 Студенческий сарай (`44.836474, 65.505456`)
   - №8, №9 Учебные корпуса №7–№8, №11–№12 Общежития №1–№2, №23 Студенческий городок (`44.834432–44.835236, 65.505862–65.506813`)
2. **North Library Cluster (K. Baiseitova St., 100):**
   - №18 Библиотека (`44.843400, 65.500638`)
3. **East Academic Cluster (Amangeldy Imanov St., 60):**
   - №10 Учебный корпус №9 (`44.830749, 65.514659`)
4. **South-East Campus Cluster (N. Nazarbayev Ave., 15 & K. Azharov St., 23–34):**
   - №6 Учебный корпус №5 & №22 Инженерный парк (`44.814948, 65.515799`)
   - №13 Общежитие №3 (`44.812725, 65.517009`), №14 Общежитие №4 Дом ученых (`44.812270, 65.517617`)
   - №16 Столовая «Жигер» (`44.813058, 65.516598`), №17 Материально-технический склад (`44.813047, 65.515726`)
   - №15 Общежитие №5 (`44.815287, 65.521342`), №19 СОК «Сейхун» (`44.814537, 65.521217`), №20 Ботанический сад (`44.813445, 65.521441`)

---

## 2. Object-by-Object Research & Verification Status

Status definitions:
- **VERIFIED:** Coordinates and core architectural/functional facts confirmed by Excel 2GIS + official/mapping sources.
- **PARTIALLY VERIFIED:** 2GIS pin & address confirmed in Excel, architectural details/floors partially confirmed or mixed across public sources.
- **CONCEPTUAL:** Exact Excel 2GIS pin/address present, but public architectural elevation/floor details are unavailable; 3D geometry is a realistic architectural concept.

| ID | Excel Name | Address | Coordinates (lat, lon) | Verified Facts & Architectural Notes | Status |
|---:|---|---|---|---|---|
| 1 | Главный административный корпус | Айтеке би зд.29А | `44.843573, 65.504638` | 5 floors (2GIS); Rectorate, executive offices, central library reading halls (`korkyt.edu.kz`). | **VERIFIED** |
| 2 | Учебный корпус№1 | ул.Абулхаир Хан,зд.50А | `44.836992, 65.502425` | Academic building №1 (`korkyt.edu.kz`); pin in Excel 2GIS firm record. 3D facade conceptualized. | **PARTIALLY VERIFIED** |
| 3 | Учебный корпус№2 | ул.Ыбырай Жахаева ,зд.3 | `44.836992, 65.502425` (map center `44.839443, 65.505345`) | Excel links firm pin `65.502425, 44.836992` with map viewport `65.505345, 44.839443` (Zhakhaeva 3 cluster). Kept original Excel coordinates + 3D layout offset. | **PARTIALLY VERIFIED** |
| 4 | Учебный корпус№3 | ул.Ыбырай Жахаева ,зд.3 | `44.839500, 65.504730` | Exact 2GIS geo pin at Zhakhaeva 3 complex. | **PARTIALLY VERIFIED** |
| 5 | Учебный корпус№4 | ул.Ыбырай Жахаева ,зд.3 | `44.838914, 65.504992` | Exact 2GIS firm pin; houses Engineering-Tech physics labs per `korkyt.edu.kz`. | **PARTIALLY VERIFIED** |
| 6 | Учебный корпус№5 | проспект Н.Назарбаева,15 | `44.814948, 65.515799` | Exact 2GIS geo pin on Nazarbayev Ave 15 campus. | **PARTIALLY VERIFIED** |
| 7 | Учебный корпус№6 | ул.Ыбырай Жахаева ,зд.11 | `44.836474, 65.505456` | Verified 3-story building (2GIS / jsprav). | **VERIFIED** |
| 8 | Учебный корпус№7 | ул.Төле би,36 | `44.835236, 65.506579` | Exact 2GIS firm pin in Tole bi 36 complex. | **PARTIALLY VERIFIED** |
| 9 | Учебный корпус№8 | ул.Төле би,36 | `44.835178, 65.505862` | Exact 2GIS firm pin in Tole bi 36 complex. | **PARTIALLY VERIFIED** |
| 10 | Учебный корпус№9 | ул.Амангельды Иманов ,60 | `44.830749, 65.514659` | Exact 2GIS firm pin at Imanov St 60. | **PARTIALLY VERIFIED** |
| 11 | Общежитие№1 | ул.Төле би,36 | `44.834979, 65.506813` | Student residence in Tole bi 36 campus (5-story dormitory architecture verified on 2GIS for Tole bi 36). | **VERIFIED** |
| 12 | Общежитие№2 | ул.Төле би,36 | `44.834432, 65.505924` | Exact 2GIS geo pin in Tole bi 36 complex. | **PARTIALLY VERIFIED** |
| 13 | Общежитие№3 | проспект Н.Назарбаева,15 | `44.812725, 65.517009` | Exact 2GIS geo pin in Nazarbayev Ave 15 complex. | **PARTIALLY VERIFIED** |
| 14 | Общежитие№4 Дом ученых | проспект Н.Назарбаева,15 | `44.812270, 65.517617` | Exact 2GIS geo pin; House of Scientists residence. | **PARTIALLY VERIFIED** |
| 15 | Общежитие№5 | ул.К.Ажарова,34 | `44.815287, 65.521342` | Student Dormitory №5 verified on `korkyt.edu.kz` & 2GIS firm pin at Azharova 34. | **VERIFIED** |
| 16 | Столовая "Жигер" | проспект Н.Назарбаева,15 | `44.813058, 65.516598` | Exact 2GIS geo pin; university dining pavilion (conceptual 1–2 story pavilion). | **CONCEPTUAL** |
| 17 | Материальный-технический Склад | проспект Н.Назарбаева,15 | `44.813047, 65.515726` | Exact 2GIS geo pin; logistics/warehouse facility (conceptual utility hall). | **CONCEPTUAL** |
| 18 | Библиотека | ул.Байсеитова ,100 | `44.843400, 65.500638` | Scientific Library & training centers verified at K. Baiseitova 100 (`2gis.kz`, `yandex.kz`). | **VERIFIED** |
| 19 | Спортивно-оздоровительный комплекс "Сейхун" | ул.К.Ажарова,34 | `44.814537, 65.521217` | Verified sports complex with swimming pool & athletic halls (`korkyt.edu.kz`, `2gis.kz`). | **VERIFIED** |
| 20 | Ботанический сад | ул.К.Ажарова,23 | `44.813445, 65.521441` | University botanical garden & greenhouse research area verified (`korkyt.edu.kz`, `2gis.kz` firm pin). | **VERIFIED** |
| 21 | Студенческий сарай | ул.Ыбырай Жахаева ,зд.11 | `44.836474, 65.505456` | Shares Excel pin with №7 (Zhakhaeva 11); `korkyt.edu.kz` describes a 460-seat concert hall & youth palace (listed on website at Zhakhaeva 75). Preserved Excel address/pin with distinct 3D offset. | **PARTIALLY VERIFIED** |
| 22 | инженерный парк | проспект Н.Назарбаева,15 | `44.814948, 65.515799` | High-tech engineering park & R&D laboratories project verified (`gov.kz`, `korkyt.edu.kz`); shares Excel pin with №6. | **PARTIALLY VERIFIED** |
| 23 | студенческий городок | ул.Төле би,36 | `44.834979, 65.506813` | Student campus complex at Tole bi 36; shares Excel pin with №11. Conceptual multi-wing campus hub. | **CONCEPTUAL** |

---

## 3. Public 3D Models & Photo Availability

- **Ready-to-download GLB/GLTF campus models:** None exist publicly for Korkyt Ata University buildings.
- **Resolution:** Built an optimized procedural GLTF-compatible Three.js architectural generator (`campus-buildings.js`) with distinct typologies (5-story classical portico main building, 3–4 story multi-wing academic blocks, 5-story dormitory slabs, vaulted glass botanical greenhouse, arched sports arena «Сейхун», R&D glass-and-navy Engineering Park, and 460-seat auditorium hall), while also supporting `GLTFLoader` + `DRACOLoader` whenever `.glb` assets are dropped into `assets/models/`.
- **2GIS MapGL Research:** Native 2GIS MapGL JS API (`https://mapgl.2gis.com/api/js/v1`) does not expose a documented raw Three.js `CustomLayerInterface`. Implemented a conflict-free synchronized mode switcher (`3D Digital Campus` ⇄ `2GIS / Geo Map`) so the two engines never share or corrupt a single WebGL context.
