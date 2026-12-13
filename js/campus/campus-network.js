// =========================================================================
// KORKYT ATA DIGITAL CAMPUS — DIGITAL NETWORK VISUALIZATION
// Classic Three.js module: renders glowing fiber/digital arches, rooftop
// beacons, and animated golden data packet spheres across all 23 sites.
// =========================================================================

(function (global) {
  "use strict";

  class CampusNetworkLayer {
    constructor(scene, buildingManager) {
      this.scene = scene;
      this.bm = buildingManager;
      this.group = new THREE.Group();
      this.group.name = "CampusDigitalNetwork";
      this.scene.add(this.group);

      this.arcs = [];
      this.arcLines = [];
      this.pulseMesh = null;
      this.beaconPoints = null;
      this.pulseCount = 18;
      this.dummy = new THREE.Object3D();

      this.lineMatBase = new THREE.LineBasicMaterial({
        color: 0x4f8ef7,
        transparent: true,
        opacity: 0.34
      });
      this.lineMatActive = new THREE.LineBasicMaterial({
        color: 0xdbc38f,
        transparent: true,
        opacity: 0.95
      });
    }

    build(buildings, pulseCount = 18) {
      this.dispose();
      this.pulseCount = pulseCount;

      // Glowing rooftop beacons above all 23 objects
      const beaconPositions = new Float32Array(buildings.length * 3);
      buildings.forEach((b, i) => {
        const e = this.bm.getEntry(b.id);
        if (!e) return;
        beaconPositions[i * 3] = e.worldPos.x;
        beaconPositions[i * 3 + 1] = e.size.h + 0.72;
        beaconPositions[i * 3 + 2] = e.worldPos.z;
      });

      const beaconGeo = new THREE.BufferGeometry();
      beaconGeo.setAttribute("position", new THREE.BufferAttribute(beaconPositions, 3));
      const beaconMat = new THREE.PointsMaterial({
        color: 0xdbc38f,
        size: 1.25,
        transparent: true,
        opacity: 0.95,
        sizeAttenuation: true
      });
      this.beaconPoints = new THREE.Points(beaconGeo, beaconMat);
      this.group.add(this.beaconPoints);

      const edges = [];
      [2, 3, 6, 8, 10, 18, 19, 22].forEach((targetId) => edges.push([1, targetId]));
      [
        [3, 4], [4, 5], [7, 21], [7, 8], [8, 9], [8, 11], [11, 12], [11, 23],
        [6, 22], [6, 13], [13, 14], [13, 16], [16, 17], [19, 15], [19, 20], [1, 18]
      ].forEach((pair) => edges.push(pair));

      edges.forEach(([fromId, toId]) => {
        const a = this.bm.getEntry(fromId);
        const b = this.bm.getEntry(toId);
        if (!a || !b) return;

        const start = new THREE.Vector3(a.worldPos.x, a.size.h + 0.65, a.worldPos.z);
        const end = new THREE.Vector3(b.worldPos.x, b.size.h + 0.65, b.worldPos.z);
        const mid = start.clone().lerp(end, 0.5);
        const dist = start.distanceTo(end);
        mid.y += Math.min(16, Math.max(3.2, dist * 0.22));

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const pts = curve.getPoints(24);
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const line = new THREE.Line(geo, this.lineMatBase);
        line.userData = { fromId, toId };
        this.group.add(line);

        this.arcs.push({ fromId, toId, curve });
        this.arcLines.push(line);
      });

      if (this.pulseCount > 0 && this.arcs.length > 0) {
        const sphereGeo = new THREE.SphereGeometry(0.36, 10, 10);
        const sphereMat = new THREE.MeshBasicMaterial({ color: 0xffdf99 });
        this.pulseMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, this.pulseCount);
        this.pulseData = Array.from({ length: this.pulseCount }, (_, i) => ({
          arcIndex: i % this.arcs.length,
          t: (i / this.pulseCount) % 1,
          speed: 0.22 + (i % 4) * 0.05
        }));
        this.group.add(this.pulseMesh);
      }
    }

    highlightForBuilding(selectedId) {
      this.arcLines.forEach((line) => {
        const connected = line.userData.fromId === selectedId || line.userData.toId === selectedId;
        line.material = connected ? this.lineMatActive : this.lineMatBase;
      });
    }

    setPulseCount(count) {
      if (count === this.pulseCount) return;
      const buildings = [];
      this.bm.entries.forEach((e) => buildings.push(e.data));
      this.build(buildings, count);
      if (this.bm.selectedId) {
        this.highlightForBuilding(this.bm.selectedId);
      }
    }

    update(dt, reducedMotion = false) {
      if (!this.pulseMesh || !this.pulseData || this.arcs.length === 0) return;

      for (let i = 0; i < this.pulseData.length; i++) {
        const p = this.pulseData[i];
        if (!reducedMotion) {
          p.t = (p.t + p.speed * dt) % 1;
        }
        const pos = this.arcs[p.arcIndex].curve.getPoint(p.t);
        this.dummy.position.copy(pos);
        this.dummy.updateMatrix();
        this.pulseMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.pulseMesh.instanceMatrix.needsUpdate = true;
    }

    dispose() {
      this.arcLines.forEach((l) => l.geometry.dispose());
      this.arcLines = [];
      this.arcs = [];
      if (this.beaconPoints) {
        this.beaconPoints.geometry.dispose();
        this.beaconPoints.material.dispose();
        this.group.remove(this.beaconPoints);
        this.beaconPoints = null;
      }
      if (this.pulseMesh) {
        this.pulseMesh.geometry.dispose();
        this.pulseMesh.material.dispose();
        this.group.remove(this.pulseMesh);
        this.pulseMesh = null;
      }
      while (this.group.children.length) {
        this.group.remove(this.group.children[0]);
      }
    }
  }

  global.CampusNetworkLayer = CampusNetworkLayer;
})(window);
