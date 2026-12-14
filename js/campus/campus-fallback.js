// =========================================================================
// KORKYT ATA DIGITAL CAMPUS — OFFLINE / NO-WEBGL 3D ISOMETRIC FALLBACK
// Activates ONLY if WebGL or Three.js CDN is unreachable.
// Renders a rich dark-navy isometric diorama with non-overlapping 3D
// buildings, lit windows, Digital Network arcs & golden data pulses.
// =========================================================================

(function () {
  "use strict";

  function bootFallbackCampus() {
    if (window.__CAMPUS_3D_READY__) return;
    const section = document.getElementById("campus");
    const webglBox = document.getElementById("campus-webgl-container");
    const mapBox = document.getElementById("campus-map-container");
    const listEl = document.getElementById("campus-building-list");
    const detailEl = document.getElementById("campus-detail-card");
    const searchEl = document.getElementById("campus-search");
    const telemetryEl = document.getElementById("campus-telemetry");
    const countBadge = document.getElementById("campus-count-badge");
    if (!section || !webglBox || !window.CAMPUS_BUILDINGS) return;

    window.__CAMPUS_FALLBACK_ACTIVE__ = true;
    const buildings = window.CAMPUS_BUILDINGS;
    let lang = (window.AppI18n && window.AppI18n.getCurrentLanguage()) || "kz";
    let activeCategory = "all";
    let searchQuery = "";
    let selectedId = 1;
    let zoom = 1;
    let panX = 0;
    let panY = 0;
    let perfMode = "BALANCED";
    let viewMode = "3d";
    let pulseT = 0;
    let pins = [];

    webglBox.innerHTML = "";
    const canvas = document.createElement("canvas");
    canvas.className = "campus-geo-canvas";
    webglBox.appendChild(canvas);

    const badge = document.createElement("div");
    badge.className = "campus-geo-notice campus-geo-notice-dark";
    webglBox.appendChild(badge);

    function updateBadgeText() {
      if (viewMode === "map") {
        badge.textContent = lang === "ru"
          ? "Гео-карта 23 объектов (для живого слоя 2GIS укажите API-ключ в buildings-data.js)"
          : lang === "en"
            ? "Geo Map of 23 objects (add 2GIS API key in buildings-data.js for live MapGL tiles)"
            : "23 нысанның гео-картасы (2GIS MapGL үшін API кілтін buildings-data.js файлына қосыңыз)";
        return;
      }
      badge.textContent = lang === "ru"
        ? "Офлайн 3D-изометрия кампуса (интернет отключён — полный Three.js WebGL включится онлайн)"
        : lang === "en"
          ? "Offline isometric 3D campus (Three.js WebGL activates automatically when online)"
          : "Офлайн 3D-изометрия режимі (интернет қосылғанда толық Three.js WebGL іске қосылады)";
    }

    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;

    function drawCampus() {
      const w = webglBox.clientWidth || 720;
      const h = webglBox.clientHeight || 520;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.75);
      const ctx = canvas.getContext("2d");
      if (w !== lastW || h !== lastH || dpr !== lastDpr) {
        lastW = w;
        lastH = h;
        lastDpr = dpr;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rich Midnight Navy Backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.72);
      bg.addColorStop(0, "#122b54");
      bg.addColorStop(1, "#091a33");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Isometric Coordinate Grid
      ctx.strokeStyle = "rgba(122, 164, 232, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 42) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 42) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Project cleanly using non-overlapping scenePos (-32..40, -34..45)
      const project = (b) => {
        const sx = b.scenePos ? b.scenePos[0] : 0;
        const sz = b.scenePos ? b.scenePos[1] : 0;
        const nx = (sx + 36) / 80;
        const ny = (sz + 38) / 90;
        const baseX = 72 + nx * (w - 144);
        const baseY = 64 + ny * (h - 128);
        return {
          x: (baseX - w / 2) * zoom + w / 2 + panX,
          y: (baseY - h / 2) * zoom + h / 2 + panY
        };
      };

      // LiDAR Sweep Circle
      if (viewMode === "3d") {
        const lidarR = ((pulseT * 1.4) % 1) * Math.min(w, h) * 0.55;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + panX, h * 0.5 + panY, lidarR * 1.25, lidarR * 0.75, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(219, 195, 143, ${(1 - lidarR / (Math.min(w, h) * 0.55)) * 0.32})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Digital Network Arcs + Golden Data Pulses
      const hub = buildings.find((b) => b.id === 1);
      if (hub) {
        const hp = project(hub);
        buildings.forEach((b, idx) => {
          if (b.id === 1) return;
          const bp = project(b);
          const selEdge = selectedId === 1 || selectedId === b.id;
          const mx = (hp.x + bp.x) / 2;
          const my = (hp.y + bp.y) / 2 - 28;
          ctx.beginPath();
          ctx.moveTo(hp.x, hp.y);
          ctx.quadraticCurveTo(mx, my, bp.x, bp.y);
          ctx.strokeStyle = selEdge ? "rgba(219, 195, 143, 0.72)" : "rgba(79, 142, 247, 0.25)";
          ctx.lineWidth = selEdge ? 1.8 : 1;
          ctx.stroke();

          if (perfMode !== "PERFORMANCE" || idx % 2 === 0) {
            const t = (pulseT + idx * 0.11) % 1;
            const px = (1 - t) * (1 - t) * hp.x + 2 * (1 - t) * t * mx + t * t * bp.x;
            const py = (1 - t) * (1 - t) * hp.y + 2 * (1 - t) * t * my + t * t * bp.y;
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = "#ffdf99";
            ctx.fill();
          }
        });
      }

      // Sort back-to-front by Y for clean isometric 3D occlusion
      const sorted = [...buildings].sort((a, b) => (a.scenePos?.[1] || 0) - (b.scenePos?.[1] || 0));
      pins = [];

      sorted.forEach((b) => {
        const { x, y } = project(b);
        const isSel = b.id === selectedId;
        const bw = Math.max(20, (b.footprint?.[0] || 18) * 1.15 * Math.min(1.4, zoom));
        const bd = Math.max(10, (b.footprint?.[1] || 10) * 0.65 * Math.min(1.4, zoom));
        const bh = viewMode === "map" ? 4 : Math.max(12, (b.floors || 3) * 5.2 * Math.min(1.4, zoom));

        pins.push({ id: b.id, x, y: y - bh * 0.4, r: Math.max(18, bw * 0.7) });

        // Selection Halo
        if (isSel) {
          ctx.beginPath();
          ctx.ellipse(x, y + 2, bw * 0.85, bd * 0.85, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "#dbc38f";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Isometric 3D Extruded Building (Left face, Right face, Top roof)
        const hw = bw / 2;
        const hd = bd / 2;

        // Left face
        ctx.fillStyle = isSel ? "#e7d2a1" : "#c5d4ea";
        ctx.beginPath();
        ctx.moveTo(x - hw, y);
        ctx.lineTo(x, y + hd);
        ctx.lineTo(x, y + hd - bh);
        ctx.lineTo(x - hw, y - bh);
        ctx.closePath();
        ctx.fill();

        // Right face (shaded)
        ctx.fillStyle = isSel ? "#b89b5a" : "#7e9ac4";
        ctx.beginPath();
        ctx.moveTo(x, y + hd);
        ctx.lineTo(x + hw, y);
        ctx.lineTo(x + hw, y - bh);
        ctx.lineTo(x, y + hd - bh);
        ctx.closePath();
        ctx.fill();

        // Roof diamond
        ctx.fillStyle = isSel ? "#fff0c4" : "#f7faff";
        ctx.beginPath();
        ctx.moveTo(x, y - hd - bh);
        ctx.lineTo(x + hw, y - bh);
        ctx.lineTo(x, y + hd - bh);
        ctx.lineTo(x - hw, y - bh);
        ctx.closePath();
        ctx.fill();

        // Lit window dots on 3D faces
        if (viewMode === "3d" && bh >= 14) {
          ctx.fillStyle = isSel ? "#091a33" : "#74b9ff";
          const floors = Math.min(5, b.floors || 3);
          for (let f = 1; f <= floors; f++) {
            const wy = y - (f / (floors + 1)) * bh;
            ctx.fillRect(x - hw * 0.65, wy + hd * 0.35, 3, 2.5);
            ctx.fillRect(x - hw * 0.32, wy + hd * 0.65, 3, 2.5);
          }
        }

        // Clean #ID Pill (expands to #ID · Full Building Name when selected!)
        const pillText = isSel
          ? `#${String(b.id).padStart(2, "0")} · ${b.name[lang] || b.name.ru}`
          : `#${b.id}`;
        ctx.font = isSel ? '700 10px "Roboto Slab", Georgia, serif' : '700 9px "JetBrains Mono", monospace';
        const pillW = isSel ? Math.max(80, Math.ceil(ctx.measureText(pillText).width) + 16) : 26;
        const pillH = isSel ? 17 : 13;
        const pillY = y - hd - bh - (isSel ? 21 : 16);

        ctx.fillStyle = isSel ? "#dbc38f" : "rgba(9, 26, 51, 0.85)";
        ctx.fillRect(x - pillW / 2, pillY, pillW, pillH);
        ctx.fillStyle = isSel ? "#091a33" : "#f7faff";
        ctx.textAlign = "center";
        ctx.fillText(pillText, x, pillY + (isSel ? 11.5 : 9.5));
        ctx.textAlign = "left";
      });
    }

    function renderList() {
      const q = searchQuery.trim().toLowerCase();
      const filtered = buildings.filter((b) => {
        if (activeCategory !== "all" && b.category !== activeCategory) return false;
        if (!q) return true;
        const instText = b.institutes
          ? `${(b.institutes.kz || []).join(" ")} ${(b.institutes.ru || []).join(" ")} ${(b.institutes.en || []).join(" ")}`
          : "";
        return `${b.id} ${b.name.kz} ${b.name.ru} ${b.name.en} ${b.address.kz} ${b.address.ru} ${b.address.en} ${instText}`.toLowerCase().includes(q);
      });
      const dict = (window.translations && window.translations[lang]?.campus) || {};
      if (countBadge) countBadge.textContent = `${filtered.length} / ${buildings.length}`;
      if (!filtered.length) {
        listEl.innerHTML = `<div class="campus-empty">${dict.noResults || "Нысан табылмады"}</div>`;
        return;
      }
      listEl.innerHTML = filtered
        .map((b) => `
          <button type="button" class="campus-list-item ${b.id === selectedId ? "is-selected" : ""}" data-building-id="${b.id}">
            <span class="campus-item-id">#${String(b.id).padStart(2, "0")}</span>
            <span class="campus-item-body">
              <span class="campus-item-name">${b.name[lang] || b.name.ru}</span>
              <span class="campus-item-addr">${b.address[lang] || b.address.ru}</span>
            </span>
            <span class="campus-item-cat">${dict.categories?.[b.category] || b.category}</span>
          </button>
        `)
        .join("");
    }

    function renderDetail(id) {
      const b = buildings.find((x) => x.id === id);
      if (!b || !detailEl) return;
      const dict = (window.translations && window.translations[lang]?.campus) || {};
      const statusLabel = dict.statuses?.[b.status] || b.status;
      const statusClass = b.status === "VERIFIED" ? "is-verified" : b.status === "PARTIALLY VERIFIED" ? "is-partial" : "is-conceptual";
      const instList = (b.institutes && (b.institutes[lang] || b.institutes.kz)) || [];
      const instHtml = instList.length
        ? `<div class="campus-institutes-block">
             <div class="campus-institutes-label">${dict.labels?.institutes || "Корпустағы институттар"}</div>
             <ul class="campus-institutes-list">
               ${instList.map((inst) => `
                 <li class="campus-institute-chip">
                   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                     <path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3L3 8h18L12 3z"/>
                   </svg>
                   <span>${inst}</span>
                 </li>
               `).join("")}
             </ul>
           </div>`
        : "";

      detailEl.innerHTML = `
        <div class="campus-detail-top">
          <span class="campus-detail-id">#${String(b.id).padStart(2, "0")} · ${dict.categories?.[b.category] || b.category}</span>
          <span class="campus-status-pill ${statusClass}">${statusLabel}</span>
        </div>
        <h3 class="campus-detail-title">${b.name[lang] || b.name.ru}</h3>
        <p class="campus-detail-desc">${b.description[lang] || b.description.ru}</p>
        ${instHtml}
        <dl class="campus-detail-meta">
          <div><dt>${dict.labels?.address || "Мекенжай"}</dt><dd>${b.address[lang] || b.address.ru}</dd></div>
          <div><dt>${dict.labels?.coords || "Координаттар"}</dt><dd class="mono">${b.lat.toFixed(6)}, ${b.lon.toFixed(6)}</dd></div>
          <div><dt>${dict.labels?.floors || "Қабат"}</dt><dd>${b.floors}</dd></div>
          <div><dt>${dict.labels?.sources || "Дереккөздер"}</dt><dd>${b.sources.join(" · ")}</dd></div>
        </dl>
        <div class="campus-detail-actions">
          <a href="${b.url2gis}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            <span>${dict.labels?.open2gis || "2GIS картасынан ашу"}</span>
          </a>
        </div>
      `;
    }

    function selectBuilding(id) {
      selectedId = id;
      renderDetail(id);
      listEl.querySelectorAll(".campus-list-item").forEach((el) => {
        el.classList.toggle("is-selected", Number(el.getAttribute("data-building-id")) === id);
      });
      drawCampus();
    }

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      for (const p of pins) {
        if (Math.hypot(p.x - mx, p.y - my) <= p.r) {
          selectBuilding(p.id);
          break;
        }
      }
    });

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".campus-list-item");
      if (btn) selectBuilding(Number(btn.getAttribute("data-building-id")));
    });

    if (searchEl) {
      searchEl.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderList();
      });
    }

    document.querySelectorAll(".campus-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-category") || "all";
        document.querySelectorAll(".campus-filter-btn").forEach((b) => {
          const a = b === btn;
          b.classList.toggle("is-active", a);
          b.setAttribute("aria-pressed", String(a));
        });
        renderList();
      });
    });

    document.querySelectorAll(".campus-view-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        viewMode = btn.getAttribute("data-view") || "3d";
        document.querySelectorAll(".campus-view-btn").forEach((b) => {
          const a = b === btn;
          b.classList.toggle("is-active", a);
          b.setAttribute("aria-pressed", String(a));
        });
        updateBadgeText();
        drawCampus();
      });
    });

    document.querySelectorAll(".campus-perf-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        perfMode = btn.getAttribute("data-perf") || "BALANCED";
        document.querySelectorAll(".campus-perf-btn").forEach((b) => {
          const a = b === btn;
          b.classList.toggle("is-active", a);
          b.setAttribute("aria-pressed", String(a));
        });
        if (telemetryEl) telemetryEl.textContent = `${perfMode} · 3D ISO · 23/23`;
        drawCampus();
      });
    });

    document.getElementById("campus-zoom-in")?.addEventListener("click", () => { zoom = Math.min(2.4, zoom * 1.2); drawCampus(); });
    document.getElementById("campus-zoom-out")?.addEventListener("click", () => { zoom = Math.max(0.75, zoom * 0.84); drawCampus(); });
    document.getElementById("campus-reset-cam")?.addEventListener("click", () => { zoom = 1; panX = 0; panY = 0; drawCampus(); });

    if (mapBox) mapBox.hidden = true;
    if (telemetryEl) telemetryEl.textContent = `${perfMode} · 3D ISO · 23/23`;
    updateBadgeText();
    renderList();
    selectBuilding(1);

    window.addEventListener("resize", drawCampus);
    window.addEventListener("korkyt:langchange", (e) => {
      lang = e.detail?.lang || "kz";
      updateBadgeText();
      renderList();
      renderDetail(selectedId);
      drawCampus();
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isCampusVisible = false;
    if ("IntersectionObserver" in window) {
      const visObs = new IntersectionObserver(
        (entries) => {
          isCampusVisible = Boolean(entries[0]?.isIntersecting);
          window.__CAMPUS_IS_VISIBLE__ = isCampusVisible;
        },
        { threshold: 0.05 }
      );
      visObs.observe(section);
    } else {
      isCampusVisible = true;
    }

    if (!reduced) {
      setInterval(() => {
        if (document.hidden || !isCampusVisible) return;
        pulseT = (pulseT + 0.022) % 1;
        drawCampus();
      }, 65);
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    setTimeout(bootFallbackCampus, 1800);
  });
})();
