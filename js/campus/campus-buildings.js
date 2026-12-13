// =========================================================================
// KORKYT ATA DIGITAL CAMPUS — 3D ARCHITECTURAL MODELS, LOD & GLTF LOADER
// Classic Three.js module (works on BOTH file:// and http://!).
// Builds rich illuminated 3D models for all 23 objects with InstancedMesh
// windows, floating #01-#23 sprites, selection light beam, and GLTF/Draco.
// =========================================================================

(function (global) {
  "use strict";

  class CampusBuildingManager {
    constructor(scene, config) {
      this.scene = scene;
      this.config = config;
      this.root = new THREE.Group();
      this.root.name = "CampusBuildingsRoot";
      this.scene.add(this.root);

      this.entries = new Map();
      this.gltfCache = new Map();
      this.loadingIds = new Set();
      this.selectedId = null;

      // Rich architectural night-twin palette materials (shared across all 23 objects)
      this.materials = {
        facadeLight: new THREE.MeshStandardMaterial({ color: 0xdce6f5, roughness: 0.55, metalness: 0.15 }),
        facadeWarm: new THREE.MeshStandardMaterial({ color: 0xc5d3ea, roughness: 0.6, metalness: 0.12 }),
        plinth: new THREE.MeshStandardMaterial({ color: 0x1a3663, roughness: 0.72, metalness: 0.2 }),
        navyTrim: new THREE.MeshStandardMaterial({ color: 0x113060, roughness: 0.42, metalness: 0.35 }),
        goldAccent: new THREE.MeshStandardMaterial({
          color: 0xdbc38f,
          emissive: 0x5c471b,
          emissiveIntensity: 0.45,
          roughness: 0.28,
          metalness: 0.72
        }),
        glassLit: new THREE.MeshStandardMaterial({
          color: 0x89c2ff,
          emissive: 0x2e6ec4,
          emissiveIntensity: 0.85,
          roughness: 0.16,
          metalness: 0.5
        }),
        glassWarmLit: new THREE.MeshStandardMaterial({
          color: 0xffebb8,
          emissive: 0xb68d3a,
          emissiveIntensity: 0.75,
          roughness: 0.2,
          metalness: 0.4
        }),
        botanicalGlass: new THREE.MeshStandardMaterial({
          color: 0x62d9b8,
          emissive: 0x1e6b58,
          emissiveIntensity: 0.55,
          roughness: 0.15,
          metalness: 0.25,
          transparent: true,
          opacity: 0.78
        }),
        roofSlate: new THREE.MeshStandardMaterial({ color: 0x1c345c, roughness: 0.58, metalness: 0.25 }),
        roofCopper: new THREE.MeshStandardMaterial({ color: 0x355b94, roughness: 0.45, metalness: 0.35 }),
        gardenTurf: new THREE.MeshStandardMaterial({ color: 0x255948, roughness: 0.85 }),
        proxy: new THREE.MeshStandardMaterial({ color: 0x305085, roughness: 0.7, metalness: 0.2 })
      };

      // Optional GLTF + Draco loader
      if (typeof THREE.GLTFLoader === "function") {
        this.gltfLoader = new THREE.GLTFLoader();
        if (typeof THREE.DRACOLoader === "function") {
          this.dracoLoader = new THREE.DRACOLoader();
          this.dracoLoader.setDecoderPath(config.dracoDecoderPath);
          this.gltfLoader.setDRACOLoader(this.dracoLoader);
        }
      }

      // Dramatic Selection Halo Ring + Vertical Light Beam
      const ringGeo = new THREE.RingGeometry(1.12, 1.42, 42);
      this.selectionRingMat = new THREE.MeshBasicMaterial({
        color: 0xdbc38f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95
      });
      this.selectionRing = new THREE.Mesh(ringGeo, this.selectionRingMat);
      this.selectionRing.rotation.x = -Math.PI / 2;
      this.selectionRing.position.y = 0.14;
      this.selectionRing.visible = false;
      this.scene.add(this.selectionRing);

      const beamGeo = new THREE.CylinderGeometry(0.18, 1.15, 16, 24, 1, true);
      this.beamMat = new THREE.MeshBasicMaterial({
        color: 0xdbc38f,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      this.selectionBeam = new THREE.Mesh(beamGeo, this.beamMat);
      this.selectionBeam.position.y = 8;
      this.selectionBeam.visible = false;
      this.scene.add(this.selectionBeam);

      this.labelTextures = [];
    }

    drawLabelCanvas(id, fullName, isSelected) {
      const c = document.createElement("canvas");
      const code = `#${String(id).padStart(2, "0")}`;

      if (!isSelected || !fullName) {
        c.width = 96;
        c.height = 48;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "rgba(9, 26, 51, 0.86)";
        ctx.strokeStyle = "#dbc38f";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(6, 6, 84, 36, 10);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 20px "JetBrains Mono", monospace';
        ctx.fillStyle = "#f7faff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(code, 48, 25);
        return { canvas: c, scaleX: 3.2, scaleY: 1.6 };
      }

      const text = `${code} · ${fullName}`;
      const measureCtx = c.getContext("2d");
      measureCtx.font = '700 24px "Roboto Slab", Georgia, serif';
      const textWidth = Math.ceil(measureCtx.measureText(text).width);
      const cw = Math.min(720, Math.max(220, textWidth + 52));
      const ch = 64;
      c.width = cw;
      c.height = ch;

      const ctx = c.getContext("2d");
      ctx.fillStyle = "rgba(9, 26, 51, 0.96)";
      ctx.strokeStyle = "#dbc38f";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(6, 6, cw - 12, ch - 12, 14);
      ctx.fill();
      ctx.stroke();

      ctx.font = '700 24px "Roboto Slab", Georgia, serif';
      ctx.fillStyle = "#ffebb8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cw / 2, ch / 2 + 1, cw - 32);

      const scaleY = 2.05;
      const scaleX = scaleY * (cw / ch);
      return { canvas: c, scaleX, scaleY };
    }

    createLabelSprite(id) {
      const { canvas, scaleX, scaleY } = this.drawLabelCanvas(id, "", false);
      const tex = new THREE.CanvasTexture(canvas);
      this.labelTextures.push(tex);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(scaleX, scaleY, 1);
      return sp;
    }

    updateLabelSprite(entry, isSelected, lang = "kz") {
      if (!entry || !entry.label) return;
      const fullName = entry.data.name[lang] || entry.data.name.ru || "";
      const { canvas, scaleX, scaleY } = this.drawLabelCanvas(entry.data.id, fullName, isSelected);
      const oldTex = entry.label.material.map;
      const nextTex = new THREE.CanvasTexture(canvas);
      entry.label.material.map = nextTex;
      entry.label.material.needsUpdate = true;
      entry.label.scale.set(scaleX, scaleY, 1);
      entry.label.position.y = entry.size.h + (isSelected ? 2.45 : 1.75);
      entry.label.renderOrder = isSelected ? 25 : 0;
      if (oldTex) oldTex.dispose();
    }

    getScenePosition(b) {
      if (Array.isArray(b.scenePos)) {
        return new THREE.Vector3(b.scenePos[0], 0, b.scenePos[1]);
      }
      return new THREE.Vector3(0, 0, 0);
    }

    initProxies(buildings) {
      buildings.forEach((b) => {
        const pos = this.getScenePosition(b);
        const group = new THREE.Group();
        group.position.copy(pos);
        group.userData = { buildingId: b.id };

        const w = (b.footprint?.[0] || 18) * 0.28;
        const d = (b.footprint?.[1] || 10) * 0.28;
        const h = Math.max(1.4, (b.floors || 3) * 0.88);

        // Glowing architectural campus base pad
        const padGeo = new THREE.BoxGeometry(w + 1.4, 0.16, d + 1.4);
        const pad = new THREE.Mesh(padGeo, this.materials.plinth);
        pad.position.y = 0.08;
        pad.receiveShadow = true;
        pad.userData = { buildingId: b.id };
        group.add(pad);

        // Gold pad edge frame
        const edgeGeo = new THREE.EdgesGeometry(padGeo);
        const edgeMat = new THREE.LineBasicMaterial({ color: 0x3b6cb7, transparent: true, opacity: 0.45 });
        const edge = new THREE.LineSegments(edgeGeo, edgeMat);
        edge.position.y = 0.08;
        group.add(edge);

        // LOD0 Proxy
        const proxyGroup = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.materials.proxy);
        box.position.y = h / 2 + 0.16;
        box.userData = { buildingId: b.id };
        proxyGroup.add(box);
        group.add(proxyGroup);

        // Floating #ID Label Sprite
        const label = this.createLabelSprite(b.id);
        label.position.set(0, h + 1.75, 0);
        label.userData = { buildingId: b.id };
        group.add(label);

        this.root.add(group);
        this.entries.set(b.id, {
          data: b,
          group,
          proxyGroup,
          detailGroup: null,
          label,
          lodLevel: 0,
          worldPos: pos,
          size: { w, d, h }
        });
      });
    }

    updateLOD(camera, lodDistance, maxLoadsPerFrame = 3) {
      let loads = 0;
      const camPos = camera.position;

      this.entries.forEach((entry) => {
        const dist = camPos.distanceTo(entry.worldPos);
        const wantDetail = dist <= lodDistance || entry.data.id === this.selectedId;

        if (wantDetail && entry.lodLevel === 0 && !this.loadingIds.has(entry.data.id)) {
          if (loads < maxLoadsPerFrame) {
            loads++;
            this.ensureDetailedModel(entry.data.id);
          }
        } else if (entry.detailGroup) {
          entry.detailGroup.visible = wantDetail;
          entry.proxyGroup.visible = !wantDetail;
        }
      });
    }

    async ensureDetailedModel(id) {
      const entry = this.entries.get(id);
      if (!entry || entry.detailGroup || this.loadingIds.has(id)) return;

      this.loadingIds.add(id);
      try {
        let detail = null;
        if (entry.data.glbUrl && this.gltfLoader) {
          detail = await this.loadGltfCached(entry.data.glbUrl);
        }
        if (!detail) {
          detail = this.buildArchitecturalModel(entry.data, entry.size);
        }

        detail.traverse((obj) => {
          if (obj.isMesh) {
            obj.userData = { buildingId: id };
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.frustumCulled = true;
          }
        });

        entry.detailGroup = detail;
        entry.group.add(detail);
        entry.proxyGroup.visible = false;
        entry.lodLevel = 1;
      } catch (_) {
        // Keep LOD0 proxy on load error
      } finally {
        this.loadingIds.delete(id);
      }
    }

    loadGltfCached(url) {
      if (this.gltfCache.has(url)) return Promise.resolve(this.gltfCache.get(url).clone());
      return new Promise((resolve, reject) => {
        this.gltfLoader.load(
          url,
          (gltf) => {
            this.gltfCache.set(url, gltf.scene);
            resolve(gltf.scene.clone());
          },
          undefined,
          reject
        );
      });
    }

    addInstancedWindows(parent, w, h, d, floors, colsPerFace, warm = false) {
      const rows = Math.max(1, floors);
      const total = rows * colsPerFace * 2;
      const winGeo = new THREE.PlaneGeometry(0.36, 0.44);
      const mat = warm ? this.materials.glassWarmLit : this.materials.glassLit;
      const inst = new THREE.InstancedMesh(winGeo, mat, total);
      const dummy = new THREE.Object3D();
      let idx = 0;

      for (let f = 0; f < rows; f++) {
        const y = 0.65 + f * ((h - 0.55) / rows);
        for (let c = 0; c < colsPerFace; c++) {
          const x = ((c + 0.5) / colsPerFace - 0.5) * (w * 0.84);
          dummy.position.set(x, y, d / 2 + 0.02);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(idx++, dummy.matrix);

          dummy.position.set(x, y, -d / 2 - 0.02);
          dummy.rotation.set(0, Math.PI, 0);
          dummy.updateMatrix();
          inst.setMatrixAt(idx++, dummy.matrix);
        }
      }
      inst.instanceMatrix.needsUpdate = true;
      parent.add(inst);
    }

    buildArchitecturalModel(b, size) {
      const g = new THREE.Group();
      const { w, d, h } = size;
      const floors = b.floors || 3;

      switch (b.modelType) {
        case "main-rectorate": {
          const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.materials.facadeLight);
          core.position.y = h / 2 + 0.16;
          g.add(core);

          const wingGeo = new THREE.BoxGeometry(w * 0.25, h * 0.92, d * 1.32);
          [-w * 0.38, w * 0.38].forEach((wx) => {
            const wing = new THREE.Mesh(wingGeo, this.materials.facadeWarm);
            wing.position.set(wx, (h * 0.92) / 2 + 0.16, 0);
            g.add(wing);
          });

          const portico = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 0.35, d * 0.45), this.materials.goldAccent);
          portico.position.set(0, h * 0.58, d * 0.62);
          g.add(portico);

          const colGeo = new THREE.CylinderGeometry(0.11, 0.13, h * 0.52, 10);
          const cols = new THREE.InstancedMesh(colGeo, this.materials.facadeLight, 4);
          const dummy = new THREE.Object3D();
          [-0.45, -0.15, 0.15, 0.45].forEach((cx, i) => {
            dummy.position.set(cx * w * 0.55, (h * 0.52) / 2 + 0.16, d * 0.72);
            dummy.updateMatrix();
            cols.setMatrixAt(i, dummy.matrix);
          });
          g.add(cols);

          const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.24, d + 0.3), this.materials.navyTrim);
          roof.position.y = h + 0.26;
          g.add(roof);

          const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.38, 0.36, d * 0.48), this.materials.goldAccent);
          crown.position.y = h + 0.52;
          g.add(crown);

          this.addInstancedWindows(g, w, h, d, floors, 8, true);
          break;
        }

        case "sports-arena": {
          const base = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.68, d), this.materials.facadeWarm);
          base.position.y = (h * 0.68) / 2 + 0.16;
          g.add(base);

          const vaultGeo = new THREE.CylinderGeometry(d * 0.48, d * 0.48, w * 0.96, 18, 1, false, 0, Math.PI);
          const vault = new THREE.Mesh(vaultGeo, this.materials.roofCopper);
          vault.rotation.z = Math.PI / 2;
          vault.rotation.y = Math.PI / 2;
          vault.position.y = h * 0.68 + 0.16;
          g.add(vault);

          const lobby = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, h * 0.52, d * 0.28), this.materials.glassLit);
          lobby.position.set(0, (h * 0.52) / 2 + 0.16, d * 0.56);
          g.add(lobby);
          break;
        }

        case "botanical-dome": {
          const lawn = new THREE.Mesh(new THREE.BoxGeometry(w * 1.15, 0.16, d * 1.15), this.materials.gardenTurf);
          lawn.position.y = 0.2;
          g.add(lawn);

          const domeGeo = new THREE.SphereGeometry(Math.min(w, d) * 0.38, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2);
          const dome1 = new THREE.Mesh(domeGeo, this.materials.botanicalGlass);
          dome1.position.set(-w * 0.16, 0.24, 0);
          g.add(dome1);

          const dome2 = new THREE.Mesh(domeGeo, this.materials.botanicalGlass);
          dome2.scale.setScalar(0.72);
          dome2.position.set(w * 0.24, 0.24, d * 0.1);
          g.add(dome2);
          break;
        }

        case "student-palace": {
          const drum = new THREE.Mesh(
            new THREE.CylinderGeometry(Math.min(w, d) * 0.44, Math.min(w, d) * 0.46, h, 24),
            this.materials.facadeLight
          );
          drum.position.y = h / 2 + 0.16;
          g.add(drum);

          const roof = new THREE.Mesh(
            new THREE.CylinderGeometry(Math.min(w, d) * 0.47, Math.min(w, d) * 0.47, 0.24, 24),
            this.materials.goldAccent
          );
          roof.position.y = h + 0.26;
          g.add(roof);

          const foyer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.58, d * 0.48), this.materials.glassWarmLit);
          foyer.position.set(0, (h * 0.58) / 2 + 0.16, d * 0.28);
          g.add(foyer);
          break;
        }

        case "engineering-park": {
          const blockGeo = new THREE.BoxGeometry(w * 0.36, h, d * 0.88);
          [-w * 0.28, w * 0.28].forEach((bx) => {
            const blk = new THREE.Mesh(blockGeo, this.materials.navyTrim);
            blk.position.set(bx, h / 2 + 0.16, 0);
            g.add(blk);
          });
          const bridge = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, h * 0.36, d * 0.46), this.materials.glassLit);
          bridge.position.set(0, h * 0.68, 0);
          g.add(bridge);

          const fin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.18, d * 0.92), this.materials.goldAccent);
          fin.position.y = h + 0.24;
          g.add(fin);
          break;
        }

        case "library": {
          const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.materials.facadeLight);
          body.position.y = h / 2 + 0.16;
          g.add(body);

          const overhang = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.22, d + 0.55), this.materials.navyTrim);
          overhang.position.y = h + 0.26;
          g.add(overhang);

          const lantern = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.42, d * 0.48), this.materials.glassWarmLit);
          lantern.position.y = h + 0.54;
          g.add(lantern);

          this.addInstancedWindows(g, w, h, d, floors, 7, true);
          break;
        }

        case "dormitory": {
          const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.materials.facadeWarm);
          body.position.y = h / 2 + 0.16;
          g.add(body);

          const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.2, d + 0.2), this.materials.roofSlate);
          roof.position.y = h + 0.24;
          g.add(roof);

          const canopy = new THREE.Mesh(new THREE.BoxGeometry(w * 0.25, 0.14, 0.6), this.materials.goldAccent);
          canopy.position.set(0, 0.68, d / 2 + 0.28);
          g.add(canopy);

          this.addInstancedWindows(g, w, h, d, floors, 7, true);
          break;
        }

        case "academic-wing": {
          const mainWing = new THREE.Mesh(new THREE.BoxGeometry(w, h, d * 0.58), this.materials.facadeLight);
          mainWing.position.set(0, h / 2 + 0.16, -d * 0.18);
          g.add(mainWing);

          const sideWing = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, h * 0.88, d * 0.6), this.materials.facadeWarm);
          sideWing.position.set(-w * 0.26, (h * 0.88) / 2 + 0.16, d * 0.2);
          g.add(sideWing);

          const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.16, d * 0.62), this.materials.navyTrim);
          trim.position.set(0, h + 0.22, -d * 0.18);
          g.add(trim);

          this.addInstancedWindows(g, w, h, d * 0.58, floors, 6, false);
          break;
        }

        case "academic-modern": {
          const core = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.materials.facadeLight);
          core.position.y = h / 2 + 0.16;
          g.add(core);

          const atrium = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, h * 0.96, d + 0.18), this.materials.glassLit);
          atrium.position.set(0, (h * 0.96) / 2 + 0.16, 0);
          g.add(atrium);

          const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.18, d + 0.2), this.materials.goldAccent);
          cap.position.y = h + 0.24;
          g.add(cap);

          this.addInstancedWindows(g, w, h, d, floors, 6, false);
          break;
        }

        default: {
          const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.materials.facadeLight);
          body.position.y = h / 2 + 0.16;
          g.add(body);

          const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.2, d + 0.22), this.materials.roofSlate);
          roof.position.y = h + 0.24;
          g.add(roof);

          const entry = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, 0.65, 0.42), this.materials.goldAccent);
          entry.position.set(0, 0.48, d / 2 + 0.2);
          g.add(entry);

          this.addInstancedWindows(g, w, h, d, floors, 5, false);
          break;
        }
      }

      return g;
    }

    selectBuilding(id, lang = "kz") {
      const prevId = this.selectedId;
      this.selectedId = id;
      if (prevId && prevId !== id) {
        const prevEntry = this.entries.get(prevId);
        if (prevEntry) this.updateLabelSprite(prevEntry, false, lang);
      }

      const entry = this.entries.get(id);
      if (!entry) {
        this.selectionRing.visible = false;
        this.selectionBeam.visible = false;
        return null;
      }

      this.ensureDetailedModel(id);
      this.updateLabelSprite(entry, true, lang);

      const radius = Math.max(entry.size.w, entry.size.d) * 0.72;
      this.selectionRing.position.set(entry.worldPos.x, 0.18, entry.worldPos.z);
      this.selectionRing.scale.setScalar(radius);
      this.selectionRing.visible = true;

      this.selectionBeam.position.set(entry.worldPos.x, 8, entry.worldPos.z);
      this.selectionBeam.visible = true;
      return entry;
    }

    refreshSelectedLabelLanguage(lang) {
      if (!this.selectedId) return;
      const entry = this.entries.get(this.selectedId);
      if (entry) this.updateLabelSprite(entry, true, lang);
    }

    updateEffects(elapsed) {
      if (this.selectionRing.visible) {
        this.selectionRingMat.opacity = 0.65 + Math.sin(elapsed * 3.5) * 0.28;
        this.beamMat.opacity = 0.12 + Math.sin(elapsed * 2.5) * 0.06;
      }
    }

    getEntry(id) {
      return this.entries.get(id) || null;
    }

    getPickableObjects() {
      return this.root.children;
    }

    getLoadedDetailCount() {
      let c = 0;
      this.entries.forEach((e) => { if (e.detailGroup) c++; });
      return c;
    }

    dispose() {
      this.entries.forEach((entry) => {
        entry.group.traverse((obj) => { if (obj.geometry) obj.geometry.dispose(); });
      });
      this.entries.clear();
      this.gltfCache.clear();
      this.labelTextures.forEach((t) => t.dispose());
      Object.values(this.materials).forEach((m) => m.dispose());
      this.selectionRing.geometry.dispose();
      this.selectionRingMat.dispose();
      this.selectionBeam.geometry.dispose();
      this.beamMat.dispose();
      if (this.dracoLoader) this.dracoLoader.dispose();
    }
  }

  global.CampusBuildingManager = CampusBuildingManager;
})(window);
