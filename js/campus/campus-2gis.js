// =========================================================================
// KORKYT ATA DIGITAL CAMPUS — 2GIS MAPGL ADAPTER & GEO VECTOR FALLBACK
// Classic module (works on file:// and http://). Uses 2GIS MapGL when
// CAMPUS_CONFIG.twoGisApiKey is set; otherwise draws a crisp dark-navy
// Kyzylorda geographic vector map with non-overlapping building pins.
// =========================================================================

(function (global) {
  "use strict";

  class Campus2GISAdapter {
    constructor(container, config, onSelectBuilding) {
      this.container = container;
      this.config = config;
      this.onSelectBuilding = onSelectBuilding;
      this.mapInstance = null;
      this.markers = new Map();
      this.fallbackCanvas = null;
      this.buildings = [];
      this.selectedId = null;
      this.lang = "kz";
      this.isUsing2Gis = false;
    }

    async mount(buildings, lang = "kz") {
      this.buildings = buildings;
      this.lang = lang;
      this.container.innerHTML = "";

      const apiKey = (this.config.twoGisApiKey || "").trim();
      if (apiKey !== "") {
        try {
          await this.loadMapGLScript();
          if (typeof window.mapgl !== "undefined") {
            this.initMapGL(apiKey);
            this.isUsing2Gis = true;
            return { mode: "2gis" };
          }
        } catch (_) {
          // Fall back gracefully
        }
      }

      this.initGeoFallback();
      this.isUsing2Gis = false;
      return { mode: "geo-fallback" };
    }

    loadMapGLScript() {
      if (typeof window.mapgl !== "undefined") return Promise.resolve();
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://mapgl.2gis.com/api/js/v1";
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("2GIS MapGL script failed"));
        document.head.appendChild(s);
      });
    }

    initMapGL(apiKey) {
      const mapDiv = document.createElement("div");
      mapDiv.style.width = "100%";
      mapDiv.style.height = "100%";
      this.container.appendChild(mapDiv);

      this.mapInstance = new window.mapgl.Map(mapDiv, {
        center: [this.config.geoOrigin.lon, this.config.geoOrigin.lat],
        zoom: 13.5,
        key: apiKey
      });

      this.buildings.forEach((b) => {
        const marker = new window.mapgl.Marker(this.mapInstance, {
          coordinates: [b.lon, b.lat]
        });
        marker.on("click", () => this.onSelectBuilding(b.id));
        this.markers.set(b.id, marker);
      });
    }

    initGeoFallback() {
      const wrap = document.createElement("div");
      wrap.className = "campus-geo-fallback";

      const canvas = document.createElement("canvas");
      canvas.className = "campus-geo-canvas";
      wrap.appendChild(canvas);

      const notice = document.createElement("div");
      notice.className = "campus-geo-notice";
      wrap.appendChild(notice);

      this.container.appendChild(wrap);
      this.fallbackCanvas = canvas;
      this.geoNoticeEl = notice;
      this.updateNoticeText();

      this.projectedPins = [];
      canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        let hit = null;
        let minDist = 20;
        for (const p of this.projectedPins) {
          const d = Math.hypot(p.x - mx, p.y - my);
          if (d < minDist) {
            minDist = d;
            hit = p.id;
          }
        }
        if (hit !== null) this.onSelectBuilding(hit);
      });

      this.drawGeoFallback();
    }

    updateNoticeText() {
      if (!this.geoNoticeEl) return;
      const msgs = {
        kz: "2GIS API кілті көрсетілмеген (js/campus/buildings-data.js) — автономды гео-карта режимі.",
        ru: "Ключ 2GIS API не задан (js/campus/buildings-data.js) — автономная гео-карта 23 объектов.",
        en: "2GIS API key not set (js/campus/buildings-data.js) — offline geo vector map active."
      };
      this.geoNoticeEl.textContent = msgs[this.lang] || msgs.kz;
    }

    drawGeoFallback() {
      if (!this.fallbackCanvas) return;
      const canvas = this.fallbackCanvas;
      const w = this.container.clientWidth || 720;
      const h = this.container.clientHeight || 520;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sleek dark-navy geographic backdrop
      ctx.fillStyle = "#0b1a33";
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(122, 164, 232, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 44) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 44) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Project cleanly from non-overlapping scenePos coordinates (-36..44 x -36..48)
      const toXY = (b) => {
        const sx = b.scenePos ? b.scenePos[0] : 0;
        const sz = b.scenePos ? b.scenePos[1] : 0;
        const nx = (sx + 38) / 84;
        const ny = (sz + 38) / 90;
        return {
          x: 56 + nx * (w - 112),
          y: 52 + ny * (h - 104)
        };
      };

      const hub = this.buildings.find((b) => b.id === 1);
      if (hub) {
        const hp = toXY(hub);
        ctx.strokeStyle = "rgba(79, 142, 247, 0.25)";
        ctx.lineWidth = 1.2;
        this.buildings.forEach((b) => {
          if (b.id === 1) return;
          const bp = toXY(b);
          ctx.beginPath();
          ctx.moveTo(hp.x, hp.y);
          ctx.lineTo(bp.x, bp.y);
          ctx.stroke();
        });
      }

      this.projectedPins = [];
      this.buildings.forEach((b) => {
        const { x, y } = toXY(b);
        const isSelected = b.id === this.selectedId;
        this.projectedPins.push({ id: b.id, x, y });

        ctx.beginPath();
        ctx.arc(x, y, isSelected ? 10 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? "#dbc38f" : "#4f8ef7";
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isSelected ? "#ffffff" : "#091a33";
        ctx.stroke();

        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = isSelected ? "#dbc38f" : "#f7faff";
        ctx.fillText(`#${b.id}`, x + 9, y + 3);
      });
    }

    focusBuilding(b) {
      this.selectedId = b.id;
      if (this.isUsing2Gis && this.mapInstance) {
        this.mapInstance.setCenter([b.lon, b.lat]);
        this.mapInstance.setZoom(17);
      } else {
        this.drawGeoFallback();
      }
    }

    setLanguage(lang) {
      this.lang = lang;
      this.updateNoticeText();
    }

    resize() {
      if (this.isUsing2Gis && this.mapInstance) {
        this.mapInstance.invalidateSize();
      } else {
        this.drawGeoFallback();
      }
    }

    dispose() {
      if (this.mapInstance && typeof this.mapInstance.destroy === "function") {
        this.mapInstance.destroy();
      }
      this.mapInstance = null;
      this.markers.clear();
      this.fallbackCanvas = null;
    }
  }

  global.Campus2GISAdapter = Campus2GISAdapter;
})(window);
