// =========================================================================
// THREE.JS AI LIDAR, NEURAL ORNAMENT & BINARY (0/1) MATRIX
// Replaces generic wireframe geometry with:
//   1. Undulating 3D LiDAR Point-Cloud Terrain + Golden Radial Scan Sweep
//   2. Layered Geometric Neural Ornament Core (AI + Kazakh geometric motif)
//   3. Floating 3D Binary "0" & "1" Matrix Glyphs
//   4. Scroll-driven transitions, mobile optimization & matching 2D fallback
// =========================================================================

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobileViewport = () => window.innerWidth < 768;

  // Create a crisp soft radial dot texture for LiDAR & neural nodes
  function createGlowTexture() {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.35, "rgba(255, 255, 255, 0.72)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }

  // Create crisp procedural "0" or "1" sprite texture for the 3D Binary Matrix
  function createBinaryTexture(digit, colorCss) {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, size, size);
    ctx.font = '600 36px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = colorCss;
    ctx.fillText(digit, size / 2, size / 2);
    return new THREE.CanvasTexture(canvas);
  }

  // =========================================================================
  // MATCHING 2D FALLBACK (LiDAR Wave + Neural Nodes + 0/1 Matrix)
  // Runs immediately when offline or if WebGL is unavailable
  // =========================================================================
  function initCanvas2DFallback(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};

    let width = 0;
    let height = 0;
    let rafId = null;
    let stopped = false;
    let t = 0;
    let binaries = [];
    let lastDrawMs = 0;
    let cachedMaxScroll = 1;

    function resize() {
      if (stopped) return;
      const mobile = isMobileViewport();
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.0 : 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = mobile ? 14 : 28;
      binaries = Array.from({ length: count }, (_, i) => ({
        x: (mobile ? 0.1 : 0.48) * width + Math.random() * (mobile ? 0.8 : 0.48) * width,
        y: Math.random() * height,
        vy: -(0.22 + Math.random() * 0.35),
        digit: i % 2 === 0 ? "0" : "1",
        gold: i % 3 === 0,
        alpha: 0.14 + Math.random() * 0.22
      }));
    }

    function draw(now) {
      if (stopped) return;
      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }

      if (window.__CAMPUS_IS_VISIBLE__) return;

      const mobile = isMobileViewport();
      const budget = mobile ? 32 : 16;
      if (now && lastDrawMs && now - lastDrawMs < budget) return;
      lastDrawMs = now || performance.now();

      ctx.clearRect(0, 0, width, height);
      if (!prefersReducedMotion) t += 0.018;

      const scrollRatio = window.scrollY / cachedMaxScroll;
      const isDark = scrollRatio > 0.78;

      const cx = mobile ? width * 0.5 : width * 0.73;
      const cy = mobile ? height * 0.38 : height * 0.52;
      const heroFade = Math.max(0.22, 1 - scrollRatio * 1.45);

      // 1. LiDAR Point-Cloud Wave Field
      const cols = mobile ? 14 : 22;
      const rows = mobile ? 8 : 13;
      const spanX = mobile ? width * 0.78 : width * 0.36;
      const spanY = mobile ? 150 : 210;
      const scanR = (t * 68) % 240;

      // Subtle LiDAR scanline ring
      ctx.beginPath();
      ctx.ellipse(cx, cy + 56, scanR * 0.95, scanR * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(182, 152, 86, ${(1 - scanR / 240) * 0.42 * heroFade})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = c / (cols - 1) - 0.5;
          const ny = r / (rows - 1) - 0.5;
          const wave = Math.sin(nx * 5.2 + t * 1.4) * Math.cos(ny * 4.4 - t * 1.1) * 18;
          const px = cx + nx * spanX + ny * 42;
          const py = cy + 68 + ny * spanY * 0.55 + wave;

          const dist = Math.hypot(px - cx, py - (cy + 40));
          const onScan = Math.abs(dist - scanR) < 24;

          ctx.beginPath();
          ctx.arc(px, py, onScan ? 2.8 : 1.9, 0, Math.PI * 2);
          if (onScan) {
            ctx.fillStyle = `rgba(182, 152, 86, ${(isDark ? 0.95 : 0.85) * heroFade})`;
          } else {
            ctx.fillStyle = isDark
              ? `rgba(122, 164, 232, ${0.58 * heroFade})`
              : `rgba(17, 48, 96, ${0.38 * heroFade})`;
          }
          ctx.fill();
        }
      }

      // 2. Orbiting Neural Synaptic Halo Nodes (no star polygons)
      const haloScale = mobile ? 0.65 : 1.0;
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 0.25;
        const rad = (72 + (i % 3) * 26) * haloScale;
        const hx = cx + Math.cos(ang) * rad;
        const hy = (cy - 44) + Math.sin(ang) * rad * 0.68;
        ctx.beginPath();
        ctx.arc(hx, hy, i % 2 === 0 ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0
          ? `rgba(182, 152, 86, ${0.72 * heroFade})`
          : `rgba(17, 48, 96, ${(isDark ? 0.55 : 0.34) * heroFade})`;
        ctx.fill();
      }

      // 3. Floating Binary 0 / 1 Matrix
      ctx.font = '600 13px "JetBrains Mono", monospace';
      binaries.forEach((b) => {
        if (!prefersReducedMotion) {
          b.y += b.vy;
          if (b.y < -20) b.y = height + 20;
        }
        ctx.fillStyle = b.gold
          ? `rgba(182, 152, 86, ${Math.min(0.82, b.alpha * 1.9)})`
          : (isDark ? `rgba(122, 164, 232, ${Math.min(0.75, b.alpha * 1.8)})` : `rgba(17, 48, 96, ${Math.min(0.55, b.alpha * 1.6)})`);
        ctx.fillText(b.digit, b.x, b.y);
      });
    }

    const onVis = () => {
      if (!stopped && !document.hidden && !prefersReducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(draw);
      }
    };

    const onResize = () => {
      resize();
      if (prefersReducedMotion) draw();
    };

    const onRefreshHeight = () => {
      requestAnimationFrame(() => {
        cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      });
    };

    resize();
    draw();
    if (prefersReducedMotion) {
      requestAnimationFrame(draw);
    }
    window.addEventListener("resize", onResize);
    window.addEventListener("load", onRefreshHeight);
    window.addEventListener("korkyt:langchange", onRefreshHeight);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onRefreshHeight);
      window.removeEventListener("korkyt:langchange", onRefreshHeight);
      document.removeEventListener("visibilitychange", onVis);
    };
  }

  // Non-blocking Three.js loader so external CDN never delays first paint
  function loadThreeAsync(onLoaded) {
    if (typeof THREE !== "undefined") {
      onLoaded();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js";
    script.async = true;
    script.onload = () => {
      if (typeof THREE !== "undefined") onLoaded();
    };
    script.onerror = () => {};
    document.head.appendChild(script);
  }

  // =========================================================================
  // PRIMARY THREE.JS WEBGL EXPERIENCE
  // =========================================================================
  function initThreeEcosystem() {
    const canvas = document.getElementById("ecosystem-canvas");
    if (!canvas) return;

    if (typeof THREE === "undefined") {
      const stopFallback = initCanvas2DFallback(canvas);
      loadThreeAsync(() => {
        stopFallback();
        const freshCanvas = canvas.cloneNode(false);
        canvas.parentNode.replaceChild(freshCanvas, canvas);
        initThreeEcosystem();
      });
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch (err) {
      initCanvas2DFallback(canvas);
      return;
    }

    const cfg = typeof THREE_CONFIG !== "undefined" ? THREE_CONFIG : {
      colors: { navy: 0x113060, gold: 0xdbc38f, accentBlue: 0x3b6cb7, softCyan: 0x7aa4e8 },
      desktop: { lidarCols: 28, lidarRows: 18, binaryCount: 36, neuralNodes: 26 },
      mobile: { lidarCols: 16, lidarRows: 12, binaryCount: 16, neuralNodes: 14 },
      mouseParallaxStrength: 0.35
    };

    const mobile = isMobileViewport();
    const quality = mobile ? cfg.mobile : cfg.desktop;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.4, 8.6);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.0 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const glowTexture = createGlowTexture();
    const texZeroNavy = createBinaryTexture("0", "rgba(17, 48, 96, 0.72)");
    const texOneNavy = createBinaryTexture("1", "rgba(17, 48, 96, 0.72)");
    const texZeroGold = createBinaryTexture("0", "rgba(182, 152, 86, 0.90)");
    const texOneGold = createBinaryTexture("1", "rgba(182, 152, 86, 0.90)");

    const colorNavy = new THREE.Color(cfg.colors.navy);
    const colorGold = new THREE.Color(cfg.colors.gold);
    const colorBlue = new THREE.Color(cfg.colors.softCyan);
    const colorAccent = new THREE.Color(cfg.colors.accentBlue);

    // Master Focal Group — kept cleanly on the right side of the Hero!
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // =========================================================================
    // 1. 3D LIDAR POINT-CLOUD TERRAIN + RADIAL GOLDEN SCAN PULSE
    // =========================================================================
    const cols = quality.lidarCols;
    const rows = quality.lidarRows;
    const totalLidar = cols * rows;
    const lidarPositions = new Float32Array(totalLidar * 3);
    const lidarColors = new Float32Array(totalLidar * 3);
    const lidarBase = [];

    const gridW = 5.4;
    const gridD = 3.6;

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1) - 0.5) * gridW;
        const z = (r / (rows - 1) - 0.5) * gridD;
        lidarBase.push({ x, z, dist: Math.hypot(x, z) });

        lidarPositions[idx * 3] = x;
        lidarPositions[idx * 3 + 1] = -0.85;
        lidarPositions[idx * 3 + 2] = z;

        lidarColors[idx * 3] = colorNavy.r;
        lidarColors[idx * 3 + 1] = colorNavy.g;
        lidarColors[idx * 3 + 2] = colorNavy.b;
        idx++;
      }
    }

    const lidarGeo = new THREE.BufferGeometry();
    lidarGeo.setAttribute("position", new THREE.BufferAttribute(lidarPositions, 3));
    lidarGeo.setAttribute("color", new THREE.BufferAttribute(lidarColors, 3));

    const lidarMat = new THREE.PointsMaterial({
      size: mobile ? 0.11 : 0.095,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    const lidarPoints = new THREE.Points(lidarGeo, lidarMat);
    lidarPoints.rotation.x = 0.28;
    stageGroup.add(lidarPoints);

    // Subtle LiDAR Scan Ring
    const scanRingGeo = new THREE.RingGeometry(0.95, 1.0, 64);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: cfg.colors.gold,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35
    });
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.rotation.x = -Math.PI / 2 + 0.28;
    scanRing.position.y = -0.82;
    stageGroup.add(scanRing);

    // =========================================================================
    // 2. ORBITING NEURAL SYNAPTIC HALO NODES (Star polygons removed)
    // =========================================================================
    const ornamentGroup = new THREE.Group();
    ornamentGroup.position.set(0, 0.55, 0);
    stageGroup.add(ornamentGroup);

    // Orbiting Neural Synaptic Nodes
    const neuralCount = quality.neuralNodes;
    const neuralPositions = new Float32Array(neuralCount * 3);
    const neuralMeta = [];
    for (let i = 0; i < neuralCount; i++) {
      const ang = (i / neuralCount) * Math.PI * 2;
      const rad = 0.8 + (i % 3) * 0.42;
      neuralMeta.push({
        ang,
        rad,
        speed: 0.22 + (i % 4) * 0.08,
        zAmp: 0.25 + (i % 3) * 0.12
      });
      neuralPositions[i * 3] = Math.cos(ang) * rad;
      neuralPositions[i * 3 + 1] = Math.sin(ang) * rad;
      neuralPositions[i * 3 + 2] = 0;
    }

    const neuralGeo = new THREE.BufferGeometry();
    neuralGeo.setAttribute("position", new THREE.BufferAttribute(neuralPositions, 3));
    const neuralMat = new THREE.PointsMaterial({
      size: 0.14,
      map: glowTexture,
      color: cfg.colors.gold,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const neuralPoints = new THREE.Points(neuralGeo, neuralMat);
    ornamentGroup.add(neuralPoints);

    // =========================================================================
    // 3. FLOATING BINARY "0" AND "1" DATA MATRIX SPRITES
    // =========================================================================
    const binaryGroup = new THREE.Group();
    scene.add(binaryGroup);

    const binaryItems = [];
    const textures = [texZeroNavy, texOneNavy, texZeroGold, texOneGold];

    for (let i = 0; i < quality.binaryCount; i++) {
      const mat = new THREE.SpriteMaterial({
        map: textures[i % textures.length],
        transparent: true,
        opacity: i % 3 === 0 ? 0.5 : 0.34,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      const x = mobile ? (Math.random() - 0.5) * 6.5 : 0.8 + Math.random() * 5.2;
      const y = (Math.random() - 0.5) * 7.5;
      const z = (Math.random() - 0.5) * 3.5 - 0.5;
      const scale = 0.19 + Math.random() * 0.12;
      sprite.position.set(x, y, z);
      sprite.scale.set(scale, scale, 1);

      binaryGroup.add(sprite);
      binaryItems.push({
        sprite,
        speedY: 0.004 + Math.random() * 0.006,
        driftPhase: Math.random() * Math.PI * 2,
        baseX: x
      });
    }

    // =========================================================================
    // 4. INTERACTION & ANIMATION LOOP
    // =========================================================================
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothScroll = 0;
    let rafId = null;
    let isPaused = false;
    let lastFrameMs = 0;
    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const clock = new THREE.Clock();

    window.addEventListener("pointermove", (e) => {
      if (isMobileViewport()) return;
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });

    window.addEventListener("resize", () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMob = w < 768;
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMob ? 1.0 : 1.75));
      renderer.setSize(w, h);
    });

    window.addEventListener("korkyt:langchange", () => {
      requestAnimationFrame(() => {
        cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      });
    });

    document.addEventListener("visibilitychange", () => {
      isPaused = document.hidden;
      if (!isPaused && !prefersReducedMotion) {
        clock.getDelta();
        rafId = requestAnimationFrame(animate);
      } else {
        cancelAnimationFrame(rafId);
      }
    });

    function animate(now) {
      if (isPaused) return;

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(animate);
      }

      // Skip background ecosystem rendering while 3D Campus viewport is active on screen
      if (window.__CAMPUS_IS_VISIBLE__) {
        return;
      }

      const isMob = isMobileViewport();
      const frameBudget = isMob ? 32 : 16; // ~30fps on mobile, ~60fps on desktop
      if (now && lastFrameMs && now - lastFrameMs < frameBudget) {
        return;
      }
      lastFrameMs = now || performance.now();

      const elapsed = clock.getElapsedTime();
      const scrollNorm = Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll));
      smoothScroll += (scrollNorm - smoothScroll) * 0.08;

      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const isContactBand = smoothScroll > 0.78;
      const heroFade = Math.max(0.24, 1 - smoothScroll * 1.45);

      // Position strictly on right stage in Hero, drifting down gently on scroll
      const basePosX = isMob ? 0 : 2.72 - smoothScroll * 0.65;
      const basePosY = isMob ? 0.25 - smoothScroll * 1.8 : -0.05 - smoothScroll * 1.65;
      stageGroup.position.x = basePosX + mouseX * cfg.mouseParallaxStrength * 0.45;
      stageGroup.position.y = basePosY + mouseY * cfg.mouseParallaxStrength * 0.35;
      stageGroup.scale.setScalar(isMob ? 0.62 : 0.94 - smoothScroll * 0.18);

      // Animate 3D LiDAR Terrain + Radial Golden Scan Sweep
      const scanRadius = (elapsed * 1.45) % 3.4;
      scanRing.scale.setScalar(Math.max(0.15, scanRadius));
      scanRingMat.opacity = (1 - scanRadius / 3.4) * 0.42 * heroFade;

      const lPos = lidarGeo.attributes.position.array;
      const lCol = lidarGeo.attributes.color.array;
      const baseColor = isContactBand ? colorBlue : colorNavy;

      for (let i = 0; i < totalLidar; i++) {
        const b = lidarBase[i];
        const yWave =
          Math.sin(b.x * 1.45 + elapsed * 1.3) * 0.22 +
          Math.cos(b.z * 1.65 - elapsed * 1.05) * 0.18;
        lPos[i * 3 + 1] = -0.85 + yWave;

        const scanHit = Math.max(0, 1 - Math.abs(b.dist - scanRadius) / 0.55);
        const target = scanHit > 0.15 ? colorGold : baseColor;
        lCol[i * 3] = baseColor.r + (target.r - baseColor.r) * scanHit;
        lCol[i * 3 + 1] = baseColor.g + (target.g - baseColor.g) * scanHit;
        lCol[i * 3 + 2] = baseColor.b + (target.b - baseColor.b) * scanHit;
      }
      lidarGeo.attributes.position.needsUpdate = true;
      lidarGeo.attributes.color.needsUpdate = true;
      lidarMat.opacity = isContactBand ? 0.78 : (isMob ? 0.48 : 0.82 * heroFade + 0.12);

      // Animate Orbiting Neural Synaptic Halo
      ornamentGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.22 + mouseY * 0.2;
      ornamentGroup.rotation.y = Math.cos(elapsed * 0.28) * 0.25 + mouseX * 0.25;
      neuralMat.opacity = 0.85 * heroFade;

      const nPos = neuralGeo.attributes.position.array;
      for (let i = 0; i < neuralCount; i++) {
        const m = neuralMeta[i];
        const a = m.ang + elapsed * m.speed;
        nPos[i * 3] = Math.cos(a) * m.rad;
        nPos[i * 3 + 1] = Math.sin(a) * m.rad;
        nPos[i * 3 + 2] = Math.sin(elapsed * 1.4 + m.ang * 2) * m.zAmp;
      }
      neuralGeo.attributes.position.needsUpdate = true;

      // Animate Floating Binary 0 / 1 Matrix
      binaryItems.forEach((item, idx) => {
        item.sprite.position.y += item.speedY;
        item.sprite.position.x = item.baseX + Math.sin(elapsed * 0.7 + item.driftPhase) * 0.16;
        if (item.sprite.position.y > 4.2) item.sprite.position.y = -4.2;

        const isGoldDigit = idx % 4 === 2 || idx % 4 === 3;
        item.sprite.material.opacity = isContactBand
          ? (isGoldDigit ? 0.62 : 0.28)
          : (isMob ? 0.22 : (isGoldDigit ? 0.48 : 0.26));
      });

      camera.position.x = mouseX * 0.14;
      camera.position.y = 0.35 + mouseY * 0.12;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }

    if (prefersReducedMotion) {
      animate();
    } else {
      rafId = requestAnimationFrame(animate);
    }

    window.addEventListener("beforeunload", () => {
      cancelAnimationFrame(rafId);
      lidarGeo.dispose();
      lidarMat.dispose();
      scanRingGeo.dispose();
      scanRingMat.dispose();
      neuralGeo.dispose();
      neuralMat.dispose();
      glowTexture.dispose();
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    });
  }

  // =========================================================================
  // BETWEEN-SECTION CONDUIT BRIDGES (IntersectionObserver-gated)
  // =========================================================================
  function initSectionBridges() {
    const bridges = document.querySelectorAll(".bridge-canvas");
    if (!bridges.length) return;

    const states = Array.from(bridges).map((canvas, idx) => {
      const ctx = canvas.getContext("2d");
      const pulses = Array.from({ length: 5 }, (_, i) => ({
        xRatio: (i + 1) / 6,
        offset: (i * 0.23 + idx * 0.17) % 1,
        speed: 0.008 + (i % 3) * 0.003
      }));
      return { canvas, ctx, width: 0, height: 76, pulses, visible: false, drawnOnce: false };
    }).filter((s) => s.ctx);

    function resizeAll() {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport() ? 1.0 : 1.5);
      states.forEach((s) => {
        s.width = s.canvas.parentElement ? s.canvas.parentElement.clientWidth : window.innerWidth;
        s.canvas.width = Math.floor(s.width * dpr);
        s.canvas.height = Math.floor(s.height * dpr);
        s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        s.drawnOnce = false;
      });
    }

    function drawOne(s) {
      const { ctx, width, height, pulses } = s;
      ctx.clearRect(0, 0, width, height);

      ctx.beginPath();
      ctx.moveTo(width * 0.08, height / 2);
      ctx.lineTo(width * 0.92, height / 2);
      ctx.strokeStyle = "rgba(17, 48, 96, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      pulses.forEach((p, i) => {
        const x = p.xRatio * width;
        if (!prefersReducedMotion) {
          p.offset = (p.offset + p.speed) % 1;
        }

        ctx.beginPath();
        ctx.moveTo(x, 6);
        ctx.lineTo(x, height - 6);
        ctx.strokeStyle = "rgba(17, 48, 96, 0.12)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, 8, 2.2, 0, Math.PI * 2);
        ctx.arc(x, height - 8, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(17, 48, 96, 0.24)";
        ctx.fill();

        const py = 8 + p.offset * (height - 16);
        ctx.beginPath();
        ctx.arc(x, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? "rgba(182, 152, 86, 0.78)" : "rgba(17, 48, 96, 0.55)";
        ctx.fill();
      });
      s.drawnOnce = true;
    }

    let rafId = null;
    let lastDraw = 0;

    function tick(now) {
      rafId = null;
      if (document.hidden) return;

      const anyVisible = states.some((s) => s.visible);
      if (!anyVisible) return;

      const interval = isMobileViewport() ? 33 : 16;
      if (!lastDraw || now - lastDraw >= interval) {
        lastDraw = now;
        states.forEach((s) => {
          if (s.visible) drawOne(s);
        });
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function ensureTick() {
      if (!rafId && !prefersReducedMotion && !document.hidden && states.some((s) => s.visible)) {
        rafId = requestAnimationFrame(tick);
      }
    }

    resizeAll();
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const st = states.find((s) => s.canvas === entry.target);
          if (!st) return;
          st.visible = entry.isIntersecting;
          if (st.visible && !st.drawnOnce) drawOne(st);
        });
        ensureTick();
      }, { rootMargin: "80px 0px" });
      states.forEach((s) => obs.observe(s.canvas));
    } else {
      states.forEach((s) => {
        s.visible = true;
        drawOne(s);
      });
      ensureTick();
    }

    window.addEventListener("resize", () => {
      resizeAll();
      states.forEach((s) => {
        if (s.visible || prefersReducedMotion) drawOne(s);
      });
    });
    document.addEventListener("visibilitychange", ensureTick);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThreeEcosystem();
    initSectionBridges();
  });
})();
