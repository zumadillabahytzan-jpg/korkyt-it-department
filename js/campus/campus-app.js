// =========================================================================
// KORKYT ATA DIGITAL CAMPUS — FULL THREE.JS 3D APPLICATION
// Loads classic Three.js + OrbitControls + GLTFLoader + DRACOLoader so
// FULL 3D WEBGL + EFFECTS WORK IMMEDIATELY ON BOTH file:// AND http://!
// =========================================================================

(function () {
  "use strict";

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === "1") return resolve();
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => {
        s.dataset.loaded = "1";
        resolve();
      };
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  async function ensureThreeDependencies() {
    if (typeof window.THREE === "undefined") {
      await loadScript("https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js");
    }
    const addons = [];
    if (typeof THREE.OrbitControls !== "function") {
      addons.push(loadScript("https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js"));
    }
    if (typeof THREE.GLTFLoader !== "function") {
      addons.push(loadScript("https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js").catch(() => {}));
    }
    if (typeof THREE.DRACOLoader !== "function") {
      addons.push(loadScript("https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/DRACOLoader.js").catch(() => {}));
    }
    await Promise.all(addons);
  }

  class DigitalCampusApp {
    constructor() {
      this.config = window.CAMPUS_CONFIG;
      this.buildings = window.CAMPUS_BUILDINGS || [];
      this.lang = (window.AppI18n && window.AppI18n.getCurrentLanguage()) || "kz";
      this.activeCategory = "all";
      this.searchQuery = "";
      this.selectedId = 1;
      this.viewMode = "3d";
      this.perfMode = this.detectInitialPerfMode();
      this.prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      this.isCampusVisible = false;
      this.needsRender = true;
      this.cameraLerp = null;
      this.lastFrameTime = 0;
      this.fpsSamples = [];
      this.currentFps = 0;
      this.rafId = null;
      this.disposed = false;
      this.clock = new THREE.Clock();

      this.dom = {
        section: document.getElementById("campus"),
        webglBox: document.getElementById("campus-webgl-container"),
        mapBox: document.getElementById("campus-map-container"),
        list: document.getElementById("campus-building-list"),
        detail: document.getElementById("campus-detail-card"),
        search: document.getElementById("campus-search"),
        telemetry: document.getElementById("campus-telemetry"),
        countBadge: document.getElementById("campus-count-badge")
      };

      if (!this.dom.section || !this.dom.webglBox) return;

      try {
        this.initThree();
      } catch (err) {
        return; // Fall back cleanly to campus-fallback.js if WebGL fails
      }

      window.__CAMPUS_3D_READY__ = true;
      this.initMapAdapter();
      this.bindUI();
      this.renderList();
      this.selectBuilding(1, false);
      this.observeVisibility();
      this.startLoop();
    }

    detectInitialPerfMode() {
      const isMobile = window.innerWidth < 768;
      const mem = navigator.deviceMemory || 4;
      const cores = navigator.hardwareConcurrency || 4;
      if (isMobile || mem <= 2 || cores <= 2) return "PERFORMANCE";
      if (mem >= 8 && cores >= 6 && !isMobile) return "HIGH";
      return "BALANCED";
    }

    initThree() {
      const w = this.dom.webglBox.clientWidth || 720;
      const h = this.dom.webglBox.clientHeight || 520;
      const preset = this.config.performancePresets[this.perfMode];

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x091a33);
      this.scene.fog = new THREE.FogExp2(0x091a33, 0.0042);

      this.camera = new THREE.PerspectiveCamera(42, w / h, 0.5, 450);
      this.defaultCamPos = new THREE.Vector3(46, 56, 78);
      this.defaultTarget = new THREE.Vector3(4, 0, 6);
      this.camera.position.copy(this.defaultCamPos);

      this.renderer = new THREE.WebGLRenderer({
        antialias: preset.antialias,
        powerPreference: "high-performance"
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.maxDpr));
      this.renderer.setSize(w, h);
      this.renderer.shadowMap.enabled = preset.shadows;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.dom.webglBox.innerHTML = "";
      this.dom.webglBox.appendChild(this.renderer.domElement);

      // Dramatic Three-Point Architectural Lighting
      const hemi = new THREE.HemisphereLight(0xa4c8ff, 0x0b1c36, 0.9);
      this.scene.add(hemi);

      this.dirLight = new THREE.DirectionalLight(0xffe9c2, 1.35);
      this.dirLight.position.set(55, 88, 45);
      this.dirLight.castShadow = preset.shadows;
      this.dirLight.shadow.mapSize.set(1024, 1024);
      this.scene.add(this.dirLight);

      const rimLight = new THREE.DirectionalLight(0x4f8ef7, 0.65);
      rimLight.position.set(-60, 42, -55);
      this.scene.add(rimLight);

      // Ground Diorama Base + Subtle Glowing Tech Grid
      const groundGeo = new THREE.PlaneGeometry(360, 360);
      const groundMat = new THREE.MeshStandardMaterial({ color: 0x0d2142, roughness: 0.9, metalness: 0.1 });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      this.scene.add(ground);

      const grid = new THREE.GridHelper(220, 44, 0x2f5a9e, 0x15315e);
      grid.position.y = 0.03;
      this.scene.add(grid);

      // Illuminated Avenue Corridors + Syr Darya River Ribbon
      this.buildTerrainAvenues();

      // Golden Sweeping Campus LiDAR Scan Ring
      const lidarGeo = new THREE.RingGeometry(0.96, 1.0, 64);
      this.lidarMat = new THREE.MeshBasicMaterial({
        color: 0xdbc38f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45
      });
      this.lidarRing = new THREE.Mesh(lidarGeo, this.lidarMat);
      this.lidarRing.rotation.x = -Math.PI / 2;
      this.lidarRing.position.set(2, 0.08, 6);
      this.scene.add(this.lidarRing);

      // Atmospheric Floating Digital Star Particles
      this.buildParticles(preset.particles);

      // OrbitControls (zoom via buttons or Ctrl+Wheel so page scrolling is never trapped!)
      this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.maxPolarAngle = Math.PI * 0.45;
      this.controls.minDistance = 14;
      this.controls.maxDistance = 185;
      this.controls.enableZoom = false;
      this.controls.target.copy(this.defaultTarget);
      this.controls.addEventListener("change", () => {
        this.needsRender = true;
      });

      this.renderer.domElement.addEventListener(
        "wheel",
        (e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            this.zoomByFactor(e.deltaY > 0 ? 1.12 : 0.89);
          }
        },
        { passive: false }
      );

      // Raycaster for clicking any 3D building
      this.raycaster = new THREE.Raycaster();
      this.pointerDownPos = { x: 0, y: 0 };

      this.renderer.domElement.addEventListener("pointerdown", (e) => {
        this.pointerDownPos = { x: e.clientX, y: e.clientY };
      });

      this.renderer.domElement.addEventListener("pointerup", (e) => {
        const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
        if (moved > 6) return;
        const rect = this.renderer.domElement.getBoundingClientRect();
        const mouse = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        this.raycaster.setFromCamera(mouse, this.camera);
        const hits = this.raycaster.intersectObjects(this.buildingManager.getPickableObjects(), true);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          const id = hitObj.userData?.buildingId || hitObj.parent?.userData?.buildingId;
          if (id) this.selectBuilding(id, true);
        }
      });

      // Buildings & Digital Network Layers
      this.buildingManager = new window.CampusBuildingManager(this.scene, this.config);
      this.buildingManager.initProxies(this.buildings);
      this.buildingManager.updateLOD(this.camera, preset.lodDistance, 12);

      this.networkLayer = new window.CampusNetworkLayer(this.scene, this.buildingManager);
      this.networkLayer.build(this.buildings, preset.networkPulses);

      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.dom.webglBox);
    }

    buildTerrainAvenues() {
      // Glowing street arteries tying clusters together
      const roadMat = new THREE.LineBasicMaterial({ color: 0x3b6cb7, transparent: true, opacity: 0.45 });
      const paths = [
        [[-36, -32], [24, -32]], // Aiteke bi corridor
        [[-32, -18], [24, -18]], // Zhakhaeva 3 corridor
        [[-30, 8], [26, 8]],     // Tole bi 36 corridor
        [[-24, 22], [44, 22]],   // Nazarbayev Ave
        [[-8, -36], [-8, 38]],   // Central spine
        [[36, 12], [36, 48]]     // Azharova St
      ];
      paths.forEach(([a, b]) => {
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(a[0], 0.06, a[1]),
          new THREE.Vector3(b[0], 0.06, b[1])
        ]);
        this.scene.add(new THREE.Line(geo, roadMat));
      });

      // Syr Darya river stylized curved glow along South-West perimeter
      const riverCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-68, 0.05, -20),
        new THREE.Vector3(-56, 0.05, 16),
        new THREE.Vector3(-34, 0.05, 52),
        new THREE.Vector3(16, 0.05, 68),
        new THREE.Vector3(68, 0.05, 62)
      ]);
      const riverGeo = new THREE.TubeGeometry(riverCurve, 40, 1.8, 6, false);
      const riverMat = new THREE.MeshBasicMaterial({
        color: 0x1d4d8f,
        transparent: true,
        opacity: 0.52
      });
      const river = new THREE.Mesh(riverGeo, riverMat);
      river.scale.y = 0.08;
      this.scene.add(river);
    }

    buildParticles(count) {
      if (this.particlePoints) {
        this.particlePoints.geometry.dispose();
        this.particlePoints.material.dispose();
        this.scene.remove(this.particlePoints);
      }
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 140;
        pos[i * 3 + 1] = 2 + Math.random() * 34;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 140;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xdbc38f,
        size: 0.55,
        transparent: true,
        opacity: 0.6
      });
      this.particlePoints = new THREE.Points(geo, mat);
      this.scene.add(this.particlePoints);
    }

    initMapAdapter() {
      if (!this.dom.mapBox) return;
      this.mapAdapter = new window.Campus2GISAdapter(this.dom.mapBox, this.config, (id) => {
        this.selectBuilding(id, false);
      });
    }

    zoomByFactor(factor) {
      const offset = this.camera.position.clone().sub(this.controls.target);
      const nextLen = THREE.MathUtils.clamp(offset.length() * factor, this.controls.minDistance, this.controls.maxDistance);
      offset.setLength(nextLen);
      this.camera.position.copy(this.controls.target).add(offset);
      this.controls.update();
      this.needsRender = true;
    }

    resetCamera() {
      this.flyCameraTo(this.defaultCamPos, this.defaultTarget);
    }

    flyCameraTo(targetCamPos, targetLookAt) {
      if (this.prefersReducedMotion) {
        this.camera.position.copy(targetCamPos);
        this.controls.target.copy(targetLookAt);
        this.controls.update();
        this.needsRender = true;
        return;
      }
      this.cameraLerp = {
        startPos: this.camera.position.clone(),
        endPos: targetCamPos.clone(),
        startTarget: this.controls.target.clone(),
        endTarget: targetLookAt.clone(),
        progress: 0
      };
      this.needsRender = true;
    }

    selectBuilding(id, flyTo = true) {
      this.selectedId = id;
      const entry = this.buildingManager.selectBuilding(id, this.lang);
      this.networkLayer.highlightForBuilding(id);
      this.renderDetail(id);
      this.highlightListItem(id);

      if (entry && flyTo && this.viewMode === "3d") {
        const p = entry.worldPos;
        const dist = Math.max(18, Math.max(entry.size.w, entry.size.d) * 3.4);
        const camPos = new THREE.Vector3(p.x + dist * 0.78, entry.size.h + dist * 0.65, p.z + dist * 0.92);
        const lookAt = new THREE.Vector3(p.x, entry.size.h * 0.45, p.z);
        this.flyCameraTo(camPos, lookAt);
      }

      if (this.viewMode === "map" && entry && this.mapAdapter) {
        this.mapAdapter.focusBuilding(entry.data);
      }
      this.needsRender = true;
    }

    async setViewMode(mode) {
      if (mode === this.viewMode) return;
      this.viewMode = mode;

      document.querySelectorAll(".campus-view-btn").forEach((btn) => {
        const active = btn.getAttribute("data-view") === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      if (mode === "map") {
        this.dom.webglBox.hidden = true;
        this.dom.mapBox.hidden = false;
        await this.mapAdapter.mount(this.buildings, this.lang);
        const current = this.buildings.find((b) => b.id === this.selectedId);
        if (current) this.mapAdapter.focusBuilding(current);
      } else {
        this.dom.mapBox.hidden = true;
        this.dom.webglBox.hidden = false;
        this.mapAdapter.dispose();
        this.handleResize();
        this.needsRender = true;
      }
      this.updateTelemetry();
    }

    setPerformanceMode(mode) {
      if (!this.config.performancePresets[mode]) return;
      this.perfMode = mode;
      const preset = this.config.performancePresets[mode];

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, preset.maxDpr));
      this.renderer.shadowMap.enabled = preset.shadows;
      this.dirLight.castShadow = preset.shadows;
      this.networkLayer.setPulseCount(preset.networkPulses);
      this.buildParticles(preset.particles);
      this.buildingManager.updateLOD(this.camera, preset.lodDistance, 12);

      document.querySelectorAll(".campus-perf-btn").forEach((btn) => {
        const active = btn.getAttribute("data-perf") === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      this.needsRender = true;
      this.updateTelemetry();
    }

    getFilteredBuildings() {
      const q = this.searchQuery.trim().toLowerCase();
      return this.buildings.filter((b) => {
        if (this.activeCategory !== "all" && b.category !== this.activeCategory) return false;
        if (!q) return true;
        const instText = b.institutes
          ? `${(b.institutes.kz || []).join(" ")} ${(b.institutes.ru || []).join(" ")} ${(b.institutes.en || []).join(" ")}`
          : "";
        const text = `${b.id} ${b.name.kz} ${b.name.ru} ${b.name.en} ${b.address.kz} ${b.address.ru} ${b.address.en} ${instText}`.toLowerCase();
        return text.includes(q);
      });
    }

    renderList() {
      if (!this.dom.list) return;
      const filtered = this.getFilteredBuildings();
      const dict = (window.translations && window.translations[this.lang]?.campus) || {};

      if (this.dom.countBadge) {
        this.dom.countBadge.textContent = `${filtered.length} / ${this.buildings.length}`;
      }

      if (filtered.length === 0) {
        this.dom.list.innerHTML = `<div class="campus-empty">${dict.noResults || "Нысан табылмады"}</div>`;
        return;
      }

      this.dom.list.innerHTML = filtered
        .map((b) => {
          const active = b.id === this.selectedId ? "is-selected" : "";
          const catLabel = dict.categories?.[b.category] || b.category;
          return `
            <button type="button" class="campus-list-item ${active}" data-building-id="${b.id}">
              <span class="campus-item-id">#${String(b.id).padStart(2, "0")}</span>
              <span class="campus-item-body">
                <span class="campus-item-name">${b.name[this.lang] || b.name.ru}</span>
                <span class="campus-item-addr">${b.address[this.lang] || b.address.ru}</span>
              </span>
              <span class="campus-item-cat">${catLabel}</span>
            </button>
          `;
        })
        .join("");
    }

    highlightListItem(id) {
      if (!this.dom.list) return;
      this.dom.list.querySelectorAll(".campus-list-item").forEach((el) => {
        el.classList.toggle("is-selected", Number(el.getAttribute("data-building-id")) === id);
      });
    }

    renderDetail(id) {
      if (!this.dom.detail) return;
      const b = this.buildings.find((x) => x.id === id);
      if (!b) return;

      const dict = (window.translations && window.translations[this.lang]?.campus) || {};
      const statusLabel = dict.statuses?.[b.status] || b.status;
      const statusClass = b.status === "VERIFIED" ? "is-verified" : b.status === "PARTIALLY VERIFIED" ? "is-partial" : "is-conceptual";
      const catLabel = dict.categories?.[b.category] || b.category;
      const instList = (b.institutes && (b.institutes[this.lang] || b.institutes.kz)) || [];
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

      this.dom.detail.innerHTML = `
        <div class="campus-detail-top">
          <span class="campus-detail-id">#${String(b.id).padStart(2, "0")} · ${catLabel}</span>
          <span class="campus-status-pill ${statusClass}">${statusLabel}</span>
        </div>
        <h3 class="campus-detail-title">${b.name[this.lang] || b.name.ru}</h3>
        <p class="campus-detail-desc">${b.description[this.lang] || b.description.ru}</p>
        ${instHtml}
        <dl class="campus-detail-meta">
          <div>
            <dt>${dict.labels?.address || "Мекенжай"}</dt>
            <dd>${b.address[this.lang] || b.address.ru}</dd>
          </div>
          <div>
            <dt>${dict.labels?.coords || "Координаттар"}</dt>
            <dd class="mono">${b.lat.toFixed(6)}, ${b.lon.toFixed(6)}</dd>
          </div>
          <div>
            <dt>${dict.labels?.floors || "Қабат"}</dt>
            <dd>${b.floors}</dd>
          </div>
          <div>
            <dt>${dict.labels?.sources || "Дереккөздер"}</dt>
            <dd>${b.sources.join(" · ")}</dd>
          </div>
        </dl>
        <div class="campus-detail-actions">
          <a href="${b.url2gis}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
            <span>${dict.labels?.open2gis || "2GIS картасынан ашу"}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M7 17L17 7M17 7H8M17 7V16" />
            </svg>
          </a>
          <button type="button" class="btn btn-gold-outline btn-sm js-campus-focus-3d">
            <span>${dict.labels?.focus3d || "3D фокустау"}</span>
          </button>
        </div>
      `;
    }

    updateTelemetry() {
      if (!this.dom.telemetry) return;
      const loaded = this.buildingManager ? this.buildingManager.getLoadedDetailCount() : 0;
      const fpsText = this.viewMode === "3d" ? `${this.currentFps || "--"} FPS` : "2D MAP";
      this.dom.telemetry.textContent = `THREE.JS 3D · ${this.perfMode} · ${fpsText} · LOD ${loaded}/23`;
    }

    handleResize() {
      if (this.viewMode === "3d" && this.renderer && this.dom.webglBox) {
        const w = this.dom.webglBox.clientWidth;
        const h = this.dom.webglBox.clientHeight;
        if (w > 0 && h > 0) {
          this.camera.aspect = w / h;
          this.camera.updateProjectionMatrix();
          this.renderer.setSize(w, h);
          this.needsRender = true;
        }
      } else if (this.viewMode === "map" && this.mapAdapter) {
        this.mapAdapter.resize();
      }
    }

    observeVisibility() {
      if (!("IntersectionObserver" in window)) {
        this.isCampusVisible = true;
        return;
      }
      this.visObserver = new IntersectionObserver(
        (entries) => {
          this.isCampusVisible = entries[0]?.isIntersecting || false;
          window.__CAMPUS_IS_VISIBLE__ = this.isCampusVisible;
          if (this.isCampusVisible) this.needsRender = true;
        },
        { threshold: 0.05 }
      );
      this.visObserver.observe(this.dom.section);
    }

    bindUI() {
      document.querySelectorAll(".campus-perf-btn").forEach((btn) => {
        const active = btn.getAttribute("data-perf") === this.perfMode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
        btn.addEventListener("click", () => this.setPerformanceMode(btn.getAttribute("data-perf")));
      });

      document.querySelectorAll(".campus-view-btn").forEach((btn) => {
        btn.addEventListener("click", () => this.setViewMode(btn.getAttribute("data-view")));
      });

      document.querySelectorAll(".campus-filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.activeCategory = btn.getAttribute("data-category") || "all";
          document.querySelectorAll(".campus-filter-btn").forEach((b) => {
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
          this.renderList();
        });
      });

      if (this.dom.search) {
        this.dom.search.addEventListener("input", (e) => {
          this.searchQuery = e.target.value;
          this.renderList();
        });
      }

      if (this.dom.list) {
        this.dom.list.addEventListener("click", (e) => {
          const item = e.target.closest(".campus-list-item");
          if (!item) return;
          const id = Number(item.getAttribute("data-building-id"));
          if (id) this.selectBuilding(id, true);
        });
      }

      if (this.dom.detail) {
        this.dom.detail.addEventListener("click", (e) => {
          if (e.target.closest(".js-campus-focus-3d")) {
            if (this.viewMode !== "3d") {
              this.setViewMode("3d").then(() => this.selectBuilding(this.selectedId, true));
            } else {
              this.selectBuilding(this.selectedId, true);
            }
          }
        });
      }

      document.getElementById("campus-zoom-in")?.addEventListener("click", () => this.zoomByFactor(0.8));
      document.getElementById("campus-zoom-out")?.addEventListener("click", () => this.zoomByFactor(1.25));
      document.getElementById("campus-reset-cam")?.addEventListener("click", () => this.resetCamera());

      window.addEventListener("korkyt:langchange", (e) => {
        this.lang = e.detail?.lang || "kz";
        this.renderList();
        this.renderDetail(this.selectedId);
        this.buildingManager.refreshSelectedLabelLanguage(this.lang);
        if (this.mapAdapter) this.mapAdapter.setLanguage(this.lang);
        this.needsRender = true;
      });
    }

    startLoop() {
      let lastTelemetry = 0;

      const tick = (now) => {
        if (this.disposed) return;
        this.rafId = requestAnimationFrame(tick);

        if (!this.isCampusVisible || document.hidden || this.viewMode !== "3d") {
          return;
        }

        const preset = this.config.performancePresets[this.perfMode];
        const minInterval = 1000 / preset.maxFps;
        const elapsedMs = now - this.lastFrameTime;
        if (elapsedMs < minInterval) return;

        const dt = Math.min(0.1, elapsedMs / 1000);
        this.lastFrameTime = now;
        const totalElapsed = this.clock.getElapsedTime();

        if (this.cameraLerp) {
          this.cameraLerp.progress = Math.min(1, this.cameraLerp.progress + dt * 2.1);
          const t = 1 - Math.pow(1 - this.cameraLerp.progress, 3);
          this.camera.position.lerpVectors(this.cameraLerp.startPos, this.cameraLerp.endPos, t);
          this.controls.target.lerpVectors(this.cameraLerp.startTarget, this.cameraLerp.endTarget, t);
          if (this.cameraLerp.progress >= 1) this.cameraLerp = null;
          this.needsRender = true;
        }

        // LiDAR campus scan pulse & glowing selection effects
        if (!this.prefersReducedMotion) {
          const scanR = (totalElapsed * 12) % 72;
          this.lidarRing.scale.setScalar(Math.max(1, scanR));
          this.lidarMat.opacity = (1 - scanR / 72) * 0.42;
          this.buildingManager.updateEffects(totalElapsed);
          if (this.particlePoints) {
            this.particlePoints.rotation.y = totalElapsed * 0.015;
          }
          if (preset.networkPulses > 0) {
            this.networkLayer.update(dt, false);
          }
          this.needsRender = true;
        }

        if (this.controls.update()) {
          this.needsRender = true;
        }

        if (this.needsRender) {
          this.buildingManager.updateLOD(this.camera, preset.lodDistance, 4);
          this.renderer.render(this.scene, this.camera);
          this.needsRender = false;

          if (elapsedMs > 0) {
            this.fpsSamples.push(1000 / elapsedMs);
            if (this.fpsSamples.length > 20) this.fpsSamples.shift();
          }
        }

        if (now - lastTelemetry > 750) {
          lastTelemetry = now;
          if (this.fpsSamples.length) {
            const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
            this.currentFps = Math.round(avg);
          }
          this.updateTelemetry();
        }
      };

      this.rafId = requestAnimationFrame(tick);
    }

    dispose() {
      this.disposed = true;
      cancelAnimationFrame(this.rafId);
      this.resizeObserver?.disconnect();
      this.visObserver?.disconnect();
      this.controls?.dispose();
      this.buildingManager?.dispose();
      this.networkLayer?.dispose();
      this.mapAdapter?.dispose();
      this.renderer?.dispose();
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    ensureThreeDependencies()
      .then(() => {
        if (!window.__CAMPUS_FALLBACK_ACTIVE__ && typeof THREE !== "undefined" && typeof THREE.OrbitControls === "function") {
          window.__KORKYT_CAMPUS_APP__ = new DigitalCampusApp();
        }
      })
      .catch(() => {
        // Offline / CDN blocked: campus-fallback.js takes over automatically
      });
  });
})();
