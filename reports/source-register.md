# Phase 2 — Source Register

| Source ID | Source / Domain | Scope Covered | URL / Reference | License / Access Status | Verification Role |
|---|---|---|---|---|---|
| SRC-01 | Internal University Spreadsheet (`здание сооружение 12.10.2026г.xlsx`) | All 23 building names, Kyzylorda addresses, 2GIS firm/geo URLs | Workspace file | Official university record | Authoritative list & coordinates (#2–#23) |
| SRC-02 | Korkyt Ata University Official Website (`korkyt.edu.kz`) | Main building functions, Academic blocks №1/№4, Dormitories, Botanical Garden, Seykhun Sports Complex, Student Palace, Scientific Library | `https://korkyt.edu.kz` | Public official website | Function & facility verification |
| SRC-03 | 2GIS Kyzylorda Directory (`2gis.kz`) | Individual firm/geo pins (`70000001062561358`–`70030076408785504`), floor counts for Айтеке би 29А (5 fl.), Жахаева 11 (3 fl.), Төле би 36 (5 fl.) | Links embedded in SRC-01 | Public web directory | Coordinate & floor verification |
| SRC-04 | Yandex Maps (`yandex.kz`) | Geographic coordinates for Main Building (Айтеке би 29А: `44.843573, 65.504638`) and Library (Байсеитова 100) | `https://yandex.kz` | Public map search | Coordinate verification (#1, #18) |
| SRC-05 | Gov.kz Official Portal (`www.gov.kz`) | Korkyt Ata University Engineering Park R&D laboratory initiative | `https://www.gov.kz` | Public government portal | Project verification (#22) |
| SRC-06 | 2GIS MapGL JS API Documentation (`docs.2gis.com`) | Confirmation of `Deck2gisLayer` / `@2gis/mapgl-gltf` vs absence of raw Three.js `CustomLayerInterface` | `https://docs.2gis.com/en/mapgl/overview` | Public API docs | Architectural decision (dual engine isolation) |
