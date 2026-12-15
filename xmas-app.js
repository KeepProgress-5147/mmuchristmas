/* ==========================================================================
   馬偕醫學大學「伯利恆十字架 3D 聖誕互動島」核心引擎 — xmas-app.js
   MMU Bethlehem Cross 3D Interactive Christmas Island Engine (v1.0)
   ========================================================================== */
(function () {
  'use strict';

  const THREE = window.THREE;
  const DATA = window.XMAS_DATA;
  if (!THREE || !DATA) {
    console.error('XMAS 3D Island: Missing THREE or XMAS_DATA.');
    return;
  }

  const reducedMotionMq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let prefersReducedMotion = Boolean(reducedMotionMq && reducedMotionMq.matches);
  if (reducedMotionMq && typeof reducedMotionMq.addEventListener === 'function') {
    reducedMotionMq.addEventListener('change', (e) => {
      prefersReducedMotion = e.matches;
    });
  }
  const GRID_STEP = DATA.config.gridStep || 26;

  /* ------------------------------------------------------------------------
     1. Instanced Architectural Kit Engine (createKit)
     ------------------------------------------------------------------------ */
  const PAL = {
    sandstone: 0xe6d4b3,
    sandstoneLight: 0xf3e8d2,
    sandstoneDark: 0xc2ab84,
    limestone: 0xd9cdb8,
    terracotta: 0xb95f44,
    ochre: 0xd69a49,
    gold: 0xf5c451,
    amber: 0xf59e0b,
    wood: 0x7c4e2d,
    woodDark: 0x4b2e19,
    straw: 0xd9b36c,
    olive: 0x557546,
    oliveDark: 0x3b5431,
    palm: 0x4f7a3e,
    navy: 0x1e3557,
    royalBlue: 0x2b508c,
    crimson: 0xb43b42,
    purple: 0x6b3fa0,
    white: 0xfbf8f1,
    warmGlow: 0xffd578,
    slate: 0x334155
  };

  function createKit(topGroup) {
    const buckets = new Map();
    const matCache = new Map();
    const dummy = new THREE.Object3D();

    const geos = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 14),
      cone: new THREE.ConeGeometry(0.5, 1, 14),
      sphere: new THREE.SphereGeometry(0.5, 14, 12),
      octa: new THREE.OctahedronGeometry(0.5, 0),
      torus: new THREE.TorusGeometry(0.5, 0.14, 8, 20)
    };

    const windowMats = [];
    const lanternMats = [];

    function getMat(color, opts = {}) {
      const key = `${color}_${opts.rough ?? 0.72}_${opts.metal ?? 0.08}_${opts.emissive ?? 0}_${opts.opacity ?? 1}_${opts.isWin ? 1 : 0}_${opts.isLantern ? 1 : 0}`;
      if (!matCache.has(key)) {
        const mat = new THREE.MeshStandardMaterial({
          color,
          roughness: opts.rough ?? 0.72,
          metalness: opts.metal ?? 0.08,
          emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
          emissiveIntensity: opts.emissiveIntensity ?? 0,
          transparent: (opts.opacity ?? 1) < 1,
          opacity: opts.opacity ?? 1
        });
        if (opts.isWin) windowMats.push(mat);
        if (opts.isLantern) lanternMats.push(mat);
        matCache.set(key, mat);
      }
      return matCache.get(key);
    }

    function pushInstance(geoName, color, matrix, opts = {}) {
      const mat = getMat(color, opts);
      const key = `${geoName}::${mat.uuid}`;
      if (!buckets.has(key)) {
        buckets.set(key, { geo: geos[geoName], mat, matrices: [] });
      }
      buckets.get(key).matrices.push(matrix.clone());
    }

    function composeMatrix(parent, pos, scale, rot) {
      dummy.position.set(pos[0], pos[1], pos[2]);
      if (rot) {
        dummy.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      dummy.scale.set(scale[0], scale[1], scale[2]);
      dummy.updateMatrix();
      if (parent && parent !== topGroup) {
        parent.updateMatrixWorld(true);
        return new THREE.Matrix4().multiplyMatrices(parent.matrixWorld, dummy.matrix);
      }
      return dummy.matrix.clone();
    }

    const winOpt = { emissive: 0xffc663, emissiveIntensity: 0.95, rough: 0.25, metal: 0.2, isWin: true };
    const lanternOpt = { emissive: 0xffb74d, emissiveIntensity: 1.25, rough: 0.2, metal: 0.1, isLantern: true };

    return {
      PAL,
      winOpt,
      lanternOpt,
      windowMats,
      lanternMats,
      addBox(parent, pos, scale, color, rot = null, opts = {}) {
        pushInstance('box', color, composeMatrix(parent, pos, scale, rot), opts);
      },
      addCyl(parent, pos, rTop, rBot, h, color, rot = null, opts = {}) {
        pushInstance('cyl', color, composeMatrix(parent, pos, [rTop * 2, h, rBot * 2], rot), opts);
      },
      addCone(parent, pos, r, h, color, rot = null, opts = {}) {
        pushInstance('cone', color, composeMatrix(parent, pos, [r * 2, h, r * 2], rot), opts);
      },
      addSphere(parent, pos, r, color, scale = [1, 1, 1], opts = {}) {
        pushInstance('sphere', color, composeMatrix(parent, pos, [r * 2 * scale[0], r * 2 * scale[1], r * 2 * scale[2]], null), opts);
      },
      addOcta(parent, pos, scale, color, rot = null, opts = {}) {
        pushInstance('octa', color, composeMatrix(parent, pos, scale, rot), opts);
      },
      addTorus(parent, pos, r, color, rot = null, opts = {}) {
        pushInstance('torus', color, composeMatrix(parent, pos, [r * 2, r * 2, r * 2], rot), opts);
      },
      addArchWindows(parent, cx, cy, cz, w, h, d, rows, cols) {
        const startX = cx - w * 0.34;
        const stepX = cols > 1 ? (w * 0.68) / (cols - 1) : 0;
        const startY = cy - h * 0.22;
        const stepY = rows > 1 ? (h * 0.52) / (rows - 1) : 0;
        for (let r = 0; r < rows; r++) {
          const wy = rows === 1 ? cy : startY + r * stepY;
          for (let c = 0; c < cols; c++) {
            const wx = cols === 1 ? cx : startX + c * stepX;
            this.addBox(parent, [wx, wy, cz + d * 0.5 + 0.03], [0.34, 0.54, 0.08], PAL.warmGlow, null, winOpt);
            this.addSphere(parent, [wx, wy + 0.27, cz + d * 0.5 + 0.03], 0.17, PAL.warmGlow, [1, 0.75, 0.24], winOpt);
            this.addBox(parent, [wx, wy, cz - d * 0.5 - 0.03], [0.34, 0.54, 0.08], PAL.warmGlow, null, winOpt);
          }
        }
        // Corner stone pilasters
        const px = w * 0.48;
        const pz = d * 0.48;
        [[-px, -pz], [px, -pz], [-px, pz], [px, pz]].forEach(([x, z]) => {
          this.addBox(parent, [cx + x, cy, cz + z], [0.24, h + 0.12, 0.24], PAL.sandstoneDark);
        });
        // Warm arched entrance door + oil lanterns
        this.addBox(parent, [cx, cy - h * 0.5 + 0.42, cz + d * 0.5 + 0.04], [0.76, 0.84, 0.12], PAL.woodDark);
        this.addSphere(parent, [cx, cy - h * 0.5 + 0.84, cz + d * 0.5 + 0.04], 0.38, PAL.woodDark, [1, 0.75, 0.3]);
        this.addBox(parent, [cx, cy - h * 0.5 + 0.98, cz + d * 0.5 + 0.28], [1.15, 0.1, 0.48], PAL.sandstoneDark);
        [-0.68, 0.68].forEach((lx) => {
          this.addSphere(parent, [cx + lx, cy - h * 0.5 + 0.78, cz + d * 0.5 + 0.2], 0.11, PAL.gold, [1, 1, 1], lanternOpt);
        });
      },
      addOilLamp(parent, x, y, z, h = 1.65) {
        this.addCyl(parent, [x, y + h * 0.5, z], 0.06, 0.09, h, PAL.woodDark);
        this.addBox(parent, [x, y + h + 0.08, z], [0.22, 0.18, 0.22], PAL.gold, null, lanternOpt);
      },
      addOliveTree(parent, x, y, z, scale = 1.0) {
        this.addCyl(parent, [x, y + 0.65 * scale, z], 0.14 * scale, 0.22 * scale, 1.3 * scale, PAL.wood);
        this.addSphere(parent, [x, y + 1.45 * scale, z], 0.72 * scale, PAL.olive, [1.25, 0.78, 1.15]);
        this.addSphere(parent, [x + 0.38 * scale, y + 1.28 * scale, z - 0.2 * scale], 0.52 * scale, PAL.oliveDark, [1.1, 0.8, 1.1]);
      },
      addPalmTree(parent, x, y, z, scale = 1.0) {
        this.addCyl(parent, [x, y + 1.15 * scale, z], 0.11 * scale, 0.18 * scale, 2.3 * scale, PAL.wood);
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          this.addBox(
            parent,
            [x + Math.cos(ang) * 0.55 * scale, y + 2.25 * scale, z + Math.sin(ang) * 0.55 * scale],
            [1.15 * scale, 0.1 * scale, 0.34 * scale],
            PAL.palm,
            [0.25, -ang, -0.35]
          );
        }
      },
      addAmphoraCluster(parent, x, y, z) {
        [
          [0, 0, 0.24, 0.68, PAL.terracotta],
          [0.42, 0.16, 0.19, 0.52, PAL.ochre],
          [-0.36, 0.24, 0.16, 0.44, 0x9a4a35]
        ].forEach(([dx, dz, rad, h, col]) => {
          this.addSphere(parent, [x + dx, y + h * 0.42, z + dz], rad, col, [1, 1.35, 1]);
          this.addCyl(parent, [x + dx, y + h * 0.88, z + dz], rad * 0.42, rad * 0.52, h * 0.28, col);
        });
      },
      addStoneWell(parent, x, y, z) {
        this.addCyl(parent, [x, y + 0.38, z], 0.68, 0.76, 0.76, PAL.sandstoneDark);
        this.addCyl(parent, [x, y + 0.64, z], 0.52, 0.52, 0.08, 0x1e3a5f, null, { rough: 0.15, metal: 0.25 });
        this.addBox(parent, [x - 0.58, y + 1.1, z], [0.12, 1.4, 0.12], PAL.woodDark);
        this.addBox(parent, [x + 0.58, y + 1.1, z], [0.12, 1.4, 0.12], PAL.woodDark);
        this.addBox(parent, [x, y + 1.82, z], [1.45, 0.14, 0.42], PAL.wood);
        this.addCyl(parent, [x + 0.12, y + 1.18, z], 0.15, 0.12, 0.26, PAL.woodDark);
      },
      addMarketStall(parent, x, y, z, awningCol = PAL.crimson, rotY = 0) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        parent.add(g);
        [[-0.9, -0.5], [0.9, -0.5], [-0.9, 0.5], [0.9, 0.5]].forEach(([px, pz]) => {
          this.addBox(g, [px, 0.72, pz], [0.1, 1.44, 0.1], PAL.woodDark);
        });
        this.addBox(g, [0, 1.52, 0], [2.1, 0.12, 1.35], awningCol, [0.18, 0, 0]);
        this.addBox(g, [0, 1.56, 0.12], [1.9, 0.08, 0.35], PAL.sandstoneLight, [0.18, 0, 0]);
        this.addBox(g, [0, 0.42, 0.12], [1.7, 0.12, 0.68], PAL.wood);
        this.addSphere(g, [-0.45, 0.58, 0.12], 0.16, PAL.ochre, [1.1, 0.65, 1.1]);
        this.addSphere(g, [0.05, 0.58, 0.12], 0.16, PAL.olive, [1.1, 0.65, 1.1]);
        this.addSphere(g, [0.52, 0.58, 0.12], 0.16, PAL.terracotta, [1.1, 0.65, 1.1]);
      },
      addCampfireBrazier(parent, x, y, z) {
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          this.addSphere(parent, [x + Math.cos(ang) * 0.42, y + 0.12, z + Math.sin(ang) * 0.42], 0.14, PAL.sandstoneDark, [1.1, 0.75, 1.1]);
        }
        this.addBox(parent, [x, y + 0.14, z], [0.52, 0.09, 0.12], PAL.woodDark, [0, 0.5, 0.25]);
        this.addBox(parent, [x, y + 0.14, z], [0.52, 0.09, 0.12], PAL.woodDark, [0, -0.6, -0.22]);
        this.addCone(parent, [x, y + 0.36, z], 0.22, 0.46, PAL.amber, null, lanternOpt);
        this.addCone(parent, [x, y + 0.44, z], 0.12, 0.32, PAL.gold, null, lanternOpt);
      },
      addWoodenCart(parent, x, y, z, rotY = 0) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        parent.add(g);
        this.addBox(g, [0, 0.42, 0], [1.25, 0.34, 0.78], PAL.wood);
        [-0.44, 0.44].forEach((wz) => {
          this.addCyl(g, [0, 0.32, wz], 0.32, 0.32, 0.08, PAL.woodDark, [Math.PI / 2, 0, 0]);
        });
        this.addBox(g, [0.85, 0.38, -0.25], [0.65, 0.06, 0.06], PAL.woodDark, [0, 0, -0.15]);
        this.addBox(g, [0.85, 0.38, 0.25], [0.65, 0.06, 0.06], PAL.woodDark, [0, 0, -0.15]);
        this.addSphere(g, [-0.15, 0.66, 0], 0.26, PAL.straw, [1.4, 0.75, 1.0]);
      },
      addGrazingSheep(parent, x, y, z, rotY = 0) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        parent.add(g);
        this.addSphere(g, [0, 0.34, 0], 0.26, PAL.white, [1.3, 0.92, 0.92]);
        this.addSphere(g, [0.12, 0.38, 0.06], 0.2, PAL.sandstoneLight);
        this.addSphere(g, [0.34, 0.42, 0], 0.13, 0x2f2f2f, [1.15, 0.95, 0.9]);
        [[-0.14, -0.1], [-0.14, 0.1], [0.14, -0.1], [0.14, 0.1]].forEach(([lx, lz]) => {
          this.addCyl(g, [lx, 0.12, lz], 0.035, 0.035, 0.24, 0x2f2f2f);
        });
      },
      addCamel(parent, x, y, z, rotY = 0) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        parent.add(g);
        this.addSphere(g, [0, 0.88, 0], 0.42, 0xc99f68, [1.45, 0.95, 0.75]);
        this.addSphere(g, [0, 1.28, 0], 0.28, 0xc99f68, [0.95, 1.1, 0.78]);
        this.addBox(g, [0, 1.15, 0], [0.62, 0.28, 0.68], PAL.crimson);
        this.addBox(g, [0.58, 1.24, 0], [0.2, 0.65, 0.18], 0xc99f68, [0, 0, -0.42]);
        this.addSphere(g, [0.82, 1.56, 0], 0.17, 0xc99f68, [1.35, 0.9, 0.85]);
        [[-0.36, -0.16], [-0.36, 0.16], [0.36, -0.16], [0.36, 0.16]].forEach(([lx, lz]) => {
          this.addCyl(g, [lx, 0.38, lz], 0.05, 0.06, 0.76, 0xb58b54);
        });
      },
      addStoneBench(parent, x, y, z, rotY = 0) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        parent.add(g);
        this.addBox(g, [0, 0.28, 0], [1.15, 0.1, 0.38], PAL.sandstoneLight);
        this.addBox(g, [-0.42, 0.14, 0], [0.16, 0.24, 0.32], PAL.sandstoneDark);
        this.addBox(g, [0.42, 0.14, 0], [0.16, 0.24, 0.32], PAL.sandstoneDark);
      },
      addScrollLectern(parent, x, y, z) {
        this.addCyl(parent, [x, y + 0.45, z], 0.22, 0.28, 0.9, PAL.sandstoneDark);
        this.addBox(parent, [x, y + 0.96, z], [0.58, 0.1, 0.42], PAL.sandstoneLight, [0.22, 0, 0]);
        this.addCyl(parent, [x, y + 1.06, z], 0.08, 0.08, 0.46, PAL.gold, [0, 0, Math.PI / 2]);
      },
      flush() {
        buckets.forEach(({ geo, mat, matrices }) => {
          const im = new THREE.InstancedMesh(geo, mat, matrices.length);
          im.castShadow = true;
          im.receiveShadow = true;
          matrices.forEach((m, idx) => im.setMatrixAt(idx, m));
          im.instanceMatrix.needsUpdate = true;
          topGroup.add(im);
        });
      }
    };
  }

  /* ------------------------------------------------------------------------
     2. Procedural Bethlehem Ground Texture & Building Models
     ------------------------------------------------------------------------ */
  function makeStoneGroundTexture(tintHex, isCenter) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isCenter ? '#e6d1a8' : '#dfd2b5';
    ctx.fillRect(0, 0, 256, 256);

    // Warm stone flagstone blocks
    ctx.strokeStyle = 'rgba(130, 102, 66, 0.22)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 256; y += 32) {
      const offset = (y / 32) % 2 === 0 ? 0 : 24;
      for (let x = -24; x < 256; x += 48) {
        ctx.fillStyle = ((x + y) % 64 === 0) ? 'rgba(255, 248, 232, 0.22)' : 'rgba(176, 148, 108, 0.14)';
        ctx.fillRect(x + offset + 1, y + 1, 46, 30);
        ctx.strokeRect(x + offset, y, 48, 32);
      }
    }

    // Subtle colored border glow
    const grad = ctx.createRadialGradient(128, 128, 30, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 240, 200, 0.16)');
    grad.addColorStop(1, tintHex + '24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function buildBethlehemBuilding(kit, parent, b) {
    const P = kit.PAL;
    const wingEntries = [];
    let roofHeight = 3.6;

    switch (b.style) {
      case 'sanctuary-dome': {
        kit.addBox(parent, [0, 1.35, 0], [3.2, 2.7, 2.8], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.35, 0, 3.2, 2.7, 2.8, 2, 3);
        kit.addCyl(parent, [0, 3.05, 0], 1.15, 1.25, 0.7, P.sandstoneDark);
        kit.addSphere(parent, [0, 3.4, 0], 1.15, P.gold, [1, 0.85, 1]);
        roofHeight = 4.65;
        break;
      }
      case 'chaplain-arch': {
        kit.addBox(parent, [0, 1.45, 0], [2.9, 2.9, 2.7], P.sandstone);
        kit.addArchWindows(parent, 0, 1.45, 0, 2.9, 2.9, 2.7, 2, 2);
        kit.addBox(parent, [0, 3.2, 0], [1.1, 1.3, 1.1], P.sandstoneLight);
        kit.addCone(parent, [0, 4.35, 0], 0.75, 1.2, P.terracotta);
        roofHeight = 5.1;
        break;
      }
      case 'palace-stone': {
        kit.addBox(parent, [0, 1.3, 0], [3.4, 2.6, 2.6], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.3, 0, 3.4, 2.6, 2.6, 2, 3);
        kit.addBox(parent, [0, 2.85, 0], [2.2, 0.7, 1.8], P.sandstone);
        kit.addSphere(parent, [0, 3.35, 0], 0.82, P.ochre, [1, 0.75, 1]);
        roofHeight = 4.2;
        break;
      }
      case 'scroll-hall': {
        kit.addBox(parent, [0, 1.3, 0], [3.5, 2.6, 2.7], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.3, 0, 3.5, 2.6, 2.7, 2, 3);
        kit.addBox(parent, [-1.4, 2.85, 0], [0.8, 0.65, 2.5], P.terracotta);
        kit.addBox(parent, [1.4, 2.85, 0], [0.8, 0.65, 2.5], P.terracotta);
        kit.addSphere(parent, [0, 2.9, 0], 0.9, P.sandstoneDark, [1.1, 0.7, 1.1]);
        roofHeight = 3.85;
        break;
      }
      case 'courtyard-inn': {
        kit.addBox(parent, [-0.85, 1.25, 0], [1.8, 2.5, 2.8], P.sandstone);
        kit.addBox(parent, [0.85, 1.25, 0], [1.8, 2.5, 2.8], P.sandstoneLight);
        kit.addBox(parent, [0, 2.25, -0.7], [1.2, 0.9, 1.2], P.ochre);
        kit.addArchWindows(parent, 0, 1.25, 0, 3.4, 2.5, 2.8, 2, 3);
        kit.addOilLamp(parent, -1.9, 0, 1.5);
        kit.addOilLamp(parent, 1.9, 0, 1.5);
        roofHeight = 3.3;
        break;
      }
      case 'workshop-stone': {
        kit.addBox(parent, [0, 1.2, 0], [3.2, 2.4, 2.6], P.sandstoneDark);
        kit.addArchWindows(parent, 0, 1.2, 0, 3.2, 2.4, 2.6, 1, 3);
        kit.addBox(parent, [0, 2.55, 0], [3.4, 0.3, 2.8], P.wood);
        kit.addCyl(parent, [1.2, 3.1, -0.6], 0.35, 0.45, 0.9, P.terracotta);
        roofHeight = 3.6;
        break;
      }
      case 'olive-cistern': {
        kit.addBox(parent, [0, 1.1, 0], [3.0, 2.2, 2.5], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.1, 0, 3.0, 2.2, 2.5, 1, 2);
        kit.addCyl(parent, [1.8, 0.45, 0.4], 0.8, 0.9, 0.9, P.sandstoneDark);
        kit.addOliveTree(parent, -1.8, 0, 0.8, 0.95);
        roofHeight = 3.0;
        break;
      }
      case 'observatory-tower': {
        kit.addBox(parent, [0, 1.2, 0], [3.2, 2.4, 2.8], P.sandstone);
        kit.addArchWindows(parent, 0, 1.2, 0, 3.2, 2.4, 2.8, 2, 2);
        kit.addCyl(parent, [0, 3.0, 0], 1.1, 1.25, 1.4, P.sandstoneLight);
        kit.addSphere(parent, [0, 3.8, 0], 1.1, P.royalBlue, [1, 0.85, 1]);
        kit.addTorus(parent, [0, 4.95, 0], 0.55, P.gold, [0.4, 0.5, 0]);
        roofHeight = 5.4;
        break;
      }
      case 'caravan-gate': {
        kit.addBox(parent, [-1.2, 1.5, 0], [1.1, 3.0, 2.4], P.sandstone);
        kit.addBox(parent, [1.2, 1.5, 0], [1.1, 3.0, 2.4], P.sandstone);
        kit.addBox(parent, [0, 2.55, 0], [3.6, 0.9, 2.2], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.35, 0, 3.4, 2.7, 2.2, 1, 3);
        kit.addPalmTree(parent, -2.1, 0, 1.2, 0.9);
        kit.addPalmTree(parent, 2.1, 0, 1.2, 0.9);
        roofHeight = 3.6;
        break;
      }
      case 'library-steps': {
        kit.addBox(parent, [0, 1.0, 0], [3.6, 2.0, 3.0], P.sandstoneLight);
        kit.addBox(parent, [0, 2.35, 0], [2.7, 0.9, 2.2], P.sandstone);
        kit.addBox(parent, [0, 3.1, 0], [1.7, 0.7, 1.4], P.terracotta);
        kit.addArchWindows(parent, 0, 1.0, 0, 3.6, 2.0, 3.0, 1, 3);
        roofHeight = 3.9;
        break;
      }
      case 'colonnade-west':
      case 'colonnade-east':
      case 'treasury-vault': {
        const mainCol = b.style === 'treasury-vault' ? P.ochre : P.sandstoneLight;
        kit.addBox(parent, [0, 1.25, 0], [3.0, 2.5, 2.5], P.sandstone);
        kit.addArchWindows(parent, 0, 1.25, 0, 3.0, 2.5, 2.5, 2, 2);
        kit.addSphere(parent, [0, 2.65, 0], 0.95, mainCol, [1, 0.65, 1]);
        roofHeight = 3.65;
        break;
      }
      case 'holistic-rotunda': {
        kit.addCyl(parent, [0, 1.35, 0], 2.1, 2.35, 2.7, P.sandstoneLight);
        kit.addSphere(parent, [0, 2.85, 0], 1.9, P.terracotta, [1, 0.78, 1]);
        kit.addCyl(parent, [0, 4.45, 0], 0.35, 0.48, 1.1, P.gold, null, kit.lanternOpt);
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          kit.addCyl(parent, [Math.cos(ang) * 2.45, 1.2, Math.sin(ang) * 2.45], 0.18, 0.22, 2.4, P.sandstoneDark);
        }
        roofHeight = 5.35;
        break;
      }
      case 'college-med-complex': {
        // Central Medical Belltower + 4 Radiating Wing Pavilions for 4 Departments
        kit.addBox(parent, [0, 1.85, 0], [3.6, 3.7, 3.6], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.85, 0, 3.6, 3.7, 3.6, 2, 2);
        kit.addCyl(parent, [0, 4.35, 0], 1.2, 1.35, 1.4, P.sandstone);
        kit.addSphere(parent, [0, 5.15, 0], 1.2, P.crimson, [1, 0.85, 1]);
        roofHeight = 6.35;

        (b.departments || []).forEach((dept) => {
          const [wx, wz] = dept.wingOffset;
          const wg = new THREE.Group();
          wg.position.set(wx, 0, wz);
          parent.add(wg);
          // Connecting arcade corridor to central tower
          kit.addBox(parent, [wx * 0.5, 0.95, wz * 0.5], [Math.max(1.2, Math.abs(wx) * 0.85), 1.7, Math.max(1.2, Math.abs(wz) * 0.85)], P.sandstoneDark);
          // Wing pavilion
          kit.addBox(wg, [0, 1.15, 0], [2.4, 2.3, 2.2], P.sandstone);
          kit.addArchWindows(wg, 0, 1.15, 0, 2.4, 2.3, 2.2, 1, 2);
          kit.addSphere(wg, [0, 2.45, 0], 0.85, parseInt(dept.color.replace('#', '0x'), 16), [1, 0.72, 1]);
          wingEntries.push({ dept, group: wg, height: 3.3 });
        });
        break;
      }
      case 'college-nursing-complex': {
        // Double-story Sanctuary + Nightingale Lantern Wing Pavilion
        kit.addBox(parent, [-0.8, 1.65, 0], [3.4, 3.3, 3.0], P.white);
        kit.addArchWindows(parent, [-0.8, 1.65, 0], 3.4, 3.3, 3.0, 2, 3);
        kit.addSphere(parent, [-0.8, 3.45, 0], 1.15, P.crimson, [1, 0.8, 1]);
        roofHeight = 4.65;

        (b.departments || []).forEach((dept) => {
          const [wx, wz] = dept.wingOffset;
          const wg = new THREE.Group();
          wg.position.set(wx, 0, wz);
          parent.add(wg);
          kit.addBox(parent, [wx * 0.4, 0.95, wz * 0.4], [2.0, 1.7, 1.4], P.sandstoneLight);
          kit.addBox(wg, [0, 1.2, 0], [2.5, 2.4, 2.3], P.sandstoneLight);
          kit.addArchWindows(wg, 0, 1.2, 0, 2.5, 2.4, 2.3, 1, 2);
          kit.addCyl(wg, [0, 2.85, 0], 0.45, 0.55, 0.9, P.gold, null, kit.lanternOpt);
          wingEntries.push({ dept, group: wg, height: 3.6 });
        });
        break;
      }
      case 'college-health-complex': {
        // Main Hall + 3 Greenhouse Terrace Wings
        kit.addBox(parent, [0, 1.7, -0.4], [3.5, 3.4, 3.0], P.sandstoneLight);
        kit.addArchWindows(parent, 0, 1.7, -0.4, 3.5, 3.4, 3.0, 2, 3);
        kit.addSphere(parent, [0, 3.55, -0.4], 1.2, P.olive, [1.1, 0.78, 1.1]);
        roofHeight = 4.75;

        (b.departments || []).forEach((dept) => {
          const [wx, wz] = dept.wingOffset;
          const wg = new THREE.Group();
          wg.position.set(wx, 0, wz);
          parent.add(wg);
          kit.addBox(parent, [wx * 0.45, 0.85, wz * 0.45], [1.4, 1.5, 1.4], P.sandstoneDark);
          kit.addBox(wg, [0, 1.05, 0], [2.4, 2.1, 2.1], P.sandstone);
          kit.addArchWindows(wg, 0, 1.05, 0, 2.4, 2.1, 2.1, 1, 2);
          kit.addBox(wg, [0, 2.25, 0], [2.0, 0.55, 1.8], parseInt(dept.color.replace('#', '0x'), 16), null, { opacity: 0.85 });
          wingEntries.push({ dept, group: wg, height: 2.9 });
        });
        break;
      }
      default: {
        kit.addBox(parent, [0, 1.25, 0], [3.0, 2.5, 2.5], P.sandstone);
        kit.addArchWindows(parent, 0, 1.25, 0, 3.0, 2.5, 2.5, 2, 2);
      }
    }

    return { roofHeight, wingEntries };
  }

  /* ------------------------------------------------------------------------
     3. Nativity Manger Scene on Island 1 (依據背景.docx)
     ------------------------------------------------------------------------ */
  function buildNativityManger(scene, kit, island1Group) {
    const P = kit.PAL;
    const mangerGroup = new THREE.Group();
    mangerGroup.name = 'NativityManger';
    mangerGroup.position.set(0, 0.25, 0);
    island1Group.add(mangerGroup);

    // Circular stone sanctuary platform
    kit.addCyl(mangerGroup, [0, 0.12, 0], 3.4, 3.7, 0.24, P.sandstoneDark);

    // Humble timber stable shelter
    [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.1], [1.6, 1.1]].forEach(([px, pz]) => {
      kit.addBox(mangerGroup, [px, 1.15, pz], [0.22, 2.1, 0.22], P.woodDark);
    });
    kit.addBox(mangerGroup, [0, 2.25, -0.05], [3.8, 0.22, 2.9], P.straw, [0.16, 0, 0]);
    kit.addBox(mangerGroup, [0, 1.05, -1.35], [3.3, 1.85, 0.16], P.wood);

    // Hay bales
    kit.addBox(mangerGroup, [-1.15, 0.45, -0.8], [0.75, 0.45, 0.55], P.straw);
    kit.addBox(mangerGroup, [1.15, 0.45, -0.8], [0.75, 0.45, 0.55], P.straw);

    // Glowing Wooden Manger & Detailed Swaddled Baby Jesus with Halo
    [[-0.36, -0.22], [0.36, 0.22]].forEach(([lx, lz], i) => {
      const xLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.08), new THREE.MeshStandardMaterial({ color: P.woodDark }));
      xLeg1.position.set(lx * 0.9, 0.27, 0.1);
      xLeg1.rotation.x = 0.52;
      const xLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.08), new THREE.MeshStandardMaterial({ color: P.woodDark }));
      xLeg2.position.set(lx * 0.9, 0.27, 0.1);
      xLeg2.rotation.x = -0.52;
      mangerGroup.add(xLeg1, xLeg2);
    });
    kit.addBox(mangerGroup, [0, 0.54, 0.1], [0.96, 0.34, 0.58], P.woodDark);
    kit.addBox(mangerGroup, [0, 0.72, 0.1], [0.80, 0.18, 0.44], P.straw);

    const jesusGroup = new THREE.Group();
    jesusGroup.name = 'BabyJesus';
    jesusGroup.position.set(0, 0.84, 0.1);
    const swaddleMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, emissive: 0xffd578, emissiveIntensity: 0.65, roughness: 0.6 });
    const bandMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf5c451, emissiveIntensity: 0.35 });
    const babyBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.38, 6, 12), swaddleMat);
    babyBody.rotation.z = Math.PI / 2;
    jesusGroup.add(babyBody);
    [-0.08, 0.06, 0.18].forEach((bx) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.018, 6, 14), bandMat);
      band.position.x = bx;
      band.rotation.y = Math.PI / 2;
      band.rotation.x = 0.25;
      jesusGroup.add(band);
    });
    const babyHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfde4c2, emissive: 0xffd578, emissiveIntensity: 0.22 })
    );
    babyHead.position.set(-0.24, 0.05, 0);
    const babyEyeMat = new THREE.MeshBasicMaterial({ color: 0x3b2f2f });
    [-0.045, 0.045].forEach((ez) => {
      const bEye = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.01, 0.03), babyEyeMat);
      bEye.position.set(-0.28, 0.16, ez);
      jesusGroup.add(bEye);
    });
    const babyHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.19, 0.026, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf5c451, emissiveIntensity: 1.5 })
    );
    babyHalo.position.set(-0.27, 0.1, 0);
    babyHalo.rotation.y = Math.PI / 2;
    jesusGroup.add(babyHead, babyHalo);
    mangerGroup.add(jesusGroup);

    const jesusHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 1.35, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    jesusHit.position.set(0, 0.88, 0.1);
    jesusHit.userData = { storyKey: 'jesus' };
    mangerGroup.add(jesusHit);

    // Warm Manger Light
    const mangerLight = new THREE.PointLight(0xffcf6b, 3.6, 18, 1.5);
    mangerLight.position.set(0, 1.9, 0.35);
    mangerGroup.add(mangerLight);

    // Detailed Mary (Graceful Feminine Gown, Fitted Waist, Flowing Blue Mantle, Braided Hair, White Veil & Rosy Cheeks)
    const maryG = new THREE.Group();
    maryG.name = 'Mary';
    maryG.position.set(-0.92, 0.24, 0.24);
    maryG.rotation.y = 1.05;
    const marySkinMat = new THREE.MeshStandardMaterial({ color: 0xfde6c8, roughness: 0.68 });
    const maryGownMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
    const maryBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65, side: THREE.DoubleSide });
    const maryHairMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.85 });
    const maryVeilMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.72, side: THREE.DoubleSide });
    const maryGoldMat = new THREE.MeshStandardMaterial({ color: 0xf5c451, emissive: 0xf59e0b, emissiveIntensity: 0.35, metalness: 0.5 });

    // Flared skirt -> slender waist -> feminine bodice
    const marySkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.40, 0.54, 14), maryGownMat);
    marySkirt.position.y = 0.27;
    marySkirt.castShadow = true;
    const marySash = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.026, 8, 18), maryGoldMat);
    marySash.rotation.x = Math.PI / 2;
    marySash.position.y = 0.54;
    const maryBodice = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.16, 0.32, 14), maryGownMat);
    maryBodice.position.y = 0.70;
    const maryBust = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), maryGownMat);
    maryBust.scale.set(1.08, 0.78, 0.92);
    maryBust.position.set(0, 0.73, 0.075);

    // Sweeping Royal Blue Mantle (open front so slender gown & waist show)
    const maryMantle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.205, 0.43, 0.84, 16, 1, false, Math.PI * 0.24, Math.PI * 1.52),
      maryBlueMat
    );
    maryMantle.position.y = 0.44;
    maryMantle.rotation.y = Math.PI * 0.0;
    maryMantle.castShadow = true;
    const maryShawl = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.055, 8, 16, Math.PI * 1.35), maryBlueMat);
    maryShawl.rotation.set(Math.PI / 2 - 0.18, 0, -Math.PI * 0.18);
    maryShawl.position.set(0, 0.83, -0.02);

    // Neck, Head, Rosy Cheeks, Eyelashes & Hair Locks
    const maryNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.078, 0.12, 10), marySkinMat);
    maryNeck.position.y = 0.89;
    const maryHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 14), marySkinMat);
    maryHead.position.y = 1.03;
    const maryEyeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf4978e, transparent: true, opacity: 0.7 });
    [-0.058, 0.058].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), maryEyeMat);
      eye.position.set(ex, 1.045, 0.152);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), cheekMat);
      cheek.scale.set(1.15, 0.7, 0.45);
      cheek.position.set(ex * 1.45, 0.99, 0.145);
      const hairSide = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 6, 8), maryHairMat);
      hairSide.position.set(ex * 2.25, 0.95, 0.03);
      hairSide.rotation.z = ex < 0 ? -0.14 : 0.14;
      maryG.add(eye, cheek, hairSide);
    });
    const maryLip = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.015, 0.02), new THREE.MeshBasicMaterial({ color: 0xdb7070 }));
    maryLip.position.set(0, 0.955, 0.158);

    // Flowing White Veil + Delicate Gold Circlet
    const maryVeilTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.68),
      maryVeilMat
    );
    maryVeilTop.position.set(0, 1.05, -0.025);
    maryVeilTop.rotation.x = -0.25;
    const maryVeilBack = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.46, 12, 1, true, Math.PI * 0.55, Math.PI * 0.9), maryVeilMat);
    maryVeilBack.position.set(0, 0.85, -0.05);
    const maryCirclet = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.014, 6, 18), maryGoldMat);
    maryCirclet.rotation.x = Math.PI / 2 - 0.18;
    maryCirclet.position.set(0, 1.13, 0.01);

    // Gentle Prayer Arms & Folded Hands
    [-1, 1].forEach((side) => {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.062, 0.28, 8), maryBlueMat);
      sleeve.position.set(side * 0.15, 0.72, 0.13);
      sleeve.rotation.set(0.85, 0, side * -0.48);
      maryG.add(sleeve);
    });
    const maryHands = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), marySkinMat);
    maryHands.scale.set(0.95, 1.25, 0.85);
    maryHands.position.set(0, 0.69, 0.24);
    maryHands.rotation.x = -0.35;

    maryG.add(
      marySkirt, marySash, maryBodice, maryBust, maryMantle, maryShawl,
      maryNeck, maryHead, maryLip, maryVeilTop, maryVeilBack, maryCirclet, maryHands
    );
    mangerGroup.add(maryG);

    const maryHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.52, 1.68, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    maryHit.position.set(-0.92, 0.88, 0.24);
    maryHit.userData = { storyKey: 'mary' };
    mangerGroup.add(maryHit);

    // Detailed Joseph (Broad-Shouldered Carpenter Tunic, Terracotta Cloak, Beard, Keffiyeh, Tool Pouch & Lantern Staff)
    const josephG = new THREE.Group();
    josephG.name = 'Joseph';
    josephG.position.set(0.94, 0.24, 0.24);
    josephG.rotation.y = -1.05;
    const jSkinMat = new THREE.MeshStandardMaterial({ color: 0xf7d7b0, roughness: 0.7 });
    const jTunicMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2b, roughness: 0.78 });
    const jCloakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8, side: THREE.DoubleSide });
    const jBeardMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.88 });
    const jWrapMat = new THREE.MeshStandardMaterial({ color: 0xe5d3b3, roughness: 0.82 });

    const jTunic = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.36, 0.96, 12), jTunicMat);
    jTunic.position.y = 0.48;
    jTunic.castShadow = true;
    const jCloak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.38, 0.86, 14, 1, true, Math.PI * 0.25, Math.PI * 1.5),
      jCloakMat
    );
    jCloak.position.y = 0.50;
    const jBelt = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.036, 8, 16), new THREE.MeshStandardMaterial({ color: 0x3f2716 }));
    jBelt.rotation.x = Math.PI / 2;
    jBelt.position.y = 0.54;
    const jPouch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.08), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    jPouch.position.set(0.24, 0.48, 0.08);
    const jScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 }));
    jScroll.rotation.z = 0.35;
    jScroll.position.set(0.25, 0.57, 0.08);

    const jHead = new THREE.Mesh(new THREE.SphereGeometry(0.195, 14, 14), jSkinMat);
    jHead.position.y = 1.09;
    const jEyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
    [-0.065, 0.065].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), jEyeMat);
      eye.position.set(ex, 1.11, 0.172);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.02), jBeardMat);
      brow.position.set(ex, 1.148, 0.175);
      josephG.add(eye, brow);
    });
    const jBeard = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.24, 10), jBeardMat);
    jBeard.rotation.x = Math.PI;
    jBeard.position.set(0, 0.96, 0.12);
    const jStache = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.05), jBeardMat);
    jStache.position.set(0, 1.04, 0.178);

    const jWrap = new THREE.Mesh(new THREE.SphereGeometry(0.218, 12, 12), jWrapMat);
    jWrap.scale.set(1.04, 1.06, 1.08);
    jWrap.position.set(0, 1.13, -0.04);
    const jWrapTail = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.25, 0.32, 10, 1, true, Math.PI * 0.55, Math.PI * 0.9), jWrapMat);
    jWrapTail.position.set(0, 0.94, -0.04);
    const jAgal = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.032, 6, 18), new THREE.MeshStandardMaterial({ color: 0x262626 }));
    jAgal.rotation.x = Math.PI / 2;
    jAgal.position.y = 1.22;

    // Lantern Staff & Iron Frame
    kit.addCyl(josephG, [-0.36, 0.76, 0.12], 0.03, 0.035, 1.52, P.woodDark);
    kit.addBox(josephG, [-0.36, 1.38, 0.24], [0.14, 0.18, 0.14], P.gold, null, kit.lanternOpt);
    kit.addCyl(josephG, [-0.36, 1.50, 0.18], 0.02, 0.08, 0.06, P.woodDark);

    josephG.add(
      jTunic, jCloak, jBelt, jPouch, jScroll,
      jHead, jBeard, jStache, jWrap, jWrapTail, jAgal
    );
    mangerGroup.add(josephG);

    const josephHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.52, 1.78, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    josephHit.position.set(0.94, 0.92, 0.24);
    josephHit.userData = { storyKey: 'joseph' };
    mangerGroup.add(josephHit);

    // Fluffy Sheep & Detailed Donkey
    kit.addGrazingSheep(mangerGroup, -1.9, 0.24, 0.85, 0.5);
    kit.addGrazingSheep(mangerGroup, 1.95, 0.24, 0.75, -2.4);
    kit.addSphere(mangerGroup, [1.32, 0.68, -0.62], 0.34, 0x7c746c, [1.45, 0.95, 0.8]);
    kit.addBox(mangerGroup, [0.95, 0.96, -0.62], [0.36, 0.28, 0.24], 0x7c746c, [0, 0, -0.25]);
    kit.addBox(mangerGroup, [1.02, 1.16, -0.7], [0.07, 0.24, 0.07], 0x6b635c, [0, 0, -0.2]);
    kit.addBox(mangerGroup, [1.02, 1.16, -0.54], [0.07, 0.24, 0.07], 0x6b635c, [0, 0, -0.2]);
    [[1.02, -0.76], [1.02, -0.48], [1.62, -0.76], [1.62, -0.48]].forEach(([dx, dz]) => {
      kit.addCyl(mangerGroup, [dx, 0.38, dz], 0.045, 0.045, 0.48, 0x5c554e);
    });

    // High Star of Bethlehem & Light Beam
    const starMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffe484,
        emissive: 0xffc642,
        emissiveIntensity: 1.8,
        roughness: 0.15,
        metalness: 0.6
      })
    );
    starMesh.position.set(0, 11.8, 0);
    mangerGroup.add(starMesh);

    const beamMesh = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 11.5, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.11,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    beamMesh.position.set(0, 6.0, 0);
    mangerGroup.add(beamMesh);

    // Raycast Hitbox for Manger Story (elevated so Mary/Joseph/Jesus hitboxes take priority below)
    const mangerHit = new THREE.Mesh(
      new THREE.CylinderGeometry(2.9, 2.9, 2.8, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    mangerHit.position.set(0, 3.4, 0);
    mangerHit.userData = { storyKey: 'manger' };
    mangerGroup.add(mangerHit);

    return {
      mangerGroup,
      starMesh,
      beamMesh,
      mangerLight,
      mangerHit,
      jesusGroup,
      jesusHit,
      maryGroup: maryG,
      maryHit,
      josephGroup: josephG,
      josephHit,
      worldPos: new THREE.Vector3(0, 1.8, 0)
    };
  }

  /* ------------------------------------------------------------------------
     4. 12-Island Bethlehem Cross World Builder & Period Decor
     ------------------------------------------------------------------------ */
  function decorateIslandByNumber(kit, ig, isl) {
    const P = kit.PAL;
    const y = 0.22;
    switch (isl.number) {
      case 1:
        kit.addCampfireBrazier(ig, 5.4, y, 5.0);
        kit.addGrazingSheep(ig, 6.7, y, 4.4, -2.2);
        kit.addGrazingSheep(ig, 4.4, y, 6.6, 0.8);
        kit.addAmphoraCluster(ig, 7.6, y, -2.8);
        kit.addStoneBench(ig, -7.8, y, 2.2, Math.PI / 2);
        kit.addPalmTree(ig, 7.8, y, 7.2, 0.92);
        break;
      case 2:
        kit.addStoneWell(ig, -4.6, y, 3.8);
        kit.addScrollLectern(ig, 4.2, y, 3.6);
        kit.addAmphoraCluster(ig, 5.0, y, -3.6);
        kit.addStoneBench(ig, -4.5, y, -3.5, 0.3);
        break;
      case 3:
        kit.addMarketStall(ig, 4.6, y, 3.6, P.ochre, -0.5);
        kit.addCampfireBrazier(ig, -4.4, y, 3.8);
        kit.addStoneBench(ig, -5.8, y, 3.4, 0.7);
        kit.addAmphoraCluster(ig, -4.4, y, -3.8);
        break;
      case 4:
        kit.addWoodenCart(ig, 3.8, y, -3.8, 0.4);
        kit.addStoneWell(ig, 4.4, y, 3.8);
        kit.addCampfireBrazier(ig, 2.2, y, 4.8);
        kit.addAmphoraCluster(ig, -5.4, y, 0.2);
        break;
      case 5:
        kit.addCamel(ig, -4.2, y, -3.6, 0.5);
        kit.addCampfireBrazier(ig, -4.6, y, 3.4);
        kit.addScrollLectern(ig, -2.6, y, 4.6);
        kit.addPalmTree(ig, 5.2, y, -4.2, 0.95);
        break;
      case 6:
        kit.addMarketStall(ig, -4.6, y, 3.2, P.royalBlue, 0.55);
        kit.addCamel(ig, 4.6, y, 3.4, -2.5);
        kit.addAmphoraCluster(ig, 5.4, y, -3.2);
        break;
      case 7:
        kit.addScrollLectern(ig, 4.2, y, -3.6);
        kit.addScrollLectern(ig, 4.2, y, 3.6);
        kit.addAmphoraCluster(ig, 5.2, y, -1.8);
        kit.addStoneBench(ig, 2.6, y, 4.8, 0);
        break;
      case 8:
        kit.addMarketStall(ig, -4.4, y, 3.4, P.crimson, 0.4);
        kit.addWoodenCart(ig, -6.2, y, 2.2, 1.2);
        kit.addAmphoraCluster(ig, 2.2, y, -5.6);
        kit.addCampfireBrazier(ig, -2.2, y, 5.2);
        break;
      case 9:
        kit.addStoneWell(ig, -7.2, y, 0.4);
        kit.addAmphoraCluster(ig, 7.2, y, -0.8);
        kit.addStoneBench(ig, 0.2, y, -7.2, 0);
        kit.addPalmTree(ig, -7.4, y, -6.4, 0.9);
        break;
      case 10:
        kit.addCampfireBrazier(ig, -5.8, y, 3.6);
        kit.addGrazingSheep(ig, -4.6, y, 4.8, 0.6);
        kit.addStoneWell(ig, -5.6, y, -3.6);
        kit.addStoneBench(ig, 4.6, y, -5.2, -0.5);
        break;
      case 11:
        kit.addMarketStall(ig, -6.6, y, 3.6, P.olive, 0.65);
        kit.addGrazingSheep(ig, 6.4, y, 3.8, -2.2);
        kit.addAmphoraCluster(ig, 6.8, y, -5.6);
        kit.addStoneBench(ig, -6.4, y, -5.8, 0.4);
        break;
      case 12:
        kit.addCampfireBrazier(ig, -4.8, y, -3.6);
        kit.addCampfireBrazier(ig, 4.8, y, -3.6);
        kit.addPalmTree(ig, -5.4, y, 4.2, 1.05);
        kit.addPalmTree(ig, 5.4, y, 4.2, 1.05);
        kit.addStoneBench(ig, -4.6, y, 1.6, Math.PI / 2);
        kit.addStoneBench(ig, 4.6, y, 1.6, Math.PI / 2);
        break;
      default:
        break;
    }
  }

  function buildCrossWorld(scene, kit) {
    const worldGroup = new THREE.Group();
    worldGroup.name = 'BethlehemCrossWorld';
    scene.add(worldGroup);

    const islandMap = new Map();
    const buildingMap = new Map();
    const unitMetaMap = new Map();
    const pickables = [];

    DATA.islands.forEach((isl) => {
      const wx = isl.gx * GRID_STEP;
      const wz = isl.gz * GRID_STEP;
      const ig = new THREE.Group();
      ig.position.set(wx, 0, wz);
      ig.userData = { island: isl };
      worldGroup.add(ig);

      const r = isl.radius || 9.6;
      const tex = makeStoneGroundTexture(isl.color, isl.isCenter);

      // Octagonal Stone Island Base (rotated PI/8 so N/S/E/W faces are straight)
      const topGeo = new THREE.CylinderGeometry(r, r * 1.07, 1.8, 8);
      topGeo.rotateY(Math.PI / 8);
      const topMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.85,
        metalness: 0.04
      });
      const baseMesh = new THREE.Mesh(topGeo, topMat);
      baseMesh.position.y = -0.7;
      baseMesh.receiveShadow = true;
      baseMesh.castShadow = true;
      ig.add(baseMesh);

      // Lower rocky cliff skirt
      const cliffGeo = new THREE.CylinderGeometry(r * 1.06, r * 1.18, 1.4, 8);
      cliffGeo.rotateY(Math.PI / 8);
      const cliffMesh = new THREE.Mesh(
        cliffGeo,
        new THREE.MeshStandardMaterial({ color: 0x8d7254, roughness: 0.94 })
      );
      cliffMesh.position.y = -2.1;
      cliffMesh.receiveShadow = true;
      ig.add(cliffMesh);

      // Stone Perimeter Curb & Crosswalk Roads
      const apothem = r * Math.cos(Math.PI / 8);
      kit.addBox(ig, [0, 0.21, 0], [apothem * 1.9, 0.06, 1.75], PAL.limestone);
      kit.addBox(ig, [0, 0.21, 0], [1.75, 0.06, apothem * 1.9], PAL.limestone);

      // Decorative Olive & Palm Trees + Corner Oil Lamps + Period Props
      const lampDist = apothem * 0.78;
      [[-lampDist, -lampDist], [lampDist, -lampDist], [-lampDist, lampDist], [lampDist, lampDist]].forEach(([lx, lz], i) => {
        kit.addOilLamp(ig, lx * 0.65, 0.2, lz * 0.65, 1.45);
        if (!isl.isCenter && i % 2 === 0) {
          kit.addOliveTree(ig, lx * 0.82, 0.2, lz * 0.82, 0.9);
        }
      });
      decorateIslandByNumber(kit, ig, isl);

      // Island Blessing Progress Perimeter Ring
      const pRingMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(isl.color),
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide
      });
      const pRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.96, r * 1.03, 32), pRingMat);
      pRing.rotation.x = -Math.PI / 2;
      pRing.position.y = 0.24;
      ig.add(pRing);

      // Build Units on this Island
      isl.buildings.forEach((b) => {
        const bx = b.pos[0];
        const bz = b.pos[1];
        const bg = new THREE.Group();
        bg.position.set(bx, 0.22, bz);
        bg.rotation.y = b.rotY || 0;
        bg.userData = { building: b, island: isl };
        ig.add(bg);

        const { roofHeight, wingEntries } = buildBethlehemBuilding(kit, bg, b);

        // Selection Highlight Ring
        const sRingMat = new THREE.MeshBasicMaterial({
          color: 0xf5c451,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide
        });
        const sRing = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.8, 28), sRingMat);
        sRing.rotation.x = -Math.PI / 2;
        sRing.position.y = 0.05;
        bg.add(sRing);

        // Rooftop Christmas Star Beacon (glows brighter as blessings increase)
        const starMat = new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.35,
          roughness: 0.2,
          metalness: 0.5
        });
        const starBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), starMat);
        starBeacon.position.set(0, roofHeight + 0.55, 0);
        bg.add(starBeacon);

        // Raycast Hitbox (College towers use separate center + per-wing hitboxes for direct dept picking)
        const hitGeo = new THREE.BoxGeometry(4.2, roofHeight + 1.2, 3.8);
        const hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
        hitMesh.position.y = (roofHeight + 1.2) * 0.5;
        hitMesh.userData = { building: b, island: isl, deptId: null, group: bg };
        bg.add(hitMesh);
        pickables.push(hitMesh);

        // Register First-Level Unit Metadata
        const worldPos = new THREE.Vector3(wx + bx, 0.22, wz + bz);
        unitMetaMap.set(b.id, {
          targetUnitId: b.id,
          islandId: isl.id,
          parentBuildingId: b.id,
          isDept: false,
          name: b.name,
          worldPos: worldPos.clone(),
          starPos: new THREE.Vector3(wx + bx, roofHeight + 0.8, wz + bz)
        });

        // Register College Wing Halos, Wing Hitboxes & Second-Level Department Metadata
        const wingMap = new Map();
        wingEntries.forEach(({ dept, group, height }) => {
          const wRingMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(dept.color),
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide
          });
          const wRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.9, 24), wRingMat);
          wRing.rotation.x = -Math.PI / 2;
          wRing.position.y = 0.06;
          group.add(wRing);

          const dStarMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(dept.color),
            emissive: new THREE.Color(dept.color),
            emissiveIntensity: 0.4,
            roughness: 0.25
          });
          const dStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), dStarMat);
          dStar.position.set(0, height + 0.45, 0);
          group.add(dStar);

          const wHit = new THREE.Mesh(
            new THREE.BoxGeometry(2.9, height + 1.1, 2.7),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          wHit.position.y = (height + 1.1) * 0.5;
          wHit.userData = { building: b, island: isl, deptId: dept.id, group };
          group.add(wHit);
          pickables.push(wHit);

          const deptWorldPos = new THREE.Vector3(wx + bx + dept.wingOffset[0], 0.22, wz + bz + dept.wingOffset[1]);
          wingMap.set(dept.id, { group, ringMat: wRingMat, starMat: dStarMat, starMesh: dStar, height, worldPos: deptWorldPos });

          unitMetaMap.set(dept.id, {
            targetUnitId: dept.id,
            islandId: isl.id,
            parentBuildingId: b.id,
            isDept: true,
            name: `${b.name} · ${dept.name}`,
            worldPos: deptWorldPos.clone(),
            starPos: new THREE.Vector3(deptWorldPos.x, height + 0.7, deptWorldPos.z)
          });
        });

        buildingMap.set(b.id, {
          data: b,
          island: isl,
          group: bg,
          selectRing: sRingMat,
          starMat,
          starBeacon,
          wingMap,
          worldPos
        });
      });

      islandMap.set(isl.id, {
        data: isl,
        group: ig,
        worldPos: new THREE.Vector3(wx, 0, wz),
        apothem,
        pRingMat
      });
    });

    // Build 11 Straight Stone Arch Bridges Connecting the Cross (edge-centered for zero gap on asymmetric islands)
    DATA.bridges.forEach((br) => {
      const a = islandMap.get(br.from);
      const b = islandMap.get(br.to);
      if (!a || !b) return;

      const dx = b.worldPos.x - a.worldPos.x;
      const dz = b.worldPos.z - a.worldPos.z;
      const dist = Math.hypot(dx, dz) || 1;
      const ux = dx / dist;
      const uz = dz / dist;
      const edgeAx = a.worldPos.x + ux * a.apothem;
      const edgeAz = a.worldPos.z + uz * a.apothem;
      const edgeBx = b.worldPos.x - ux * b.apothem;
      const edgeBz = b.worldPos.z - uz * b.apothem;
      const midX = (edgeAx + edgeBx) * 0.5;
      const midZ = (edgeAz + edgeBz) * 0.5;
      const edgeGap = Math.hypot(edgeBx - edgeAx, edgeBz - edgeAz);
      const span = Math.max(4, edgeGap + 1.6);
      const isX = br.axis === 'x';

      const bg = new THREE.Group();
      bg.position.set(midX, 0, midZ);
      if (isX) bg.rotation.y = Math.PI / 2;
      worldGroup.add(bg);

      // Bridge stone deck + side parapets + piers + 4 lanterns
      kit.addBox(bg, [0, 0.16, 0], [2.1, 0.24, span], PAL.limestone);
      [-0.95, 0.95].forEach((rx) => {
        kit.addBox(bg, [rx, 0.45, 0], [0.18, 0.38, span], PAL.sandstoneDark);
        [-span * 0.34, span * 0.34].forEach((lz) => {
          kit.addOilLamp(bg, rx, 0.64, lz, 0.95);
        });
      });
      [-span * 0.28, span * 0.28].forEach((pz) => {
        kit.addCyl(bg, [0, -1.0, pz], 0.8, 1.0, 2.2, 0x8d7254);
      });
    });

    // Island 1 Nativity Manger Scene (Holy Family hitboxes registered before roof hitbox)
    const island1 = islandMap.get('island-01');
    const manger = buildNativityManger(scene, kit, island1.group);
    pickables.push(manger.jesusHit, manger.maryHit, manger.josephHit, manger.mangerHit);

    // Southwest Independent Chapel Island (gx=-2.15, gz=2.45, no connecting bridge)
    function makeRoseWindowTexture() {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#1e1b4b';
      g.fillRect(0, 0, 128, 128);
      const colors = ['#f59e0b', '#ec4899', '#38bdf8', '#a78bfa', '#34d399', '#fde047'];
      for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * Math.PI * 2;
        const a1 = ((i + 1) / 12) * Math.PI * 2;
        g.beginPath();
        g.moveTo(64, 64);
        g.arc(64, 64, 56, a0, a1);
        g.closePath();
        g.fillStyle = colors[i % colors.length];
        g.fill();
        g.strokeStyle = '#0f172a';
        g.lineWidth = 2.5;
        g.stroke();
      }
      g.beginPath();
      g.arc(64, 64, 20, 0, Math.PI * 2);
      g.fillStyle = '#fef08a';
      g.fill();
      g.strokeStyle = '#0f172a';
      g.lineWidth = 3;
      g.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    const chCfg = DATA.chapelIsland;
    const chWx = chCfg.gx * GRID_STEP;
    const chWz = chCfg.gz * GRID_STEP;
    const chGroup = new THREE.Group();
    chGroup.position.set(chWx, 0, chWz);
    worldGroup.add(chGroup);

    const chR = chCfg.radius || 10.0;
    const chTex = makeStoneGroundTexture(chCfg.color || '#c4b5fd', false);
    const chTopGeo = new THREE.CylinderGeometry(chR, chR * 1.07, 1.8, 8);
    chTopGeo.rotateY(Math.PI / 8);
    const chTopMesh = new THREE.Mesh(chTopGeo, new THREE.MeshStandardMaterial({ map: chTex, roughness: 0.84, metalness: 0.04 }));
    chTopMesh.position.y = -0.7;
    chTopMesh.receiveShadow = true;
    chTopMesh.castShadow = true;
    chGroup.add(chTopMesh);

    const chCliffGeo = new THREE.CylinderGeometry(chR * 1.06, chR * 1.18, 1.4, 8);
    chCliffGeo.rotateY(Math.PI / 8);
    const chCliffMesh = new THREE.Mesh(chCliffGeo, new THREE.MeshStandardMaterial({ color: 0x7c6855, roughness: 0.94 }));
    chCliffMesh.position.y = -2.1;
    chCliffMesh.receiveShadow = true;
    chGroup.add(chCliffMesh);

    // Chapel Plaza & Perimeter Glow Ring
    kit.addCyl(chGroup, [0, 0.22, 0], 6.4, 6.7, 0.16, 0xede9fe);
    const chapelRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#c4b5fd'),
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide
    });
    const chRingGeo = new THREE.RingGeometry(chR - 0.55, chR - 0.18, 8);
    chRingGeo.rotateX(-Math.PI / 2);
    chRingGeo.rotateY(Math.PI / 8);
    const chRingMesh = new THREE.Mesh(chRingGeo, chapelRingMat);
    chRingMesh.position.y = 0.25;
    chGroup.add(chRingMesh);

    // Chapel Gothic Stone Sanctuary Building
    kit.addBox(chGroup, [0, 1.85, 0], [4.2, 3.3, 5.4], 0xf1f5f9);
    kit.addBox(chGroup, [0, 3.65, 0], [4.55, 0.34, 5.75], 0x334155);
    const chRoofGeo = new THREE.ConeGeometry(3.45, 2.5, 4);
    chRoofGeo.rotateY(Math.PI / 4);
    const chRoof = new THREE.Mesh(chRoofGeo, new THREE.MeshStandardMaterial({ color: 0x3b2f63, roughness: 0.65 }));
    chRoof.position.set(0, 4.95, 0.25);
    chRoof.scale.set(0.95, 1.0, 1.38);
    chRoof.castShadow = true;
    chGroup.add(chRoof);

    // Front Bell Steeple & Glowing Golden Cross
    kit.addBox(chGroup, [0, 4.9, -2.05], [1.75, 3.4, 1.75], 0xe2e8f0);
    const steepleGeo = new THREE.ConeGeometry(1.38, 2.75, 4);
    steepleGeo.rotateY(Math.PI / 4);
    const steepleMesh = new THREE.Mesh(steepleGeo, new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.52 }));
    steepleMesh.position.set(0, 7.9, -2.05);
    steepleMesh.castShadow = true;
    chGroup.add(steepleMesh);

    const chCrossMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.5, roughness: 0.2 });
    const chCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.55, 0.22), chCrossMat);
    chCrossV.position.set(0, 9.85, -2.05);
    const chCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.22), chCrossMat);
    chCrossH.position.set(0, 10.12, -2.05);
    chGroup.add(chCrossV, chCrossH);

    // Rose Window + Stained Glass Side Windows + Steps
    const roseMat = new THREE.MeshBasicMaterial({ map: makeRoseWindowTexture() });
    const roseMesh = new THREE.Mesh(new THREE.CircleGeometry(0.76, 20), roseMat);
    roseMesh.position.set(0, 3.35, -2.74);
    roseMesh.rotation.y = Math.PI;
    chGroup.add(roseMesh);

    kit.addBox(chGroup, [0, 1.15, -2.74], [1.18, 1.9, 0.14], 0x78350f);
    [-1.4, 0, 1.4].forEach((wz) => {
      kit.addBox(chGroup, [-2.13, 1.95, wz], [0.08, 1.35, 0.62], 0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 0.85 });
      kit.addBox(chGroup, [2.13, 1.95, wz], [0.08, 1.35, 0.62], 0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 0.85 });
    });
    kit.addBox(chGroup, [0, 0.34, -3.35], [2.4, 0.24, 1.1], PAL.limestone);
    kit.addBox(chGroup, [0, 0.22, -4.05], [2.8, 0.18, 0.9], PAL.limestone);

    const chLight = new THREE.PointLight(0xfde68a, 1.65, 22);
    chLight.position.set(0, 5.2, -3.2);
    chGroup.add(chLight);

    [[-5.4, -5.2], [5.4, -5.2], [-5.4, 5.2], [5.4, 5.2]].forEach(([lx, lz], i) => {
      kit.addOilLamp(chGroup, lx, 0.2, lz, 1.5);
      if (i % 2 === 0) kit.addOliveTree(chGroup, lx * 1.18, 0.2, lz * 0.9, 0.92);
    });

    const chapelHit = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.8, 9.6, 10),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    chapelHit.position.set(0, 4.8, -0.4);
    chapelHit.userData = { isChapel: true };
    chGroup.add(chapelHit);
    pickables.push(chapelHit);

    const chapel = {
      group: chGroup,
      worldPos: new THREE.Vector3(chWx, 0, chWz),
      radius: chR,
      ringMat: chapelRingMat,
      crossMat: chCrossMat,
      light: chLight
    };

    // Zero-Spoiler Hidden Magi Relics (no floating pins, subtle shimmer only)
    const relicMap = new Map();
    (DATA.secretRelics || []).forEach((r) => {
      const host = r.islandId === DATA.chapelIsland.id ? chapel : islandMap.get(r.islandId);
      if (!host) return;
      const rx = host.worldPos.x + r.offset[0];
      const rz = host.worldPos.z + r.offset[1];
      const baseY = 0.56;
      const rg = new THREE.Group();
      rg.position.set(rx, baseY, rz);
      worldGroup.add(rg);

      const coreMat = new THREE.MeshStandardMaterial({
        color: r.color,
        emissive: r.color,
        emissiveIntensity: 1.25,
        roughness: 0.22,
        metalness: 0.72
      });
      if (r.id === 'relic-gold') {
        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.5), coreMat);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.68, 8), coreMat);
        lid.rotation.z = Math.PI / 2;
        lid.position.y = 0.22;
        rg.add(chest, lid);
      } else if (r.id === 'relic-frankincense') {
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.48, 8), coreMat);
        const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), coreMat);
        bowl.position.y = 0.3;
        bowl.scale.set(1, 0.65, 1);
        rg.add(ped, bowl);
      } else {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.58, 10), coreMat);
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 }));
        cap.position.y = 0.36;
        rg.add(jar, cap);
      }

      const haloMat = new THREE.MeshBasicMaterial({
        color: r.color,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.74, 10, 10), haloMat);
      halo.position.y = 0.16;
      rg.add(halo);

      const rHit = new THREE.Mesh(
        new THREE.SphereGeometry(1.55, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      rHit.position.y = 0.25;
      rHit.userData = { secretRelicId: r.id };
      rg.add(rHit);
      pickables.push(rHit);

      relicMap.set(r.id, { data: r, group: rg, haloMat, baseY, collected: false });
    });

    kit.flush();
    return { worldGroup, islandMap, buildingMap, unitMetaMap, pickables, manger, chapel, relicMap };
  }

  /* ------------------------------------------------------------------------
     5. Bethlehem Starry Sky, Judean Hills, Ocean & 2 Lighting Presets
     ------------------------------------------------------------------------ */
  function createEnvironment(scene, kit) {
    const envGroup = new THREE.Group();
    envGroup.name = 'BethlehemEnvironment';
    scene.add(envGroup);

    // Wide Ocean Plane covering 8-island cross span
    const oceanGeo = new THREE.PlaneGeometry(860, 860, 40, 40);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0a1c38,
      roughness: 0.28,
      metalness: 0.22
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.set(0, -2.35, 32);
    ocean.receiveShadow = true;
    envGroup.add(ocean);

    // Judean Hills Silhouette in the North (-Z)
    const hillSpecs = [
      [-115, -120, 44, 34, 0x1a2842],
      [-55, -135, 55, 42, 0x162238],
      [25, -128, 48, 38, 0x1b2944],
      [95, -118, 42, 32, 0x1e2e4a],
      [-150, -90, 36, 26, 0x1b2944],
      [145, -88, 38, 28, 0x18253e]
    ];
    hillSpecs.forEach(([x, z, r, h, col]) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(r, h, 8),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.92, flatShading: true })
      );
      cone.position.set(x, h * 0.5 - 2.4, z);
      envGroup.add(cone);
    });

    // Starfield (650 stars)
    const starCount = 650;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const rad = 310;
      starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = rad * Math.cos(phi) + 18;
      starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta) + 30;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xfef3c7, size: 1.9, transparent: true, opacity: 0.95 });
    const stars = new THREE.Points(starGeo, starMat);
    envGroup.add(stars);

    // Gentle Falling Star-Dust Particles
    const dustCount = 240;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 160;
      dustPos[i * 3 + 1] = Math.random() * 48 + 2;
      dustPos[i * 3 + 2] = (Math.random() - 0.35) * 210 + 30;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xfde68a, size: 0.65, transparent: true, opacity: 0.65 });
    const dust = new THREE.Points(dustGeo, dustMat);
    envGroup.add(dust);

    const hemiLight = new THREE.HemisphereLight(0x5677b8, 0x162036, 0.72);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0x9ec5ff, 0.95);
    dirLight.position.set(60, 105, -20);
    dirLight.target.position.set(0, 0, 32);
    scene.add(dirLight.target);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.left = -105;
    dirLight.shadow.camera.right = 105;
    dirLight.shadow.camera.top = 125;
    dirLight.shadow.camera.bottom = -125;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 340;
    scene.add(dirLight);

    const PRESETS = {
      night: {
        bg: 0x060d1c,
        fog: 0x0a152b,
        ocean: 0x091c36,
        hemiSky: 0x5c7ec4,
        hemiGround: 0x141d30,
        hemiInt: 0.75,
        dirCol: 0x9ec5ff,
        dirInt: 0.92,
        dirPos: [55, 105, -15],
        stars: 0.95,
        winEmissive: 1.25,
        lanternEmissive: 1.5
      },
      dawn: {
        bg: 0x2f436b,
        fog: 0x5f6b8c,
        ocean: 0x1d4b73,
        hemiSky: 0xffd7ba,
        hemiGround: 0x3b4254,
        hemiInt: 1.05,
        dirCol: 0xffb88c,
        dirInt: 1.45,
        dirPos: [95, 58, 45],
        stars: 0.22,
        winEmissive: 0.55,
        lanternEmissive: 0.8
      }
    };

    function applyTimePreset(mode) {
      const p = PRESETS[mode] || PRESETS.night;
      scene.background = new THREE.Color(p.bg);
      scene.fog = new THREE.FogExp2(p.fog, 0.0024);
      oceanMat.color.setHex(p.ocean);
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGround);
      hemiLight.intensity = p.hemiInt;
      dirLight.color.setHex(p.dirCol);
      dirLight.intensity = p.dirInt;
      dirLight.position.set(p.dirPos[0], p.dirPos[1], p.dirPos[2]);
      starMat.opacity = p.stars;

      kit.windowMats.forEach((m) => { m.emissiveIntensity = p.winEmissive; });
      kit.lanternMats.forEach((m) => { m.emissiveIntensity = p.lanternEmissive; });
    }

    applyTimePreset('night');

    // Radiant Completed Celebration: 3D Aurora Veil + Golden Starlight Snow
    function makeAuroraTexture() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const g = c.getContext('2d');
      const hGrad = g.createLinearGradient(0, 0, c.width, 0);
      hGrad.addColorStop(0.0, 'rgba(52, 211, 153, 0.0)');
      hGrad.addColorStop(0.18, 'rgba(52, 211, 153, 0.78)');
      hGrad.addColorStop(0.42, 'rgba(253, 224, 71, 0.85)');
      hGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.78)');
      hGrad.addColorStop(0.86, 'rgba(244, 114, 182, 0.68)');
      hGrad.addColorStop(1.0, 'rgba(52, 211, 153, 0.0)');
      g.fillStyle = hGrad;
      g.fillRect(0, 0, c.width, c.height);

      g.globalCompositeOperation = 'destination-in';
      const vGrad = g.createLinearGradient(0, 0, 0, c.height);
      vGrad.addColorStop(0.0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(0.35, 'rgba(0,0,0,0.72)');
      vGrad.addColorStop(0.65, 'rgba(0,0,0,0.92)');
      vGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
      g.fillStyle = vGrad;
      g.fillRect(0, 0, c.width, c.height);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    function makeSnowSpriteTexture() {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const g = c.getContext('2d');
      const rad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
      rad.addColorStop(0, 'rgba(255,255,255,1)');
      rad.addColorStop(0.35, 'rgba(254,240,138,0.85)');
      rad.addColorStop(1, 'rgba(254,240,138,0)');
      g.fillStyle = rad;
      g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    const auroraTex = makeAuroraTexture();
    const auroraMats = [];
    const auroraMeshes = [];
    const auroraGroup = new THREE.Group();
    [
      { w: 280, h: 46, y: 54, z: -64, rotY: 0.14, basePhase: 0 },
      { w: 250, h: 40, y: 65, z: -8, rotY: -0.20, basePhase: 2.1 },
      { w: 240, h: 36, y: 58, z: 58, rotY: 0.18, basePhase: 4.0 }
    ].forEach((spec) => {
      const geo = new THREE.PlaneGeometry(spec.w, spec.h, 32, 2);
      const posAttr = geo.attributes.position;
      const origZ = new Float32Array(posAttr.count);
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const arcZ = Math.sin((vx / spec.w) * Math.PI) * -22;
        posAttr.setZ(i, arcZ);
        origZ[i] = arcZ;
      }
      geo.userData.origZ = origZ;
      const mat = new THREE.MeshBasicMaterial({
        map: auroraTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, spec.y, spec.z);
      mesh.rotation.y = spec.rotY;
      mesh.userData.basePhase = spec.basePhase;
      mesh.visible = false;
      auroraGroup.add(mesh);
      auroraMats.push(mat);
      auroraMeshes.push(mesh);
    });
    envGroup.add(auroraGroup);

    const snowCount = 1100;
    const snowPos = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 220;
      snowPos[i * 3 + 1] = Math.random() * 70 + 2;
      snowPos[i * 3 + 2] = -75 + Math.random() * 240;
      snowSpeeds[i] = 2.6 + Math.random() * 3.8;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      map: makeSnowSpriteTexture(),
      color: 0xfef08a,
      size: 2.1,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const goldSnow = new THREE.Points(snowGeo, snowMat);
    goldSnow.visible = false;
    envGroup.add(goldSnow);

    let radiantTarget = 0;
    let radiantCurrent = 0;

    function setRadiantLevel(lvl) {
      radiantTarget = Math.max(0, Math.min(1.5, lvl));
    }

    return {
      applyTimePreset,
      setRadiantLevel,
      update(t, dt = 0.016) {
        radiantCurrent += (radiantTarget - radiantCurrent) * Math.min(1, dt * 2.4);
        const showAurora = radiantCurrent > 0.015;
        auroraMeshes.forEach((mesh, idx) => {
          mesh.visible = showAurora;
          if (!showAurora) return;
          const baseOp = idx === 0 ? 0.52 : (idx === 1 ? 0.42 : 0.34);
          auroraMats[idx].opacity = Math.min(0.82, radiantCurrent * baseOp);
          if (!prefersReducedMotion) {
            const posAttr = mesh.geometry.attributes.position;
            const origZ = mesh.geometry.userData.origZ;
            const ph = mesh.userData.basePhase;
            for (let i = 0; i < posAttr.count; i++) {
              const vx = posAttr.getX(i);
              posAttr.setZ(i, origZ[i] + Math.sin(vx * 0.045 + t * 0.65 + ph) * 6.5);
            }
            posAttr.needsUpdate = true;
          }
        });

        goldSnow.visible = showAurora;
        if (showAurora) {
          snowMat.opacity = Math.min(0.94, radiantCurrent * 0.78);
          if (!prefersReducedMotion) {
            const sAttr = snowGeo.getAttribute('position');
            for (let i = 0; i < snowCount; i++) {
              let sy = sAttr.getY(i) - snowSpeeds[i] * dt;
              const sx = sAttr.getX(i) + Math.sin(t * 0.8 + i) * 0.4 * dt;
              if (sy < 0.8) sy = 72;
              sAttr.setX(i, sx);
              sAttr.setY(i, sy);
            }
            sAttr.needsUpdate = true;
          }
        }

        if (!prefersReducedMotion) {
          ocean.position.y = -2.35 + Math.sin(t * 1.1) * 0.08;
          const posAttr = dustGeo.getAttribute('position');
          for (let i = 0; i < dustCount; i++) {
            let y = posAttr.getY(i) - 0.025;
            if (y < 1) y = 48;
            posAttr.setY(i, y);
          }
          posAttr.needsUpdate = true;
        }
      }
    };
  }

  /* ------------------------------------------------------------------------
     6. Biblical Characters Along the Cross Tree Graph
     ------------------------------------------------------------------------ */
  function createBiblicalPeople(scene, world) {
    const peopleGroup = new THREE.Group();
    peopleGroup.name = 'BiblicalPeople';
    scene.add(peopleGroup);

    const groundWalkers = [];
    const angels = [];
    const characterHitboxes = [];

    function buildCharacterMesh(type, colorHex, variantIdx = 0) {
      const g = new THREE.Group();
      const robe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.34, 0.84, 12),
        new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.72 })
      );
      robe.position.y = 0.42;
      robe.castShadow = true;

      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfde4c2 })
      );
      head.position.y = 1.0;

      // Tiny eyes for clear front-facing readability
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeMat);
      eyeL.position.set(-0.07, 1.03, 0.175);
      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), eyeMat);
      eyeR.position.set(0.07, 1.03, 0.175);
      g.add(robe, head, eyeL, eyeR);

      if (type === 'shepherd') {
        g.scale.setScalar(1.15);
        // Striped shoulder cloak + waist rope
        const cloak = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.31, 0.42, 10, 1, true),
          new THREE.MeshStandardMaterial({ color: 0xd6c3a5, roughness: 0.88, side: THREE.DoubleSide })
        );
        cloak.position.y = 0.66;
        const belt = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.03, 6, 14),
          new THREE.MeshStandardMaterial({ color: 0x5c3d24 })
        );
        belt.rotation.x = Math.PI / 2;
        belt.position.y = 0.48;
        // Keffiyeh headwrap + dark agal headband + beard
        const wrap = new THREE.Mesh(
          new THREE.SphereGeometry(0.225, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xe7d8be })
        );
        wrap.position.set(0, 1.04, -0.045);
        const agal = new THREE.Mesh(
          new THREE.TorusGeometry(0.19, 0.03, 6, 16),
          new THREE.MeshStandardMaterial({ color: 0x262626 })
        );
        agal.rotation.x = Math.PI / 2;
        agal.position.y = 1.13;
        const beard = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.2, 8),
          new THREE.MeshStandardMaterial({ color: 0x4a3525 })
        );
        beard.rotation.x = Math.PI;
        beard.position.set(0, 0.87, 0.15);
        // Curved shepherd crook
        const staffMat = new THREE.MeshStandardMaterial({ color: 0x6b4423 });
        const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.38, 8), staffMat);
        staff.position.set(0.34, 0.72, 0.08);
        const crook = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12, Math.PI * 1.15), staffMat);
        crook.position.set(0.34, 1.42, 0.16);
        crook.rotation.y = Math.PI / 2;
        // Handheld warm oil lantern
        const lantern = new THREE.Mesh(
          new THREE.BoxGeometry(0.12, 0.16, 0.12),
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
        );
        lantern.position.set(-0.32, 0.56, 0.2);
        // Fluffy trailing sheep
        const sheepG = new THREE.Group();
        sheepG.position.set(-0.5, 0, -0.68);
        const sheepMat = new THREE.MeshStandardMaterial({ color: 0xfaf6ed, roughness: 0.9 });
        const sb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), sheepMat);
        sb.scale.set(1.0, 0.92, 1.35);
        sb.position.y = 0.28;
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: 0x2f2f2f }));
        sh.position.set(0, 0.36, 0.28);
        sheepG.add(sb, sh);

        g.add(cloak, belt, wrap, agal, beard, staff, crook, lantern, sheepG);
      } else if (type === 'magi') {
        g.scale.setScalar(1.22);
        const cloakCols = [0x991b1b, 0xbe123c, 0x92400e];
        const cloak = new THREE.Mesh(
          new THREE.CylinderGeometry(0.25, 0.38, 0.72, 12, 1, true, Math.PI * 0.2, Math.PI * 1.6),
          new THREE.MeshStandardMaterial({ color: cloakCols[variantIdx % 3], roughness: 0.55, side: THREE.DoubleSide })
        );
        cloak.position.y = 0.44;
        const goldSash = new THREE.Mesh(
          new THREE.TorusGeometry(0.25, 0.04, 6, 16),
          new THREE.MeshStandardMaterial({ color: 0xf5c451, metalness: 0.6, roughness: 0.25 })
        );
        goldSash.rotation.x = Math.PI / 2;
        goldSash.position.y = 0.52;
        const beardCols = [0x292524, 0xe5e7eb, 0x451a03];
        const beard = new THREE.Mesh(
          new THREE.ConeGeometry(0.12, 0.26, 8),
          new THREE.MeshStandardMaterial({ color: beardCols[variantIdx % 3] })
        );
        beard.rotation.x = Math.PI;
        beard.position.set(0, 0.86, 0.16);
        g.add(cloak, goldSash, beard);

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c451, metalness: 0.65, roughness: 0.25 });
        if (variantIdx % 3 === 0) {
          // King 1: Spiked Gold Crown + Open Gold Chest
          const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.16, 8), goldMat);
          crownBase.position.y = 1.22;
          const gift = new THREE.Mesh(
            new THREE.BoxGeometry(0.26, 0.18, 0.22),
            new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.65 })
          );
          gift.position.set(0, 0.58, 0.34);
          g.add(crownBase, gift);
        } else if (variantIdx % 3 === 1) {
          // King 2: Jeweled Rounded Turban + Frankincense Censer
          const turban = new THREE.Mesh(
            new THREE.SphereGeometry(0.24, 12, 12),
            new THREE.MeshStandardMaterial({ color: 0xfef3c7 })
          );
          turban.scale.set(1.08, 0.85, 1.08);
          turban.position.y = 1.2;
          const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xe11d48, emissiveIntensity: 0.8 }));
          jewel.position.set(0, 1.22, 0.24);
          const censer = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.85 }));
          censer.position.set(0, 0.6, 0.35);
          g.add(turban, jewel, censer);
        } else {
          // King 3: Tall Persian Scholar Cap + Amber Myrrh Jar
          const hat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 10), new THREE.MeshStandardMaterial({ color: 0x065f46 }));
          hat.position.y = 1.3;
          const brim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 14), goldMat);
          brim.rotation.x = Math.PI / 2;
          brim.position.y = 1.15;
          const jar = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.55 }));
          jar.scale.set(0.9, 1.35, 0.9);
          jar.position.set(0, 0.6, 0.34);
          g.add(hat, brim, jar);
        }
      } else if (type === 'angel') {
        g.scale.setScalar(1.28);
        // Golden Sash + Floor Aura Ring + Double Halo
        const sash = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.08, 0.46),
          new THREE.MeshStandardMaterial({ color: 0xf5c451, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
        );
        sash.position.y = 0.54;
        sash.rotation.z = 0.32;
        const floorRing = new THREE.Mesh(
          new THREE.RingGeometry(0.42, 0.58, 22),
          new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
        );
        floorRing.rotation.x = -Math.PI / 2;
        floorRing.position.y = 0.04;
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.035, 8, 20),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf5c451, emissiveIntensity: 1.6 })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.y = 1.32;

        // 3-Feather Layered Wings on Pivots
        const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef3c7, emissiveIntensity: 0.8 });
        function makeWing(sideSign) {
          const piv = new THREE.Group();
          piv.position.set(sideSign * 0.22, 0.72, -0.18);
          [
            [0.32, 0.14, 0.64, 0.22, 0.35],
            [0.24, -0.05, 0.48, 0.18, 0.15],
            [0.16, -0.2, 0.34, 0.14, -0.05]
          ].forEach(([dx, dy, len, h, tilt]) => {
            const f = new THREE.Mesh(new THREE.BoxGeometry(len, h, 0.05), wingMat);
            f.position.set(sideSign * dx, dy, 0);
            f.rotation.z = sideSign * tilt;
            piv.add(f);
          });
          return piv;
        }
        const leftWingPivot = makeWing(-1);
        const rightWingPivot = makeWing(1);

        // Trumpet or Star Scroll
        if (variantIdx % 2 === 0) {
          const trumpet = new THREE.Mesh(
            new THREE.ConeGeometry(0.09, 0.45, 10),
            new THREE.MeshStandardMaterial({ color: 0xf5c451, metalness: 0.7, roughness: 0.2 })
          );
          trumpet.rotation.x = -Math.PI / 2 + 0.2;
          trumpet.position.set(0.18, 0.88, 0.36);
          g.add(trumpet);
        } else {
          const scroll = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.42, 8),
            new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde047, emissiveIntensity: 0.55 })
          );
          scroll.rotation.z = Math.PI / 2;
          scroll.position.set(0, 0.62, 0.3);
          g.add(scroll);
        }

        g.add(sash, floorRing, halo, leftWingPivot, rightWingPivot);
        g.userData.leftWing = leftWingPivot;
        g.userData.rightWing = rightWingPivot;
      } else {
        g.scale.setScalar(1.05);
        const wrap = new THREE.Mesh(
          new THREE.SphereGeometry(0.215, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0xb45309 })
        );
        wrap.position.set(0, 1.03, -0.04);
        const belt = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.03, 6, 12),
          new THREE.MeshStandardMaterial({ color: 0xd69a49 })
        );
        belt.rotation.x = Math.PI / 2;
        belt.position.y = 0.46;
        g.add(wrap, belt);
        if (variantIdx % 2 === 0) {
          const jar = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), new THREE.MeshStandardMaterial({ color: 0xb95f44 }));
          jar.scale.set(0.85, 1.35, 0.85);
          jar.position.set(0.26, 0.92, 0.06);
          g.add(jar);
        } else {
          const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0xd9b36c }));
          basket.position.set(-0.28, 0.52, 0.14);
          g.add(basket);
        }
      }

      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 1.7, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = 0.85;
      hit.userData = { storyKey: type === 'angel' ? 'angels' : type === 'shepherd' ? 'shepherds' : type === 'magi' ? 'magi' : 'townspeople' };
      g.add(hit);
      characterHitboxes.push(hit);

      return g;
    }

    // Helper: Build exact on-land cross-axis route points + piecewise-linear strict polyline
    function p(gx, gz, dx = 0, dz = 0) {
      return new THREE.Vector3(gx * GRID_STEP + dx, 0.24, gz * GRID_STEP + dz);
    }

    // Island octagon & bridge deck surface lookup so walkers NEVER float or sink
    const islandBounds = DATA.islands.map((isl) => ({
      wx: isl.gx * GRID_STEP,
      wz: isl.gz * GRID_STEP,
      ap: (isl.radius || 9.6) * Math.cos(Math.PI / 8)
    }));
    const bridgeBounds = DATA.bridges.map((br) => {
      const aIsl = DATA.islands.find((i) => i.id === br.from);
      const bIsl = DATA.islands.find((i) => i.id === br.to);
      const ax = aIsl.gx * GRID_STEP;
      const az = aIsl.gz * GRID_STEP;
      const bx = bIsl.gx * GRID_STEP;
      const bz = bIsl.gz * GRID_STEP;
      const apA = (aIsl.radius || 9.6) * Math.cos(Math.PI / 8);
      const apB = (bIsl.radius || 9.6) * Math.cos(Math.PI / 8);
      const dx = bx - ax;
      const dz = bz - az;
      const dist = Math.hypot(dx, dz) || 1;
      const ux = dx / dist;
      const uz = dz / dist;
      const edgeAx = ax + ux * apA;
      const edgeAz = az + uz * apA;
      const edgeBx = bx - ux * apB;
      const edgeBz = bz - uz * apB;
      const span = Math.max(4, Math.hypot(edgeBx - edgeAx, edgeBz - edgeAz) + 1.6);
      return {
        midX: (edgeAx + edgeBx) * 0.5,
        midZ: (edgeAz + edgeBz) * 0.5,
        halfSpan: span * 0.5,
        axis: br.axis
      };
    });

    function getGroundSurfaceY(x, z) {
      // Smooth 4cm bridge deck transition: 0.28 on central bridge span, 0.24 on island limestone road, 0.20 on island stone
      for (let i = 0; i < bridgeBounds.length; i++) {
        const b = bridgeBounds[i];
        const along = b.axis === 'x' ? Math.abs(x - b.midX) : Math.abs(z - b.midZ);
        const perp = b.axis === 'x' ? Math.abs(z - b.midZ) : Math.abs(x - b.midX);
        if (perp <= 1.05 && along <= b.halfSpan) {
          const edgeDist = b.halfSpan - along;
          if (edgeDist < 0.45) {
            return 0.24 + (edgeDist / 0.45) * 0.04;
          }
          return 0.28;
        }
      }
      for (let i = 0; i < islandBounds.length; i++) {
        const isl = islandBounds[i];
        const dx = Math.abs(x - isl.wx);
        const dz = Math.abs(z - isl.wz);
        const oct = Math.max(dx, dz, (dx + dz) * Math.SQRT1_2);
        if (oct <= isl.ap + 0.1) {
          return (dx <= 0.92 || dz <= 0.92) ? 0.24 : 0.20;
        }
      }
      return 0.22;
    }

    function createStrictPolyline(pts) {
      const n = pts.length;
      const segLens = new Array(n);
      const cumLens = new Array(n + 1);
      cumLens[0] = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % n];
        const len = Math.hypot(b.x - a.x, b.z - a.z);
        segLens[i] = len;
        cumLens[i + 1] = cumLens[i] + len;
      }
      const totalLen = cumLens[n] || 1;
      function getPointAt(u, out) {
        const tLen = (((u % 1) + 1) % 1) * totalLen;
        for (let i = 0; i < n; i++) {
          if (tLen <= cumLens[i + 1] || i === n - 1) {
            const a = pts[i];
            const b = pts[(i + 1) % n];
            const local = segLens[i] > 1e-6 ? (tLen - cumLens[i]) / segLens[i] : 0;
            const px = a.x + (b.x - a.x) * local;
            const pz = a.z + (b.z - a.z) * local;
            out.set(px, getGroundSurfaceY(px, pz), pz);
            return out;
          }
        }
        return out.copy(pts[0]);
      }
      return { getPointAt };
    }

    function lerpAngle(a, b, t) {
      let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return a + diff * t;
    }

    const routes = {
      shepherdWest: [
        p(-2, 0, -5.2, 0.42), p(-2, 0, 8.2, 0.42),
        p(-1, 0, -8.0, 0.42), p(-1, 0, 8.0, 0.42),
        p(0, 0, -10.4, 0.42), p(0, 0, -4.35, 0.42), p(0, 0, -3.1, 3.1), p(0, 0, 0.42, 4.35), p(0, 0, 4.2, 4.2), p(0, 0, 4.35, -0.42),
        p(0, 0, 3.1, -3.1), p(0, 0, 0.42, -4.35), p(0, 0, -3.1, -3.1), p(0, 0, -4.35, -0.42), p(0, 0, -10.4, -0.42),
        p(-1, 0, 8.0, -0.42), p(-1, 0, -8.0, -0.42),
        p(-2, 0, 8.2, -0.42), p(-2, 0, -5.2, -0.42)
      ],
      shepherdEast: [
        p(2, 0, -2.5, 3.2), p(2, 0, -4.8, 0.42), p(2, 0, -8.0, 0.42),
        p(1, 0, 8.0, 0.42), p(1, 0, 0, 2.8), p(1, 0, -8.0, 0.42),
        p(0, 0, 10.4, 0.42), p(0, 0, 4.35, 0.42), p(0, 0, 4.2, 4.2), p(0, 0, 0.42, 4.35), p(0, 0, 3.1, 3.1), p(0, 0, 4.35, -0.42), p(0, 0, 10.4, -0.42),
        p(1, 0, -8.0, -0.42), p(1, 0, 8.0, -0.42),
        p(2, 0, -8.0, -0.42), p(2, 0, -4.8, -0.42), p(2, 0, -2.5, -3.2)
      ],
      shepherdNorth: [
        p(0, -2, -3.2, 3.2), p(0, -2, 3.2, 3.2), p(0, -2, 0.42, 4.2), p(0, -2, 0.42, 8.0),
        p(0, -1, 0.42, -8.0), p(0, -1, 3.0, -2.4), p(0, -1, 3.0, 2.4), p(0, -1, 0.42, 8.0),
        p(0, 0, 0.42, -10.4), p(0, 0, 0.42, -4.35), p(0, 0, 3.1, -3.1), p(0, 0, 4.35, 0.42), p(0, 0, 4.2, 4.2), p(0, 0, -0.42, 4.35), p(0, 0, -3.1, 3.1), p(0, 0, -4.35, -0.42), p(0, 0, -3.1, -3.1), p(0, 0, -0.42, -4.35), p(0, 0, -0.42, -10.4),
        p(0, -1, -0.42, 8.0), p(0, -1, -0.42, -8.0),
        p(0, -2, -0.42, 8.0), p(0, -2, -0.42, 4.2)
      ],
      magiSouthToCenter: [
        p(0, 5, 0.42, -3.5), p(0, 5, 3.6, -3.2), p(0, 5, 0.42, -4.5), p(0, 5, 0.42, -8.2),
        p(0, 4, 0.42, 9.5), p(0, 4, 4.2, 7.6), p(0, 4, 7.2, 4.4), p(0, 4, 7.5, 0), p(0, 4, 7.2, -4.8), p(0, 4, 3.8, -7.8), p(0, 4, 0.42, -9.5),
        p(0, 3, 0.42, 8.9), p(0, 3, 4.2, 6.8), p(0, 3, 6.8, 3.5), p(0, 3, 6.8, -3.5), p(0, 3, 4.2, -6.8), p(0, 3, 0.42, -8.9),
        p(0, 2, 0.42, 9.5), p(0, 2, 4.0, 7.8), p(0, 2, 7.2, 4.8), p(0, 2, 7.6, 0), p(0, 2, 7.2, -4.8), p(0, 2, 4.0, -7.8), p(0, 2, 0.42, -9.5),
        p(0, 1, 0.42, 8.6), p(0, 1, 0.42, -8.6),
        p(0, 0, 0.42, 10.4), p(0, 0, 0.42, 4.35), p(0, 0, 4.2, 4.2), p(0, 0, 4.35, 0.42), p(0, 0, 4.2, 4.2), p(0, 0, -0.42, 4.35), p(0, 0, -0.42, 10.4),
        p(0, 1, -0.42, -8.6), p(0, 1, -0.42, 8.6),
        p(0, 2, -0.42, -9.5), p(0, 2, -4.0, -7.8), p(0, 2, -7.2, -4.8), p(0, 2, -7.6, 0), p(0, 2, -7.2, 4.8), p(0, 2, -4.0, 7.8), p(0, 2, -0.42, 9.5),
        p(0, 3, -0.42, -8.9), p(0, 3, -4.8, -6.4), p(0, 3, -6.6, 0), p(0, 3, -4.8, 6.4), p(0, 3, -0.42, 8.9),
        p(0, 4, -0.42, -9.5), p(0, 4, -3.8, -7.8), p(0, 4, -7.2, -4.8), p(0, 4, -7.5, 0), p(0, 4, -7.2, 4.4), p(0, 4, -4.2, 7.6), p(0, 4, -0.42, 9.5),
        p(0, 5, -0.42, -8.2), p(0, 5, -3.6, -3.2)
      ],
      townCenterLoop: [
        p(0, 1, -0.42, 0), p(0, 1, -0.42, -8.6),
        p(0, 0, -0.42, 10.4), p(0, 0, -0.42, 4.35), p(0, 0, -3.1, 3.1), p(0, 0, -4.35, 0.42), p(0, 0, -10.4, 0.42),
        p(0, 0, -4.35, -0.42), p(0, 0, -3.1, -3.1), p(0, 0, 0.42, -4.35), p(0, 0, 0.42, -10.4),
        p(0, -1, 0.42, 8.0), p(0, -1, 0.42, 0), p(0, -1, -0.42, 0), p(0, -1, -0.42, 8.0),
        p(0, 0, -0.42, -10.4), p(0, 0, 0.42, -4.35), p(0, 0, 3.1, -3.1), p(0, 0, 4.35, 0.42), p(0, 0, 4.2, 4.2), p(0, 0, 0.42, 4.35), p(0, 0, 0.42, 10.4),
        p(0, 1, 0.42, -8.6), p(0, 1, 0.42, 0)
      ],
      townCrossbar: [
        p(-1, 0, -3.0, 0.42), p(-1, 0, 8.0, 0.42),
        p(0, 0, -10.4, 0.42), p(0, 0, -4.35, 0.42), p(0, 0, -3.1, 3.1), p(0, 0, 0.42, 4.35), p(0, 0, 4.2, 4.2), p(0, 0, 4.35, 0.42), p(0, 0, 10.4, 0.42),
        p(1, 0, -8.0, 0.42), p(1, 0, 3.5, 0.42), p(1, 0, 3.5, 2.8), p(1, 0, -3.5, 2.8), p(1, 0, -3.5, -0.42), p(1, 0, -8.0, -0.42),
        p(0, 0, 10.4, -0.42), p(0, 0, 4.35, -0.42), p(0, 0, 3.1, -3.1), p(0, 0, 0.42, -4.35), p(0, 0, -3.1, -3.1), p(0, 0, -4.35, -0.42), p(0, 0, -10.4, -0.42),
        p(-1, 0, 8.0, -0.42), p(-1, 0, -3.0, -0.42)
      ],
      townSouthMid: [
        p(0, 3, -0.42, 8.9), p(0, 3, -4.8, 6.4), p(0, 3, -6.6, 0), p(0, 3, -4.8, -6.4), p(0, 3, -0.42, -8.9),
        p(0, 2, -0.42, 9.5), p(0, 2, -4.0, 7.8), p(0, 2, -7.2, 4.8), p(0, 2, -7.6, 0), p(0, 2, -7.2, -4.8), p(0, 2, -4.0, -7.8), p(0, 2, -0.42, -9.5),
        p(0, 1, -0.42, 8.6), p(0, 1, -3.2, 3.2), p(0, 1, 0.42, 0), p(0, 1, 0.42, 8.6),
        p(0, 2, 0.42, -9.5), p(0, 2, 4.0, -7.8), p(0, 2, 7.2, -4.8), p(0, 2, 7.6, 0), p(0, 2, 7.2, 4.8), p(0, 2, 4.0, 7.8), p(0, 2, 0.42, 9.5),
        p(0, 3, 0.42, -8.9), p(0, 3, 4.2, -6.8), p(0, 3, 6.8, -3.5), p(0, 3, 6.8, 3.5), p(0, 3, 4.2, 6.8), p(0, 3, 0.42, 8.9)
      ]
    };

    const routeCurves = {};
    Object.keys(routes).forEach((k) => {
      routeCurves[k] = createStrictPolyline(routes[k]);
    });

    function spawnWalker(type, color, routeKey, speed, phase, variantIdx = 0) {
      const curve = routeCurves[routeKey];
      const mesh = buildCharacterMesh(type, color, variantIdx);
      peopleGroup.add(mesh);
      groundWalkers.push({
        mesh,
        curve,
        speed,
        u: phase,
        animT: phase * 10,
        yaw: 0,
        storyKey: type === 'shepherd' ? 'shepherds' : type === 'magi' ? 'magi' : 'townspeople'
      });
      return mesh;
    }

    // 6 Shepherds (on Cross West/East/North arms & Island 1)
    const shepherdColors = [0x8c6d46, 0x6c7a58, 0x9c7b52, 0x7a6548, 0x78593c, 0x5c6b50];
    const shepherd1 = spawnWalker('shepherd', shepherdColors[0], 'shepherdWest', 0.0078, 0.08, 0);
    spawnWalker('shepherd', shepherdColors[1], 'shepherdEast', 0.0074, 0.34, 1);
    spawnWalker('shepherd', shepherdColors[2], 'shepherdNorth', 0.0082, 0.52, 2);
    spawnWalker('shepherd', shepherdColors[3], 'shepherdWest', 0.0070, 0.68, 3);
    spawnWalker('shepherd', shepherdColors[4], 'shepherdEast', 0.0076, 0.82, 4);
    spawnWalker('shepherd', shepherdColors[5], 'shepherdNorth', 0.0079, 0.18, 5);

    // 3 Wise Men (Magi marching along the vertical Cross Spine)
    const magiColors = [0x2b508c, 0x6b3fa0, 0x047857];
    const magiLead = spawnWalker('magi', magiColors[0], 'magiSouthToCenter', 0.0056, 0.0, 0);
    spawnWalker('magi', magiColors[1], 'magiSouthToCenter', 0.0056, 0.022, 1);
    spawnWalker('magi', magiColors[2], 'magiSouthToCenter', 0.0056, 0.044, 2);

    // 14 Bethlehem Townspeople & Census Travelers distributed across all 12 islands
    const townColors = [
      0xa16207, 0x475569, 0x0f766e, 0x9a3412, 0x6d28d9, 0x3f6212, 0xb45309,
      0x1e40af, 0x9d174d, 0x047857, 0x7c2d12, 0x4338ca, 0x57534e, 0x0369a1
    ];
    const townRoutePool = ['townCenterLoop', 'townCrossbar', 'townSouthMid', 'shepherdWest', 'shepherdEast', 'shepherdNorth', 'magiSouthToCenter'];
    for (let i = 0; i < 14; i++) {
      const rKey = townRoutePool[i % townRoutePool.length];
      const baseSpeed = rKey === 'magiSouthToCenter' ? 0.0058 : 0.0082;
      spawnWalker('townspeople', townColors[i], rKey, baseSpeed + (i % 4) * 0.0005, (i * 0.13 + 0.07) % 1, i);
    }

    // 4 Announcement Angels (報佳音天使, lower/mid altitude, clickable & pauseable)
    const angelCurveNS = new THREE.CatmullRomCurve3([
      new THREE.Vector3(6, 9.2, -52),
      new THREE.Vector3(10, 10.2, 0),
      new THREE.Vector3(7, 9.0, 128),
      new THREE.Vector3(-7, 9.6, 128),
      new THREE.Vector3(-10, 10.4, 0),
      new THREE.Vector3(-6, 9.2, -52)
    ], true);

    const angelCurveEW = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-54, 9.5, -6),
      new THREE.Vector3(0, 11.2, -8),
      new THREE.Vector3(54, 9.5, 6),
      new THREE.Vector3(0, 10.5, 8)
    ], true);

    const angelLead = buildCharacterMesh('angel', 0xfffbeb, 0);
    peopleGroup.add(angelLead);
    angels.push({ mesh: angelLead, curve: angelCurveNS, speed: 0.0082, u: 0.0, animT: 0, yaw: 0, storyKey: 'angels', isAnnouncement: true });
    for (let a = 1; a < 4; a++) {
      const am = buildCharacterMesh('angel', 0xfef9c3, a);
      peopleGroup.add(am);
      angels.push({
        mesh: am,
        curve: a % 2 === 0 ? angelCurveNS : angelCurveEW,
        speed: 0.0088,
        u: a * 0.25,
        animT: a * 2.1,
        yaw: 0,
        storyKey: 'angels',
        isAnnouncement: true
      });
    }

    // 8 High-Altitude Heavenly Choir Angels (非報佳音天使 — shared lightweight geometry/materials, no shadow cost)
    const choirCenterCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(18, 15.2, 0),
      new THREE.Vector3(0, 16.5, 18),
      new THREE.Vector3(-18, 15.4, 0),
      new THREE.Vector3(0, 16.8, -18)
    ], true);
    const choirLongNS = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-16, 17.5, -56),
      new THREE.Vector3(16, 18.8, 30),
      new THREE.Vector3(12, 16.8, 134),
      new THREE.Vector3(-12, 17.4, 134),
      new THREE.Vector3(-18, 18.5, 30),
      new THREE.Vector3(16, 17.5, -56)
    ], true);
    const choirWideEW = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-62, 16.0, 14),
      new THREE.Vector3(0, 19.2, 22),
      new THREE.Vector3(62, 16.0, 14),
      new THREE.Vector3(62, 16.2, -14),
      new THREE.Vector3(0, 19.0, -22),
      new THREE.Vector3(-62, 16.2, -14)
    ], true);

    const sharedChoir = {
      robeGeo: new THREE.CylinderGeometry(0.19, 0.31, 0.86, 10),
      headGeo: new THREE.SphereGeometry(0.18, 10, 10),
      haloGeo: new THREE.TorusGeometry(0.21, 0.028, 6, 16),
      wingGeo: new THREE.BoxGeometry(0.56, 0.22, 0.04),
      robeMat: new THREE.MeshStandardMaterial({ color: 0xfffdf2, emissive: 0xfef3c7, emissiveIntensity: 0.28, roughness: 0.55 }),
      goldMat: new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf5c451, emissiveIntensity: 1.35 }),
      skinMat: new THREE.MeshStandardMaterial({ color: 0xfde4c2 }),
      wingMat: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 0.72 })
    };

    function buildChoirAngelMesh() {
      const cg = new THREE.Group();
      cg.scale.setScalar(1.06);
      const robe = new THREE.Mesh(sharedChoir.robeGeo, sharedChoir.robeMat);
      robe.position.y = 0.43;
      const head = new THREE.Mesh(sharedChoir.headGeo, sharedChoir.skinMat);
      head.position.y = 1.0;
      const halo = new THREE.Mesh(sharedChoir.haloGeo, sharedChoir.goldMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 1.28;

      const lWing = new THREE.Group();
      lWing.position.set(-0.2, 0.72, -0.15);
      const lf = new THREE.Mesh(sharedChoir.wingGeo, sharedChoir.wingMat);
      lf.position.set(-0.28, 0.08, 0);
      lf.rotation.z = -0.28;
      lWing.add(lf);

      const rWing = new THREE.Group();
      rWing.position.set(0.2, 0.72, -0.15);
      const rf = new THREE.Mesh(sharedChoir.wingGeo, sharedChoir.wingMat);
      rf.position.set(0.28, 0.08, 0);
      rf.rotation.z = 0.28;
      rWing.add(rf);

      cg.add(robe, head, halo, lWing, rWing);
      cg.userData.leftWing = lWing;
      cg.userData.rightWing = rWing;
      return cg;
    }

    const choirConfigs = [
      { curve: choirCenterCurve, speed: 0.011, u: 0.0 },
      { curve: choirCenterCurve, speed: 0.011, u: 0.33 },
      { curve: choirCenterCurve, speed: 0.011, u: 0.67 },
      { curve: choirLongNS, speed: 0.0072, u: 0.12 },
      { curve: choirLongNS, speed: 0.0072, u: 0.45 },
      { curve: choirLongNS, speed: 0.0072, u: 0.78 },
      { curve: choirWideEW, speed: 0.0084, u: 0.2 },
      { curve: choirWideEW, speed: 0.0084, u: 0.7 }
    ];
    choirConfigs.forEach((cfg, ci) => {
      const cm = buildChoirAngelMesh();
      peopleGroup.add(cm);
      angels.push({
        mesh: cm,
        curve: cfg.curve,
        speed: cfg.speed,
        u: cfg.u,
        animT: ci * 1.4,
        yaw: 0,
        storyKey: 'angels',
        isAnnouncement: false
      });
    });

    const tmpPos = new THREE.Vector3();
    const lookPos = new THREE.Vector3();

    function update(dt, pausedKey = null, focusCamPos = null) {
      groundWalkers.forEach((w) => {
        const isPaused = Boolean(pausedKey && w.storyKey === pausedKey);
        if (!isPaused) {
          w.u = (w.u + dt * w.speed) % 1;
          w.animT += dt;
        }
        const uNext = (w.u + 0.005) % 1;
        w.curve.getPointAt(w.u, tmpPos);
        w.curve.getPointAt(uNext, lookPos);
        w.mesh.position.copy(tmpPos);
        if (!prefersReducedMotion && !isPaused) {
          w.mesh.position.y += Math.abs(Math.sin(w.animT * 5.0)) * 0.014;
        }
        const targetYaw = (isPaused && focusCamPos)
          ? Math.atan2(focusCamPos.x - tmpPos.x, focusCamPos.z - tmpPos.z)
          : Math.atan2(lookPos.x - tmpPos.x, lookPos.z - tmpPos.z);
        w.yaw = lerpAngle(w.yaw, targetYaw, Math.min(1, dt * 8));
        w.mesh.rotation.y = w.yaw;
      });

      angels.forEach((a, idx) => {
        const isPaused = Boolean(pausedKey && a.storyKey === pausedKey && a.isAnnouncement);
        if (!isPaused) {
          a.u = (a.u + dt * a.speed) % 1;
          a.animT += dt;
        } else {
          a.animT += dt * 0.45;
        }
        const uNext = (a.u + 0.008) % 1;
        a.curve.getPointAt(a.u, tmpPos);
        a.curve.getPointAt(uNext, lookPos);
        a.mesh.position.copy(tmpPos);
        if (!prefersReducedMotion) {
          a.mesh.position.y += Math.sin(a.animT * 1.6 + idx) * (isPaused ? 0.16 : 0.35);
          const flap = Math.sin(a.animT * 2.8 + idx) * 0.28;
          if (a.mesh.userData.leftWing) a.mesh.userData.leftWing.rotation.z = flap;
          if (a.mesh.userData.rightWing) a.mesh.userData.rightWing.rotation.z = -flap;
        }
        const targetYaw = (isPaused && focusCamPos)
          ? Math.atan2(focusCamPos.x - tmpPos.x, focusCamPos.z - tmpPos.z)
          : Math.atan2(lookPos.x - tmpPos.x, lookPos.z - tmpPos.z);
        a.yaw = lerpAngle(a.yaw, targetYaw, Math.min(1, dt * 7));
        a.mesh.rotation.y = a.yaw;
      });
    }

    return {
      characterHitboxes,
      featured: { shepherd1, magiLead, angelLead },
      update
    };
  }

  /* ------------------------------------------------------------------------
     7. Starlight Blessing Particle Effects (Fly to Bethlehem Star)
     ------------------------------------------------------------------------ */
  function createStarParticles(scene) {
    const activeFlights = [];
    const bursts = [];
    const convergenceBeams = [];
    const rockets = [];
    const shockwaves = [];
    const domes = [];
    const flashes = [];
    const meteors = [];
    const sharedMeteorCoreGeo = new THREE.SphereGeometry(1, 10, 10);
    const sharedMeteorHaloGeo = new THREE.SphereGeometry(1, 10, 10);
    const sharedMeteorTailGeo = new THREE.ConeGeometry(1, 1, 8, 1, true);
    sharedMeteorTailGeo.rotateX(-Math.PI / 2);
    sharedMeteorTailGeo.translate(0, 0, -0.5);

    function makeSparkTexture() {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const g = c.getContext('2d');
      const rad = g.createRadialGradient(32, 32, 1, 32, 32, 30);
      rad.addColorStop(0, 'rgba(255,255,255,1)');
      rad.addColorStop(0.28, 'rgba(255,255,255,0.9)');
      rad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rad;
      g.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    function makeShockwaveRingTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const g = c.getContext('2d');
      const rad = g.createRadialGradient(128, 128, 10, 128, 128, 127);
      rad.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
      rad.addColorStop(0.54, 'rgba(255, 240, 160, 0)');
      rad.addColorStop(0.68, 'rgba(255, 232, 130, 0.34)');
      rad.addColorStop(0.82, 'rgba(255, 244, 175, 0.72)');
      rad.addColorStop(0.90, 'rgba(255, 255, 255, 1.0)');
      rad.addColorStop(0.95, 'rgba(255, 232, 130, 0.75)');
      rad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
      g.fillStyle = rad;
      g.fillRect(0, 0, 256, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.needsUpdate = true;
      return tex;
    }

    const shockwaveTex = makeShockwaveRingTexture();

    // Single Pooled THREE.Points System for High-Performance Multi-Wave Fireworks (1 draw call)
    const MAX_SPARKS = 4200;
    const sparkPositions = new Float32Array(MAX_SPARKS * 3);
    const sparkColors = new Float32Array(MAX_SPARKS * 3);
    const sparkVel = new Float32Array(MAX_SPARKS * 3);
    const sparkBaseCol = new Float32Array(MAX_SPARKS * 3);
    const sparkLife = new Float32Array(MAX_SPARKS);
    const sparkMaxLife = new Float32Array(MAX_SPARKS);
    const sparkDrag = new Float32Array(MAX_SPARKS);
    for (let i = 0; i < MAX_SPARKS; i++) {
      sparkPositions[i * 3 + 1] = -9999;
      sparkDrag[i] = 0.28;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 2.45,
      map: makeSparkTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    sparkPoints.frustumCulled = false;
    scene.add(sparkPoints);
    let sparkCursor = 0;

    function allocSpark(x, y, z, vx, vy, vz, colObj, maxLife = 1.8, dragFactor = 0.28) {
      const idx = sparkCursor;
      sparkCursor = (sparkCursor + 1) % MAX_SPARKS;
      const i3 = idx * 3;
      sparkPositions[i3] = x;
      sparkPositions[i3 + 1] = y;
      sparkPositions[i3 + 2] = z;
      sparkVel[i3] = vx;
      sparkVel[i3 + 1] = vy;
      sparkVel[i3 + 2] = vz;
      sparkBaseCol[i3] = colObj.r;
      sparkBaseCol[i3 + 1] = colObj.g;
      sparkBaseCol[i3 + 2] = colObj.b;
      sparkColors[i3] = colObj.r;
      sparkColors[i3 + 1] = colObj.g;
      sparkColors[i3 + 2] = colObj.b;
      sparkLife[idx] = maxLife;
      sparkMaxLife[idx] = maxLife;
      sparkDrag[idx] = dragFactor;
    }

    function launchBlessingStar(fromPos, toPos = new THREE.Vector3(0, 11.8, 0), duration = 1150) {
      if (prefersReducedMotion) return;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      );
      const glow = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 })
      );
      orb.add(glow);
      orb.position.copy(fromPos);
      scene.add(orb);

      const mid = fromPos.clone().lerp(toPos, 0.5);
      mid.y += 14;
      const curve = new THREE.QuadraticBezierCurve3(fromPos.clone(), mid, toPos.clone());
      activeFlights.push({ orb, curve, t0: performance.now(), duration });
    }

    function spawnBurst(pos, count = 18) {
      if (prefersReducedMotion) return;
      const geo = new THREE.SphereGeometry(0.24, 6, 6);
      const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1 });
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, mat.clone());
        m.position.copy(pos);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const spd = 0.08 + Math.random() * 0.14;
        const vel = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * spd,
          Math.abs(Math.cos(phi)) * spd + 0.04,
          Math.sin(phi) * Math.sin(theta) * spd
        );
        scene.add(m);
        bursts.push({ mesh: m, vel, life: 1.0 });
      }
    }

    function spawnShockwaveRing(pos, maxScale = 44, duration = 1750, colorHex = 0xfef08a, opacityPeak = 0.96) {
      if (prefersReducedMotion) return;
      const mat = new THREE.MeshBasicMaterial({
        map: shockwaveTex,
        color: colorHex,
        transparent: true,
        opacity: opacityPeak,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.copy(pos);
      scene.add(mesh);
      shockwaves.push({ mesh, mat, maxScale, duration, opacityPeak, t0: performance.now() });
    }

    function spawnStarlightDome(pos, maxRadius = 115, duration = 1900, colorHex = 0xfef08a) {
      if (prefersReducedMotion) return;
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
      mesh.position.copy(pos);
      scene.add(mesh);
      domes.push({ mesh, mat, maxRadius, duration, opacityPeak: 0.48, t0: performance.now() });
    }

    function launchConvergenceBeam(fromPos, toPos = new THREE.Vector3(0, 11.8, 0), colorHex = 0xfef08a, duration = 1250) {
      if (prefersReducedMotion) return;
      const horizDist = Math.hypot(fromPos.x - toPos.x, fromPos.z - toPos.z);
      const isCenter = horizDist < 6;
      let curve;
      if (isCenter) {
        curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(fromPos.x, Math.min(fromPos.y, 2.2), fromPos.z),
          new THREE.Vector3(fromPos.x + 1.4, 5.4, fromPos.z + 1.1),
          new THREE.Vector3(fromPos.x - 1.2, 8.6, fromPos.z - 0.9),
          toPos.clone()
        ]);
      } else {
        const mid = fromPos.clone().lerp(toPos, 0.5);
        mid.y += 24 + Math.min(18, horizDist * 0.16);
        curve = new THREE.QuadraticBezierCurve3(fromPos.clone(), mid, toPos.clone());
      }

      const tubeRadius = isCenter ? 0.78 : 0.56;
      const tubeGeo = new THREE.TubeGeometry(curve, 36, tubeRadius, 8, false);
      const totalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
      tubeGeo.setDrawRange(0, 0);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      tubeMesh.frustumCulled = false;
      scene.add(tubeMesh);

      const headGeo = new THREE.SphereGeometry(1.15, 10, 10);
      const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const head = new THREE.Mesh(headGeo, headMat);

      const haloGeo = new THREE.SphereGeometry(2.45, 10, 10);
      const haloMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      head.add(halo);
      head.position.copy(fromPos);
      scene.add(head);

      spawnShockwaveRing(fromPos.clone().setY(2.6), 16, 820, colorHex, 0.88);

      convergenceBeams.push({
        curve,
        tubeMesh,
        tubeGeo,
        tubeMat,
        totalIndices,
        head,
        headGeo,
        headMat,
        haloGeo,
        haloMat,
        toPos: toPos.clone(),
        beamCol: new THREE.Color(colorHex),
        t0: performance.now(),
        duration,
        holdEnd: duration + 1350,
        fadeDur: 900,
        arrived: false
      });
    }

    function detonateFirework(pos, primaryHex, secondaryHex, style = 'chrysanthemum', scale = 1.0) {
      const c1 = new THREE.Color(primaryHex);
      const c2 = new THREE.Color(secondaryHex);
      const whiteGold = new THREE.Color(0xffffff);

      const flashMat = new THREE.MeshBasicMaterial({
        color: primaryHex,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const flashMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 10), flashMat);
      flashMesh.position.copy(pos);
      scene.add(flashMesh);
      flashes.push({ mesh: flashMesh, mat: flashMat, maxScale: 9.5 * scale, duration: 340, t0: performance.now() });

      if (style === 'willow') {
        for (let i = 0; i < 145; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = (16 + Math.random() * 14) * scale;
          allocSpark(
            pos.x, pos.y, pos.z,
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.cos(phi) * spd + 3.8,
            Math.sin(phi) * Math.sin(theta) * spd,
            i % 4 === 0 ? c2 : c1,
            2.3 + Math.random() * 0.9,
            0.44
          );
        }
        for (let i = 0; i < 35; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = (8 + Math.random() * 6) * scale;
          allocSpark(
            pos.x, pos.y, pos.z,
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.cos(phi) * spd + 2.0,
            Math.sin(phi) * Math.sin(theta) * spd,
            whiteGold,
            1.4 + Math.random() * 0.5,
            0.28
          );
        }
      } else if (style === 'ring_star') {
        const tilt = (Math.random() - 0.5) * 0.85;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        for (let i = 0; i < 90; i++) {
          const isOuter = i < 52;
          const angle = ((isOuter ? i : i - 52) / (isOuter ? 52 : 38)) * Math.PI * 2;
          const spd = (isOuter ? 19 : 13) * scale;
          const rx = Math.cos(angle) * spd;
          const ry = isOuter ? Math.sin(angle) * spd * sinT : -Math.sin(angle) * spd * sinT;
          const rz = Math.sin(angle) * spd * cosT;
          allocSpark(
            pos.x, pos.y, pos.z,
            rx,
            ry + 2.6,
            rz,
            isOuter ? c1 : c2,
            1.7 + Math.random() * 0.6,
            0.28
          );
        }
        for (let i = 0; i < 95; i++) {
          const ray = i % 12;
          const theta = (ray / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
          const phi = ((ray % 3) - 1) * 0.55 + Math.PI / 2 + (Math.random() - 0.5) * 0.18;
          const spd = (14 + Math.random() * 16) * scale;
          allocSpark(
            pos.x, pos.y, pos.z,
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.cos(phi) * spd + 2.5,
            Math.sin(phi) * Math.sin(theta) * spd,
            i % 5 === 0 ? whiteGold : (i % 2 === 0 ? c2 : c1),
            1.6 + Math.random() * 0.7,
            0.26
          );
        }
      } else {
        for (let i = 0; i < 125; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = (18 + Math.random() * 15) * scale;
          allocSpark(
            pos.x, pos.y, pos.z,
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.cos(phi) * spd + 3.2,
            Math.sin(phi) * Math.sin(theta) * spd,
            i % 3 === 0 ? c2 : c1,
            1.75 + Math.random() * 0.8,
            0.28
          );
        }
        for (let i = 0; i < 50; i++) {
          const angle = (i / 50) * Math.PI * 2;
          const spd = (11 + Math.random() * 4.5) * scale;
          allocSpark(
            pos.x, pos.y, pos.z,
            Math.cos(angle) * spd,
            2.2 + (Math.random() - 0.5) * 4.0,
            Math.sin(angle) * spd,
            c2,
            1.45 + Math.random() * 0.65,
            0.28
          );
        }
        for (let i = 0; i < 20; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const spd = (5 + Math.random() * 4) * scale;
          allocSpark(
            pos.x, pos.y, pos.z,
            Math.sin(phi) * Math.cos(theta) * spd,
            Math.cos(phi) * spd + 1.5,
            Math.sin(phi) * Math.sin(theta) * spd,
            whiteGold,
            1.2 + Math.random() * 0.45,
            0.28
          );
        }
      }
    }

    function triggerMeteorShower(count = 76) {
      if (prefersReducedMotion) return;
      const baseNow = performance.now();
      const palette = [0xfef08a, 0x38bdf8, 0xc084fc, 0xfb7185, 0xffffff, 0x34d399];
      for (let i = 0; i < count; i++) {
        const wave = Math.min(3, Math.floor((i / Math.max(1, count)) * 4));
        const waveOffsets = [0, 1450, 3350, 5200];
        const withinWave = (i % Math.max(1, Math.ceil(count / 4))) * 88;
        const t0 = baseNow + waveOffsets[wave] + withinWave + Math.random() * 140;

        const isBolide = wave >= 2 || (i % 5 === 0);
        const colHex = palette[(i + wave) % palette.length];
        const sx = -115 + Math.random() * 200;
        const sy = 46 + Math.random() * 38;
        const sz = -82 + Math.random() * 195;
        const dx = 56 + Math.random() * 38;
        const dy = -(24 + Math.random() * 18);
        const dz = 36 + Math.random() * 28;

        const headScale = isBolide ? (0.85 + Math.random() * 0.52) : (0.48 + Math.random() * 0.34);
        const tailLen = isBolide ? (16 + Math.random() * 11) : (9 + Math.random() * 7);

        const group = new THREE.Group();
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98 });
        const coreMesh = new THREE.Mesh(sharedMeteorCoreGeo, coreMat);
        coreMesh.scale.setScalar(headScale);

        const haloMat = new THREE.MeshBasicMaterial({
          color: colHex,
          transparent: true,
          opacity: 0.58,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const haloMesh = new THREE.Mesh(sharedMeteorHaloGeo, haloMat);
        haloMesh.scale.setScalar(headScale * 2.4);

        const tailMat = new THREE.MeshBasicMaterial({
          color: colHex,
          transparent: true,
          opacity: 0.68,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const tailMesh = new THREE.Mesh(sharedMeteorTailGeo, tailMat);
        tailMesh.scale.set(headScale * 0.65, headScale * 0.65, tailLen);

        group.add(coreMesh, haloMesh, tailMesh);
        group.visible = false;
        const startPos = new THREE.Vector3(sx, sy, sz);
        const endPos = new THREE.Vector3(sx + dx, sy + dy, sz + dz);
        group.position.copy(startPos);
        group.lookAt(endPos);
        scene.add(group);

        meteors.push({
          group,
          coreMat,
          haloMat,
          tailMesh,
          tailMat,
          headScale,
          tailLen,
          isBolide,
          colHex,
          start: startPos,
          end: endPos,
          col: new THREE.Color(colHex),
          t0,
          duration: (isBolide ? 920 : 760) + Math.random() * 340
        });
      }
    }
    function launchFireworkRocket(originVec, apexY = 44, primaryHex = 0xfef08a, secondaryHex = 0xf43f5e, onDetonate = null, style = 'chrysanthemum', scale = 1.0) {
      if (prefersReducedMotion) return;
      const orbGeo = new THREE.SphereGeometry(0.85, 8, 8);
      const orbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const orb = new THREE.Mesh(orbGeo, orbMat);

      const haloGeo = new THREE.SphereGeometry(1.85, 8, 8);
      const haloMat = new THREE.MeshBasicMaterial({
        color: primaryHex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      orb.add(halo);
      orb.position.copy(originVec);
      scene.add(orb);
      rockets.push({
        orb,
        orbGeo,
        orbMat,
        haloGeo,
        haloMat,
        start: originVec.clone(),
        apexY,
        primaryHex,
        secondaryHex,
        style,
        scale,
        onDetonate,
        t0: performance.now(),
        duration: 760 + Math.random() * 220
      });
    }

    function update(dt = 0.016) {
      const now = performance.now();
      for (let i = activeFlights.length - 1; i >= 0; i--) {
        const f = activeFlights[i];
        const u = Math.min(1, (now - f.t0) / f.duration);
        const ease = 1 - Math.pow(1 - u, 2);
        f.curve.getPointAt(ease, f.orb.position);
        if (u >= 1) {
          spawnBurst(f.orb.position, 14);
          scene.remove(f.orb);
          activeFlights.splice(i, 1);
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.mesh.position.add(b.vel);
        b.vel.y -= 0.003;
        b.life -= 0.025;
        b.mesh.material.opacity = Math.max(0, b.life);
        b.mesh.scale.setScalar(Math.max(0.1, b.life));
        if (b.life <= 0) {
          scene.remove(b.mesh);
          bursts.splice(i, 1);
        }
      }

      // 12-Island Convergence Light Beams & Comet Heads
      const whiteCol = new THREE.Color(0xffffff);
      for (let i = convergenceBeams.length - 1; i >= 0; i--) {
        const cb = convergenceBeams[i];
        const elapsedMs = now - cb.t0;
        if (!cb.arrived) {
          const u = Math.min(1, elapsedMs / cb.duration);
          const ease = 1 - Math.pow(1 - u, 2);
          cb.tubeGeo.setDrawRange(0, Math.floor(cb.totalIndices * ease));
          if (cb.head) {
            cb.curve.getPointAt(ease, cb.head.position);
            for (let s = 0; s < 3; s++) {
              allocSpark(
                cb.head.position.x + (Math.random() - 0.5) * 1.4,
                cb.head.position.y + (Math.random() - 0.5) * 1.4,
                cb.head.position.z + (Math.random() - 0.5) * 1.4,
                (Math.random() - 0.5) * 4.5,
                (Math.random() - 0.5) * 4.5,
                (Math.random() - 0.5) * 4.5,
                s === 0 ? whiteCol : cb.beamCol,
                0.55 + Math.random() * 0.35,
                0.32
              );
            }
          }
          if (u >= 1) {
            cb.arrived = true;
            cb.tubeGeo.setDrawRange(0, cb.totalIndices);
            if (cb.head) {
              scene.remove(cb.head);
              cb.headGeo.dispose();
              cb.headMat.dispose();
              cb.haloGeo.dispose();
              cb.haloMat.dispose();
              cb.head = null;
            }
            for (let k = 0; k < 42; k++) {
              const theta = Math.random() * Math.PI * 2;
              const phi = Math.acos(2 * Math.random() - 1);
              const spd = 6 + Math.random() * 11;
              allocSpark(
                cb.toPos.x, cb.toPos.y, cb.toPos.z,
                Math.sin(phi) * Math.cos(theta) * spd,
                Math.cos(phi) * spd + 2.0,
                Math.sin(phi) * Math.sin(theta) * spd,
                k % 2 === 0 ? whiteCol : cb.beamCol,
                0.95 + Math.random() * 0.45,
                0.30
              );
            }
            spawnShockwaveRing(cb.toPos, 18, 650, 0xffffff, 0.72);
          }
        } else if (elapsedMs > cb.holdEnd) {
          const fadeU = Math.min(1, (elapsedMs - cb.holdEnd) / cb.fadeDur);
          cb.tubeMat.opacity = 0.88 * (1 - fadeU);
          if (fadeU >= 1) {
            scene.remove(cb.tubeMesh);
            cb.tubeGeo.dispose();
            cb.tubeMat.dispose();
            convergenceBeams.splice(i, 1);
          }
        }
      }

      // Ascending firework rockets
      const trailCol = new THREE.Color(0xfef08a);
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const u = Math.min(1, (now - r.t0) / r.duration);
        const ease = 1 - Math.pow(1 - u, 2);
        r.orb.position.set(
          r.start.x,
          r.start.y + (r.apexY - r.start.y) * ease,
          r.start.z
        );
        for (let t = 0; t < 2; t++) {
          allocSpark(
            r.orb.position.x + (Math.random() - 0.5) * 0.5,
            r.orb.position.y - 0.3,
            r.orb.position.z + (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 2.2,
            -4.5 - Math.random() * 2.0,
            (Math.random() - 0.5) * 2.2,
            trailCol,
            0.42,
            0.35
          );
        }
        if (u >= 1) {
          detonateFirework(r.orb.position, r.primaryHex, r.secondaryHex, r.style, r.scale);
          if (typeof r.onDetonate === 'function') r.onDetonate();
          scene.remove(r.orb);
          r.orbGeo.dispose();
          r.orbMat.dispose();
          r.haloGeo.dispose();
          r.haloMat.dispose();
          rockets.splice(i, 1);
        }
      }

      // Pooled firework sparks simulation
      let anySparkAlive = false;
      const stepDt = Math.min(0.05, dt);
      for (let i = 0; i < MAX_SPARKS; i++) {
        if (sparkLife[i] <= 0) continue;
        anySparkAlive = true;
        sparkLife[i] -= stepDt;
        const i3 = i * 3;
        if (sparkLife[i] <= 0) {
          sparkPositions[i3 + 1] = -9999;
          sparkColors[i3] = 0;
          sparkColors[i3 + 1] = 0;
          sparkColors[i3 + 2] = 0;
          continue;
        }
        const drag = Math.pow(sparkDrag[i], stepDt);
        sparkVel[i3] *= drag;
        sparkVel[i3 + 1] = sparkVel[i3 + 1] * drag - 7.8 * stepDt;
        sparkVel[i3 + 2] *= drag;
        sparkPositions[i3] += sparkVel[i3] * stepDt;
        sparkPositions[i3 + 1] += sparkVel[i3 + 1] * stepDt;
        sparkPositions[i3 + 2] += sparkVel[i3 + 2] * stepDt;
        const fade = Math.max(0, sparkLife[i] / sparkMaxLife[i]);
        const twinkle = fade < 0.65 ? (0.78 + 0.22 * Math.sin(now * 0.024 + i * 1.73)) : 1.0;
        const bright = fade * fade * twinkle;
        sparkColors[i3] = sparkBaseCol[i3] * bright;
        sparkColors[i3 + 1] = sparkBaseCol[i3 + 1] * bright;
        sparkColors[i3 + 2] = sparkBaseCol[i3 + 2] * bright;
      }
      if (anySparkAlive || rockets.length > 0 || convergenceBeams.length > 0 || meteors.length > 0) {
        sparkGeo.attributes.position.needsUpdate = true;
        sparkGeo.attributes.color.needsUpdate = true;
      }

      // Secret Quest Aurora Meteor Shower (multi-wave luminous tails + bolide starlight bursts)
      const mWhite = new THREE.Color(0xffffff);
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        if (now < m.t0) continue;
        const u = Math.min(1, (now - m.t0) / m.duration);
        m.group.visible = true;
        m.group.position.lerpVectors(m.start, m.end, u);
        m.group.lookAt(m.end);
        const envAlpha = u < 0.14 ? (u / 0.14) : (u > 0.82 ? Math.max(0, (1 - u) / 0.18) : 1.0);
        m.coreMat.opacity = 0.98 * envAlpha;
        m.haloMat.opacity = 0.62 * envAlpha;
        m.tailMat.opacity = 0.72 * envAlpha;
        const tailScaleZ = m.tailLen * (u < 0.18 ? (u / 0.18) : (u > 0.84 ? Math.max(0.1, (1 - u) / 0.16) : 1.0));
        m.tailMesh.scale.set(m.headScale * 0.68, m.headScale * 0.68, Math.max(0.5, tailScaleZ));

        const sparkCount = m.isBolide ? 6 : 4;
        for (let k = 0; k < sparkCount; k++) {
          allocSpark(
            m.group.position.x + (Math.random() - 0.5) * 1.1,
            m.group.position.y + (Math.random() - 0.5) * 1.1,
            m.group.position.z + (Math.random() - 0.5) * 1.1,
            (Math.random() - 0.5) * 3.8,
            (Math.random() - 0.5) * 2.6,
            (Math.random() - 0.5) * 3.8,
            k === 0 ? mWhite : m.col,
            0.65 + Math.random() * 0.55,
            0.34
          );
        }
        if (u >= 1) {
          if (m.isBolide) {
            for (let b = 0; b < 26; b++) {
              const theta = Math.random() * Math.PI * 2;
              const phi = Math.acos(2 * Math.random() - 1);
              const spd = 7 + Math.random() * 11;
              allocSpark(
                m.end.x, m.end.y, m.end.z,
                Math.sin(phi) * Math.cos(theta) * spd,
                Math.cos(phi) * spd,
                Math.sin(phi) * Math.sin(theta) * spd,
                b % 3 === 0 ? mWhite : m.col,
                0.75 + Math.random() * 0.45,
                0.30
              );
            }
          }
          scene.remove(m.group);
          m.coreMat.dispose();
          m.haloMat.dispose();
          m.tailMat.dispose();
          meteors.splice(i, 1);
        }
      }

      // Soft-feathered Full-World Shockwave Rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        const u = Math.min(1, (now - sw.t0) / sw.duration);
        const ease = 1 - Math.pow(1 - u, 3);
        sw.mesh.scale.setScalar(1 + ease * sw.maxScale);
        sw.mat.opacity = Math.max(0, Math.pow(1 - u, 1.35) * sw.opacityPeak);
        if (u >= 1) {
          scene.remove(sw.mesh);
          sw.mesh.geometry.dispose();
          sw.mat.dispose();
          shockwaves.splice(i, 1);
        }
      }

      // Expanding Bethlehem Starlight Domes
      for (let i = domes.length - 1; i >= 0; i--) {
        const dm = domes[i];
        const u = Math.min(1, (now - dm.t0) / dm.duration);
        const ease = 1 - Math.pow(1 - u, 3);
        dm.mesh.scale.setScalar(1 + ease * dm.maxRadius);
        dm.mat.opacity = Math.max(0, Math.pow(1 - u, 1.8) * dm.opacityPeak);
        if (u >= 1) {
          scene.remove(dm.mesh);
          dm.mesh.geometry.dispose();
          dm.mat.dispose();
          domes.splice(i, 1);
        }
      }

      // Brief Sky Detonation Flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i];
        const u = Math.min(1, (now - fl.t0) / fl.duration);
        const ease = 1 - Math.pow(1 - u, 2);
        fl.mesh.scale.setScalar(1.2 + ease * fl.maxScale);
        fl.mat.opacity = Math.max(0, (1 - u) * 0.92);
        if (u >= 1) {
          scene.remove(fl.mesh);
          fl.mesh.geometry.dispose();
          fl.mat.dispose();
          flashes.splice(i, 1);
        }
      }
    }

    return {
      launchBlessingStar,
      launchConvergenceBeam,
      spawnBurst,
      launchFireworkRocket,
      spawnShockwaveRing,
      spawnStarlightDome,
      triggerMeteorShower,
      update
    };
  }

  /* ------------------------------------------------------------------------
     8. Three.js Stage Setup
     ------------------------------------------------------------------------ */
  const stageEl = document.getElementById('stage');
  const labelsEl = document.getElementById('labels');

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stageEl.appendChild(renderer.domElement);

  const labelRenderer = new THREE.CSS2DRenderer();
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
  labelsEl.appendChild(labelRenderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.5, 760);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.minDistance = 12;
  controls.maxDistance = 260;

  const kit = createKit(scene);
  const world = buildCrossWorld(scene, kit);
  const env = createEnvironment(scene, kit);
  const people = createBiblicalPeople(scene, world);
  const starFx = createStarParticles(scene);

  /* ------------------------------------------------------------------------
     9. CSS2D Floating Labels + Hierarchical LOD Culling
     ------------------------------------------------------------------------ */
  const trackedLabels = [];
  let labelsEnabled = true;

  // 12 Island Labels
  DATA.islands.forEach((isl) => {
    const entry = world.islandMap.get(isl.id);
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'island-label';
    el.innerHTML = `<span class="il-code" style="background:${isl.color}">${String(isl.number).padStart(2, '0')}</span><span>${isl.short}</span>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      flyToIsland(isl.id);
    });
    const obj = new THREE.CSS2DObject(el);
    obj.position.set(0, 6.2, 0);
    entry.group.add(obj);
    trackedLabels.push({ el, obj, priority: 12, w: 152, h: 32, hidden: false, type: 'island', isl });
  });

  // 17 Building Pins + 8 Second-Level College Department Pins
  DATA.islands.forEach((isl) => {
    isl.buildings.forEach((b) => {
      const entry = world.buildingMap.get(b.id);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'item-pin';
      el.dataset.bid = b.id;
      el.textContent = b.sign;
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        selectBuilding(b.id);
      });
      const obj = new THREE.CSS2DObject(el);
      obj.position.set(0, isl.isCollege ? 6.6 : 4.4, 0);
      entry.group.add(obj);
      trackedLabels.push({ el, obj, priority: 6, w: 110, h: 28, hidden: false, type: 'building', building: b, islandId: isl.id });

      if (b.departments && b.departments.length > 0) {
        b.departments.forEach((dept) => {
          const wEntry = entry.wingMap.get(dept.id);
          if (!wEntry) return;
          const dEl = document.createElement('button');
          dEl.type = 'button';
          dEl.className = 'dept-pin';
          dEl.dataset.did = dept.id;
          dEl.innerHTML = `<span class="dp-dot" style="background:${dept.color}"></span><span>${dept.name}</span>`;
          dEl.addEventListener('click', (e) => {
            e.stopPropagation();
            selectBuilding(b.id, dept.id);
          });
          const dObj = new THREE.CSS2DObject(dEl);
          dObj.position.set(0, (wEntry.height || 3.2) + 1.0, 0);
          wEntry.group.add(dObj);
          trackedLabels.push({
            el: dEl,
            obj: dObj,
            priority: 8,
            w: Math.max(96, dept.name.length * 14.5 + 26),
            h: 28,
            hidden: false,
            type: 'dept',
            dept,
            building: b,
            islandId: isl.id
          });
        });
      }
    });
  });

  // Featured Manger, Holy Family & Biblical Character Pins
  function addSpecialPin(parentObj, y, text, storyKey, priority = 15, cssClass = 'character-pin', pinType = 'character') {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = cssClass;
    el.textContent = text;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      openStoryCard(storyKey, parentObj);
    });
    const obj = new THREE.CSS2DObject(el);
    obj.position.set(0, y, 0);
    parentObj.add(obj);
    trackedLabels.push({ el, obj, priority, w: pinType === 'holyfamily' ? 88 : 128, h: 24, hidden: false, type: pinType, storyKey });
  }
  addSpecialPin(world.manger.mangerGroup, 4.4, '🌟 耶穌降生馬槽', 'manger', 20);
  addSpecialPin(world.manger.jesusGroup, 0.62, '✨ 聖嬰耶穌', 'jesus', 19, 'holy-pin', 'holyfamily');
  addSpecialPin(world.manger.maryGroup, 1.48, '💙 馬利亞', 'mary', 18, 'holy-pin', 'holyfamily');
  addSpecialPin(world.manger.josephGroup, 1.56, '🪵 約瑟', 'joseph', 18, 'holy-pin', 'holyfamily');
  addSpecialPin(people.featured.angelLead, 2.2, '👼 報佳音天使', 'angels', 14);
  addSpecialPin(people.featured.shepherd1, 2.0, '🐑 牧羊人', 'shepherds', 13);
  addSpecialPin(people.featured.magiLead, 2.1, '👑 東方三博士', 'magi', 13);

  const chPinEl = document.createElement('button');
  chPinEl.type = 'button';
  chPinEl.className = 'chapel-pin';
  chPinEl.textContent = '⛪ 恩典祈禱教堂';
  chPinEl.addEventListener('click', (e) => {
    e.stopPropagation();
    focusAndOpenChapel();
  });
  const chPinObj = new THREE.CSS2DObject(chPinEl);
  chPinObj.position.set(0, 9.6, 0);
  world.chapel.group.add(chPinObj);
  trackedLabels.push({ el: chPinEl, obj: chPinObj, priority: 14, w: 148, h: 30, hidden: false, type: 'chapel' });

  const projVec = new THREE.Vector3();
  const worldPosVec = new THREE.Vector3();
  let selectedBuildingId = null;
  let activeDeptId = null;
  let activeStoryKey = null;
  let pausedStoryKey = null;
  let activeIslandFilter = 'all';

  function isMobileViewport() {
    return window.innerWidth <= 960;
  }

  function clipLabels() {
    if (!labelsEnabled) {
      trackedLabels.forEach((lbl) => {
        lbl.el.classList.add('label-culled');
        lbl.hidden = true;
      });
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const camDist = camera.position.distanceTo(controls.target);
    const mobileMode = isMobileViewport();
    const hasDetail = document.body.classList.contains('has-detail');

    const uiRects = [];
    const activeUiIds = mobileMode
      ? [hasDetail ? 'detail' : 'sidebar', 'top-left-stack', 'hud-top']
      : ['sidebar', 'detail', 'top-left-stack', 'hud-top'];
    activeUiIds.forEach((id) => {
      const dom = document.getElementById(id);
      if (dom && !dom.hidden) {
        const r = dom.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) uiRects.push(r);
      }
    });

    const placed = [];
    const sorted = [...trackedLabels].sort((a, b) => {
      const aSelDept = a.type === 'dept' && activeDeptId === a.dept.id ? 120 : 0;
      const bSelDept = b.type === 'dept' && activeDeptId === b.dept.id ? 120 : 0;
      const aSel = a.type === 'building' && a.building && a.building.id === selectedBuildingId ? 100 : 0;
      const bSel = b.type === 'building' && b.building && b.building.id === selectedBuildingId ? 100 : 0;
      return (b.priority + bSel + bSelDept) - (a.priority + aSel + aSelDept);
    });

    sorted.forEach((lbl) => {
      const isSelBuilding = lbl.type === 'building' && lbl.building && lbl.building.id === selectedBuildingId;
      const isSelDept = lbl.type === 'dept' && lbl.dept && activeDeptId === lbl.dept.id;
      const isSel = isSelBuilding || isSelDept;

      if (lbl.type === 'building') {
        lbl.el.classList.toggle('selected', Boolean(isSelBuilding && !activeDeptId));
      } else if (lbl.type === 'dept') {
        lbl.el.classList.toggle('selected', Boolean(isSelDept));
      } else if (lbl.type === 'holyfamily') {
        lbl.el.classList.toggle('selected', Boolean(activeStoryKey && activeStoryKey === lbl.storyKey));
      }

      lbl.obj.getWorldPosition(worldPosVec);

      // LOD: show Holy Family name pins when zoomed toward Center Island, filtered to Island 1, or active
      if (lbl.type === 'holyfamily') {
        const isHolyActive = activeStoryKey === 'jesus' || activeStoryKey === 'mary' || activeStoryKey === 'joseph' || activeStoryKey === 'manger';
        const isIsland1Filter = activeIslandFilter === 'island-01';
        const distToTarget = worldPosVec.distanceTo(controls.target);
        const closeToManger = camDist < (mobileMode ? 62 : 76) && distToTarget < 28;
        if (!isHolyActive && !isIsland1Filter && !closeToManger) {
          lbl.el.classList.add('label-culled');
          lbl.hidden = true;
          return;
        }
      }

      // LOD: show building pins when zoomed in, filtered to island, or selected
      if (lbl.type === 'building' && !isSelBuilding) {
        const isFilteredIsland = activeIslandFilter !== 'all' && lbl.islandId === activeIslandFilter;
        const distToTarget = worldPosVec.distanceTo(controls.target);
        const zoomedIn = camDist < (mobileMode ? 65 : 95) && distToTarget < 34;
        if (!isFilteredIsland && !zoomedIn) {
          lbl.el.classList.add('label-culled');
          lbl.hidden = true;
          return;
        }
      }

      // LOD: show second-level department pins when college selected, island filtered, or within medium zoom
      if (lbl.type === 'dept' && !isSelDept) {
        const isParentSelected = lbl.building && lbl.building.id === selectedBuildingId;
        const isFilteredIsland = activeIslandFilter !== 'all' && lbl.islandId === activeIslandFilter;
        const distToTarget = worldPosVec.distanceTo(controls.target);
        const zoomedIn = camDist < (mobileMode ? 105 : 155) && distToTarget < (mobileMode ? 52 : 78);
        if (!isParentSelected && !isFilteredIsland && !zoomedIn) {
          lbl.el.classList.add('label-culled');
          lbl.hidden = true;
          return;
        }
      }

      projVec.copy(worldPosVec).project(camera);
      if (projVec.z > 1) {
        lbl.el.classList.add('label-culled');
        lbl.hidden = true;
        return;
      }

      const sx = (projVec.x * 0.5 + 0.5) * vw;
      const sy = (-projVec.y * 0.5 + 0.5) * vh;
      const pad = lbl.hidden ? 6 : -2;
      const box = {
        left: sx - lbl.w * 0.5 - pad,
        right: sx + lbl.w * 0.5 + pad,
        top: sy - lbl.h * 0.5 - pad,
        bottom: sy + lbl.h * 0.5 + pad
      };

      let hit = false;
      for (const u of uiRects) {
        if (box.left < u.right && box.right > u.left && box.top < u.bottom && box.bottom > u.top) {
          hit = true;
          break;
        }
      }
      if (!hit && !isSel) {
        for (const p of placed) {
          if (box.left < p.right && box.right > p.left && box.top < p.bottom && box.bottom > p.top) {
            hit = true;
            break;
          }
        }
      }

      lbl.hidden = hit;
      lbl.el.classList.toggle('label-culled', hit);
      if (!hit) placed.push(box);
    });
  }

  /* ------------------------------------------------------------------------
     10. Camera Smooth Fly-To, Portrait Aspect & 3-Stage Bottom Sheet
     ------------------------------------------------------------------------ */
  let camAnim = null;
  let currentSheetStage = 'half';

  function setSheetStage(stage) {
    currentSheetStage = stage;
    document.body.dataset.sheetStage = stage;
    document.querySelectorAll('.sheet-stage-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sheetStage === stage);
    });
    const expandBtn = document.getElementById('detail-expand-toggle');
    if (expandBtn) {
      expandBtn.textContent = stage === 'full' ? '🔽 半開看 3D' : '🔼 全螢幕閱讀';
    }
  }
  setSheetStage('half');

  function getOverviewPose() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    if (isMobileViewport()) {
      const pScale = aspect < 1 ? Math.min(1.52, Math.max(1.06, 0.88 / Math.max(0.45, aspect))) : 1.05;
      const zShift = currentSheetStage === 'peek' ? 32 : 42;
      return {
        target: new THREE.Vector3(0, 0, zShift),
        offset: new THREE.Vector3(58 * pScale, 88 * pScale, 128 * pScale)
      };
    }
    return {
      target: new THREE.Vector3(0, 0, 32),
      offset: new THREE.Vector3(64, 92, 136)
    };
  }

  {
    const initPose = getOverviewPose();
    controls.target.copy(initPose.target);
    camera.position.copy(initPose.target).add(initPose.offset);
    controls.update();
  }

  function animateCameraTo(targetPos, camOffset, duration = 800) {
    camAnim = {
      startPos: camera.position.clone(),
      startTarget: controls.target.clone(),
      endTarget: targetPos.clone(),
      endPos: targetPos.clone().add(camOffset),
      t0: performance.now(),
      duration
    };
  }

  function flyToOverview() {
    stopTour();
    selectedBuildingId = null;
    activeDeptId = null;
    activeStoryKey = null;
    pausedStoryKey = null;
    activeIslandFilter = 'all';
    updateSelectionUI();
    renderSidebarIslandsTab();
    const pose = getOverviewPose();
    animateCameraTo(pose.target, pose.offset, 850);
  }

  function flyToIsland(islandId) {
    stopTour();
    pausedStoryKey = null;
    const entry = world.islandMap.get(islandId);
    if (!entry) return;
    activeIslandFilter = islandId;
    renderSidebarIslandsTab();
    const target = entry.worldPos.clone().setY(1.2);
    if (isMobileViewport()) {
      if (currentSheetStage === 'full') setSheetStage('half');
      target.z += currentSheetStage === 'peek' ? 2.0 : 6.0;
      target.y -= currentSheetStage === 'peek' ? 0.2 : 1.0;
      animateCameraTo(target, new THREE.Vector3(10, 26, 36), 750);
    } else {
      animateCameraTo(target, new THREE.Vector3(10, 25, 34), 750);
    }
  }

  function focusWorldPoint(pos, offset) {
    const target = pos.clone();
    if (isMobileViewport()) {
      if (currentSheetStage === 'peek') setSheetStage('half');
      target.y -= 1.0;
      target.z += 2.6;
    }
    animateCameraTo(target, offset, 700);
  }

  function selectBuilding(buildingId, deptId = null) {
    stopTour();
    const entry = world.buildingMap.get(buildingId);
    if (!entry) return;
    selectedBuildingId = buildingId;
    activeStoryKey = null;
    pausedStoryKey = null;
    activeDeptId = deptId;

    let focusPos = entry.worldPos.clone().setY(1.6);
    if (deptId && entry.wingMap.has(deptId)) {
      focusPos = entry.wingMap.get(deptId).worldPos.clone().setY(1.6);
      focusWorldPoint(focusPos, new THREE.Vector3(5.2, 8.2, 11.5));
    } else {
      focusWorldPoint(focusPos, new THREE.Vector3(7.2, 11.5, 16.5));
    }

    updateSelectionUI();
    renderDetailForBuilding(entry.data, entry.island);
  }

  function openStoryCard(storyKey, targetObj = null) {
    stopTour();
    const story = DATA.stories.find((s) => s.key === storyKey);
    if (!story) return;
    selectedBuildingId = null;
    activeDeptId = null;
    activeStoryKey = storyKey;

    const pauseable = storyKey === 'angels' || storyKey === 'shepherds' || storyKey === 'magi';
    pausedStoryKey = pauseable ? storyKey : null;

    if (targetObj) {
      const wp = new THREE.Vector3();
      targetObj.getWorldPosition(wp);
      if (storyKey === 'angels') {
        wp.y += 0.6;
        focusWorldPoint(wp, new THREE.Vector3(4.8, 2.2, 7.6));
      } else if (storyKey === 'jesus') {
        wp.y += 0.15;
        focusWorldPoint(wp, new THREE.Vector3(1.8, 2.2, 4.4));
      } else if (storyKey === 'mary') {
        wp.y += 0.65;
        focusWorldPoint(wp, new THREE.Vector3(-2.4, 2.1, 4.2));
      } else if (storyKey === 'joseph') {
        wp.y += 0.7;
        focusWorldPoint(wp, new THREE.Vector3(2.4, 2.1, 4.2));
      } else if (storyKey === 'shepherds' || storyKey === 'magi') {
        wp.y += 0.9;
        focusWorldPoint(wp, new THREE.Vector3(4.2, 3.2, 6.2));
      } else {
        wp.y = Math.min(wp.y + 1.2, 4.5);
        focusWorldPoint(wp, new THREE.Vector3(6.5, 8.5, 13.5));
      }
    } else {
      const isl = world.islandMap.get(story.islandId);
      if (isl) focusWorldPoint(isl.worldPos.clone().setY(1.5), new THREE.Vector3(8, 12, 18));
    }

    updateSelectionUI();
    renderDetailForStory(story);
  }

  function updateSelectionUI() {
    world.buildingMap.forEach((entry, id) => {
      const isSel = id === selectedBuildingId;
      entry.selectRing.opacity = isSel && !activeDeptId ? 0.92 : 0.0;
      entry.wingMap.forEach((w, dId) => {
        w.ringMat.opacity = isSel && activeDeptId === dId ? 0.95 : 0.0;
      });
    });

    document.querySelectorAll('.building-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.id === selectedBuildingId);
    });
    document.querySelectorAll('.b-dept-tag').forEach((tag) => {
      tag.classList.toggle('active', tag.dataset.bid === selectedBuildingId && tag.dataset.did === activeDeptId);
    });

    const hasDetail = Boolean(selectedBuildingId || activeStoryKey);
    document.body.classList.toggle('has-detail', hasDetail);
    if (!hasDetail) {
      document.getElementById('detail').hidden = true;
    }
  }

  /* ------------------------------------------------------------------------
     11. Blessing State, Optimistic UI & Google Sheets Apps Script Sync
     ------------------------------------------------------------------------ */
  const statsState = {
    totalBlessings: 0,
    units: {},
    visitedIslands: new Set(),
    celebrated: false,
    cooldownMap: new Map()
  };

  function getUnitStat(unitId) {
    if (!statsState.units[unitId]) {
      statsState.units[unitId] = { count: 0, breakdown: {} };
    }
    return statsState.units[unitId];
  }

  function getCollegeAggregateCount(b) {
    let sum = getUnitStat(b.id).count;
    (b.departments || []).forEach((d) => {
      sum += getUnitStat(d.id).count;
    });
    return sum;
  }

  let chapelReadSet = new Set();
  let secretRelicsFound = new Set();
  let secretClaimState = null;

  function loadLocalStorageState() {
    try {
      const vRaw = localStorage.getItem(DATA.config.storageKeys.visitedIslands);
      if (vRaw) JSON.parse(vRaw).forEach((id) => statsState.visitedIslands.add(id));
      statsState.celebrated = localStorage.getItem(DATA.config.storageKeys.celebrated) === '1';

      const crRaw = localStorage.getItem(DATA.config.storageKeys.chapelRead);
      if (crRaw) JSON.parse(crRaw).forEach((id) => chapelReadSet.add(id));

      const srRaw = localStorage.getItem(DATA.config.storageKeys.secretRelics);
      if (srRaw) JSON.parse(srRaw).forEach((id) => secretRelicsFound.add(id));

      const scRaw = localStorage.getItem(DATA.config.storageKeys.secretClaim);
      if (scRaw) secretClaimState = JSON.parse(scRaw);

      if (!DATA.config.appsScriptUrl) {
        const sRaw = localStorage.getItem(DATA.config.storageKeys.localStats);
        if (sRaw) {
          const parsed = JSON.parse(sRaw);
          statsState.units = parsed.units || {};
          statsState.totalBlessings = parsed.totalBlessings || 0;
        }
      }
    } catch (err) {
      console.warn('LocalStorage read failed:', err);
    }

    world.relicMap.forEach((entry, rid) => {
      if (secretRelicsFound.has(rid)) {
        entry.collected = true;
        entry.group.visible = false;
      }
    });
  }

  function saveLocalProgress() {
    try {
      localStorage.setItem(DATA.config.storageKeys.visitedIslands, JSON.stringify([...statsState.visitedIslands]));
      if (statsState.celebrated) localStorage.setItem(DATA.config.storageKeys.celebrated, '1');
      if (!DATA.config.appsScriptUrl) {
        localStorage.setItem(DATA.config.storageKeys.localStats, JSON.stringify({
          totalBlessings: statsState.totalBlessings,
          units: statsState.units
        }));
      }
    } catch (err) {
      console.warn('LocalStorage write failed:', err);
    }
  }

  function getClientTag() {
    try {
      let tag = localStorage.getItem('mmu_xmas_client_tag');
      if (!tag) {
        tag = 'c_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem('mmu_xmas_client_tag', tag);
      }
      return tag;
    } catch (_) {
      return 'c_anon';
    }
  }

  async function fetchBackendStats() {
    const url = DATA.config.appsScriptUrl;
    if (!url) {
      updateBackendBadges(false);
      refreshAllStatsUI();
      return;
    }
    try {
      const sep = url.includes('?') ? '&' : '?';
      const resp = await fetch(`${url}${sep}action=stats&t=${Date.now()}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      if (json && json.ok) {
        statsState.totalBlessings = Number(json.totalBlessings || 0);
        statsState.units = json.units || {};
        updateBackendBadges(true);
        refreshAllStatsUI();
      }
    } catch (err) {
      console.warn('Apps Script GET failed, keeping current state:', err);
      updateBackendBadges(false, true);
    }
  }

  function updateBackendBadges(isLive, hadError = false) {
    const badge = document.getElementById('backend-mode-badge');
    const helpStatus = document.getElementById('help-backend-status');
    if (isLive) {
      if (badge) { badge.textContent = '雲端即時統計中'; badge.classList.add('live'); }
      if (helpStatus) helpStatus.textContent = '已連線至 Google Sheets 雲端即時統計。';
    } else if (DATA.config.appsScriptUrl && hadError) {
      if (badge) { badge.textContent = '連線暫緩・本機保留'; badge.classList.remove('live'); }
      if (helpStatus) helpStatus.textContent = 'Apps Script 暫時無法連線，已自動切換本機保留模式。';
    } else {
      if (badge) { badge.textContent = '本機展示模式'; badge.classList.remove('live'); }
      if (helpStatus) helpStatus.textContent = '尚未填入 Apps Script 網址，目前以瀏覽器本機記憶展示（可隨時於 xmas-data.js 填入網址啟用全校雲端統計）。';
    }
  }

  function update3DStarGlow() {
    world.buildingMap.forEach((entry) => {
      const cnt = entry.data.departments
        ? getCollegeAggregateCount(entry.data)
        : getUnitStat(entry.data.id).count;
      const intensity = Math.min(2.4, 0.35 + cnt * 0.14);
      const scale = Math.min(1.75, 1.0 + Math.sqrt(cnt) * 0.12);
      entry.starMat.emissiveIntensity = intensity;
      entry.starBeacon.scale.setScalar(scale);

      entry.wingMap.forEach((w, dId) => {
        const dCnt = getUnitStat(dId).count;
        w.starMat.emissiveIntensity = Math.min(2.4, 0.4 + dCnt * 0.18);
        w.starMesh.scale.setScalar(Math.min(1.6, 1.0 + Math.sqrt(dCnt) * 0.14));
      });
    });

    world.islandMap.forEach((islEntry, islId) => {
      const lit = statsState.visitedIslands.has(islId);
      islEntry.pRingMat.opacity = lit ? 0.85 : 0.16;
    });
  }

  function refreshAllStatsUI() {
    document.getElementById('stat-total').textContent = statsState.totalBlessings.toLocaleString();
    document.getElementById('stat-visited').textContent = String(statsState.visitedIslands.size);
    update3DStarGlow();
    renderSidebarIslandsTab();
    renderProgressTab();
    if (selectedBuildingId && world.buildingMap.has(selectedBuildingId)) {
      const entry = world.buildingMap.get(selectedBuildingId);
      updateDetailBlessingCounts(entry.data);
    }
  }

  /* ------------------------------------------------------------------------
     12. Accessible Toast & Live Region Announcements
     ------------------------------------------------------------------------ */
  const toastRegion = document.getElementById('toast-region');
  const liveRegion = document.getElementById('aria-live-region');

  function hasOpenModalDialog() {
    return Boolean(document.querySelector('dialog[open]'));
  }

  function announce(msg) {
    if (typeof navigator.ariaNotify === 'function') {
      try { navigator.ariaNotify(msg); return; } catch (_) {}
    }
    if (liveRegion) {
      liveRegion.textContent = '';
      window.setTimeout(() => { liveRegion.textContent = msg; }, 30);
    }
  }

  function showToast(msg) {
    announce(msg);
    if (hasOpenModalDialog()) return; // Do not surface toasts behind a modal dialog

    const toast = document.createElement('div');
    toast.className = 'xmas-toast';
    toast.setAttribute('popover', 'manual');
    const txt = document.createElement('span');
    txt.textContent = msg;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'xmas-toast-close';
    closeBtn.setAttribute('aria-label', '關閉通知');
    closeBtn.textContent = '✕';

    toast.append(txt, closeBtn);
    toastRegion.appendChild(toast);
    if (typeof toast.showPopover === 'function') {
      try { toast.showPopover(); } catch (_) {}
    }

    let timer = null;
    const dismiss = () => {
      if (timer) clearTimeout(timer);
      if (typeof toast.hidePopover === 'function') {
        try { toast.hidePopover(); } catch (_) {}
      }
      toast.remove();
    };
    closeBtn.addEventListener('click', dismiss);

    const scheduleClose = () => {
      timer = window.setTimeout(() => {
        if (toast.contains(document.activeElement)) {
          scheduleClose(); // Pause dismissal while focused
        } else {
          dismiss();
        }
      }, 3600);
    };
    scheduleClose();
  }

  let relicBannerTimer = null;
  function dismissRelicDiscoveryBanner() {
    if (relicBannerTimer) {
      clearTimeout(relicBannerTimer);
      relicBannerTimer = null;
    }
    const banner = document.getElementById('relic-discovery-banner');
    if (banner) banner.hidden = true;
  }

  function showRelicDiscoveryBanner(relicData, found, total) {
    const banner = document.getElementById('relic-discovery-banner');
    if (!banner) return;
    const badgeEl = document.getElementById('relic-disc-badge');
    const iconEl = document.getElementById('relic-disc-icon');
    const titleEl = document.getElementById('relic-disc-title');
    const descEl = document.getElementById('relic-disc-desc');
    const dotsEl = document.getElementById('relic-disc-dots');

    const rem = total - found;
    if (badgeEl) badgeEl.textContent = `✨ 隱藏發現 ${found} / ${total}`;
    if (iconEl) iconEl.textContent = relicData.icon || '✦';
    if (titleEl) titleEl.textContent = `已尋獲「${relicData.name}」！`;
    if (descEl) {
      descEl.textContent = rem > 0
        ? `島嶼角落還有 ${rem} 件閃耀微光的神秘發光物，繼續探索收集全套聖禮吧！`
        : '您已集齊全部 3 件聖誕聖禮！';
    }
    if (dotsEl) {
      dotsEl.innerHTML = Array.from({ length: total }, (_, idx) => (
        `<span class="relic-dot${idx < found ? ' lit' : ''}">${idx < found ? '★' : '☆'}</span>`
      )).join('');
    }
    banner.hidden = false;
    announce(`隱藏發現 ${found}/${total}：已尋獲「${relicData.name}」，還有 ${rem} 件發光物等待探索`);

    if (relicBannerTimer) clearTimeout(relicBannerTimer);
    relicBannerTimer = window.setTimeout(() => {
      dismissRelicDiscoveryBanner();
    }, 5500);
  }

  async function submitBlessing(targetUnitId, blessingId) {
    const meta = world.unitMetaMap.get(targetUnitId);
    const blessing = DATA.blessings.find((b) => b.id === blessingId);
    if (!meta || !blessing) return;

    const now = Date.now();
    const last = statsState.cooldownMap.get(targetUnitId) || 0;
    const remain = DATA.config.cooldownMs - (now - last);
    const statusEl = document.getElementById('blessing-inline-status');
    if (remain > 0) {
      if (statusEl) statusEl.textContent = `⏳ 請稍候 ${Math.ceil(remain / 1000)} 秒再為「${meta.name}」送出下一份祝福。`;
      return;
    }
    statsState.cooldownMap.set(targetUnitId, now);

    // 1. Optimistic UI Update
    statsState.totalBlessings += 1;
    const st = getUnitStat(targetUnitId);
    st.count += 1;
    st.breakdown[blessingId] = (st.breakdown[blessingId] || 0) + 1;

    const newlyVisited = !statsState.visitedIslands.has(meta.islandId);
    statsState.visitedIslands.add(meta.islandId);
    saveLocalProgress();

    // 2. 3D Starlight Launch to Bethlehem Star
    starFx.launchBlessingStar(meta.starPos, new THREE.Vector3(0, 11.8, 0));
    refreshAllStatsUI();

    if (statusEl) {
      statusEl.textContent = `✨ 已為「${meta.name}」點亮祝福：${blessing.icon} ${blessing.text}`;
    }
    showToast(`🌟 祝福已送往「${meta.name}」！`);

    // Check 12-island completion celebration (launch unobstructed 10s Grand Finale!)
    if (newlyVisited && statsState.visitedIslands.size >= DATA.islands.length && !statsState.celebrated) {
      statsState.celebrated = true;
      saveLocalProgress();
      window.setTimeout(() => triggerGrandFinale({ isReplay: false }), 550);
    }

    // 3. Persist to Google Apps Script (text/plain avoids CORS preflight failure)
    const url = DATA.config.appsScriptUrl;
    if (url) {
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            targetUnitId,
            blessingId,
            clientTag: getClientTag()
          })
        });
        const json = await resp.json();
        if (json && json.ok) {
          if (typeof json.totalBlessings === 'number') statsState.totalBlessings = json.totalBlessings;
          if (typeof json.unitCount === 'number') getUnitStat(targetUnitId).count = json.unitCount;
          refreshAllStatsUI();
        }
      } catch (err) {
        console.warn('Apps Script POST failed:', err);
      }
    }
  }

  /* ------------------------------------------------------------------------
     13. Render Detail Card (#detail) for Units & Stories
     ------------------------------------------------------------------------ */
  function getActiveTargetUnitId(b) {
    if (b.departments && activeDeptId) return activeDeptId;
    return b.id;
  }

  function updateDetailBlessingCounts(b) {
    const targetId = getActiveTargetUnitId(b);
    const stat = getUnitStat(targetId);
    const targetLabel = b.departments && activeDeptId
      ? b.departments.find((d) => d.id === activeDeptId)?.name || b.name
      : (b.departments ? `${b.name}（全院）` : b.name);

    document.getElementById('blessing-target-name').textContent = targetLabel;
    document.getElementById('blessing-target-count').textContent = stat.count.toLocaleString();

    document.querySelectorAll('.blessing-btn').forEach((btn) => {
      const bid = btn.dataset.blessingId;
      const cntEl = btn.querySelector('.blessing-btn-cnt');
      if (cntEl) cntEl.textContent = String(stat.breakdown[bid] || 0);
    });

    document.querySelectorAll('.dept-pill').forEach((pill) => {
      const did = pill.dataset.deptId || '';
      const count = did ? getUnitStat(did).count : getUnitStat(b.id).count;
      const numSpan = pill.querySelector('.dept-pill-cnt');
      if (numSpan) numSpan.textContent = String(count);
    });
  }

  function renderDetailForBuilding(b, isl) {
    const detailEl = document.getElementById('detail');
    detailEl.hidden = false;

    document.getElementById('detail-icon-box').textContent = isl.isCollege ? '🏛️' : (isl.isCenter ? '🌟' : '🕯️');
    const badgeEl = document.getElementById('detail-island-badge');
    badgeEl.textContent = `${String(isl.number).padStart(2, '0')} 號島`;
    badgeEl.style.background = isl.color;
    badgeEl.style.color = '#0f172a';
    document.getElementById('detail-excel-badge').textContent = `位置 ${isl.excelCell}`;
    document.getElementById('detail-title').textContent = b.name;
    document.getElementById('detail-who').textContent = b.who;
    document.getElementById('detail-plain').textContent = b.summary;

    const deptWrap = document.getElementById('detail-dept-switcher');
    const deptPillsEl = document.getElementById('detail-dept-pills');
    const deptDescEl = document.getElementById('detail-dept-desc');
    if (b.departments && b.departments.length > 0) {
      deptWrap.hidden = false;
      const pills = [
        { id: null, label: `🌟 整個${b.name}`, desc: b.summary, url: b.url },
        ...b.departments.map((d) => ({ id: d.id, label: d.name, desc: d.desc, url: d.url }))
      ];
      deptPillsEl.innerHTML = pills.map((p) => {
        const isAct = (activeDeptId || null) === p.id;
        return `<button type="button" class="dept-pill ${isAct ? 'active' : ''}" data-dept-id="${p.id || ''}">${p.label} (<span class="dept-pill-cnt">0</span>)</button>`;
      }).join('');

      const activeObj = pills.find((p) => p.id === (activeDeptId || null)) || pills[0];
      deptDescEl.textContent = activeObj.desc;
      const officialLinkEl = document.getElementById('detail-official-link');
      officialLinkEl.href = activeObj.url || b.url;
      officialLinkEl.textContent = `${activeObj.id ? activeObj.label : b.name}官網 ↗`;

      deptPillsEl.querySelectorAll('.dept-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectBuilding(b.id, btn.dataset.deptId || null);
        });
      });
    } else {
      deptWrap.hidden = true;
      const officialLinkEl = document.getElementById('detail-official-link');
      officialLinkEl.href = b.url || DATA.meta.officialUrl;
      officialLinkEl.textContent = `${b.name}官網 ↗`;
    }

    document.getElementById('detail-blessing-box').hidden = false;
    document.getElementById('detail-story-box').hidden = true;
    document.getElementById('detail-official-link').hidden = false;
    document.getElementById('blessing-inline-status').textContent = '';

    const btnsEl = document.getElementById('blessing-buttons');
    btnsEl.innerHTML = DATA.blessings.map((bl) => `
      <button type="button" class="blessing-btn" data-blessing-id="${bl.id}">
        <span>${bl.icon} ${bl.text}</span>
        <span class="blessing-btn-cnt">0</span>
      </button>
    `).join('');

    btnsEl.querySelectorAll('.blessing-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        submitBlessing(getActiveTargetUnitId(b), btn.dataset.blessingId);
      });
    });

    updateDetailBlessingCounts(b);
  }

  function renderDetailForStory(story) {
    const detailEl = document.getElementById('detail');
    detailEl.hidden = false;
    document.getElementById('detail-icon-box').textContent = story.icon;
    const badgeEl = document.getElementById('detail-island-badge');
    badgeEl.textContent = story.badge;
    badgeEl.style.background = '#f5c451';
    badgeEl.style.color = '#0f172a';
    document.getElementById('detail-excel-badge').textContent = '伯利恆故事';
    document.getElementById('detail-title').textContent = story.title;
    document.getElementById('detail-who').textContent = story.subtitle;
    document.getElementById('detail-plain').textContent = story.body;

    document.getElementById('detail-dept-switcher').hidden = true;
    document.getElementById('detail-blessing-box').hidden = true;
    document.getElementById('detail-story-box').hidden = false;
    document.getElementById('detail-official-link').hidden = true;

    const pauseNoteEl = document.getElementById('detail-story-pause-note');
    if (pauseNoteEl) {
      pauseNoteEl.hidden = pausedStoryKey !== story.key;
    }

    const singleVerseEl = document.getElementById('detail-story-verse');
    const versesListEl = document.getElementById('detail-story-verses');
    if (Array.isArray(story.verses) && story.verses.length > 0) {
      singleVerseEl.hidden = true;
      versesListEl.hidden = false;
      versesListEl.innerHTML = `<div class="story-verses-heading">📖 聖誕節精選經文</div>` + story.verses.map((v) => `
        <div class="story-verse-item">
          <div class="story-verse-text">「${v.text}」</div>
          <span class="story-verse-ref">${v.ref}</span>
        </div>
      `).join('');
    } else {
      versesListEl.hidden = true;
      versesListEl.innerHTML = '';
      singleVerseEl.hidden = false;
      singleVerseEl.textContent = story.verse || '';
    }
  }

  /* ------------------------------------------------------------------------
     14. Sidebar Tabs Rendering (12 Islands, Stories, Progress)
     ------------------------------------------------------------------------ */
  const allBuildingsFlat = [];
  DATA.islands.forEach((isl) => isl.buildings.forEach((b) => allBuildingsFlat.push({ isl, b })));

  function renderSidebarIslandsTab() {
    const chipsEl = document.getElementById('island-chips');
    const listEl = document.getElementById('buildings-list');
    const query = (document.getElementById('building-search').value || '').trim().toLowerCase();

    chipsEl.innerHTML = [
      `<button type="button" class="island-chip ${activeIslandFilter === 'all' ? 'active' : ''}" data-isl="all">全部 12 島</button>`,
      ...DATA.islands.map((isl) => `
        <button type="button" class="island-chip ${activeIslandFilter === isl.id ? 'active' : ''}" data-isl="${isl.id}">
          ${String(isl.number).padStart(2, '0')} ${isl.short.split('（')[0]}
        </button>
      `)
    ].join('');

    chipsEl.querySelectorAll('.island-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeIslandFilter = btn.dataset.isl;
        if (activeIslandFilter !== 'all') flyToIsland(activeIslandFilter);
        renderSidebarIslandsTab();
      });
    });

    const htmlParts = [];
    DATA.islands.forEach((isl) => {
      if (activeIslandFilter !== 'all' && activeIslandFilter !== isl.id) return;
      const matched = isl.buildings.filter((b) => {
        if (!query) return true;
        const deptNames = (b.departments || []).map((d) => d.name).join(' ');
        return (`${isl.name} ${b.name} ${b.summary} ${deptNames}`).toLowerCase().includes(query);
      });
      if (matched.length === 0) return;

      const isLit = statsState.visitedIslands.has(isl.id);
      const cardsHtml = matched.map((b) => {
        const cnt = b.departments ? getCollegeAggregateCount(b) : getUnitStat(b.id).count;
        const deptHtml = b.departments
          ? `<div class="b-depts-mini">${b.departments.map((d) => `<button type="button" class="b-dept-tag ${selectedBuildingId === b.id && activeDeptId === d.id ? 'active' : ''}" data-bid="${b.id}" data-did="${d.id}">${d.name} (${getUnitStat(d.id).count})</button>`).join('')}</div>`
          : '';
        return `
          <div class="building-card-wrap">
            <button type="button" class="building-card ${selectedBuildingId === b.id ? 'selected' : ''}" data-id="${b.id}">
              <div class="b-top">
                <span class="b-name">${b.name}</span>
                <span class="b-count">🌟 ${cnt}</span>
              </div>
              <div class="b-plain">${b.summary}</div>
            </button>
            ${deptHtml}
          </div>
        `;
      }).join('');

      htmlParts.push(`
        <div class="island-group">
          <div class="island-group-header" data-isl="${isl.id}" style="border-left-color:${isl.color}">
            <div>
              <div class="island-group-title">${isl.name}</div>
              <div class="island-group-sub">Excel ${isl.excelCell} · ${isl.isCenter ? '十字架交會中心' : `座標 (${isl.gx}, ${isl.gz})`}</div>
            </div>
            <span class="island-visited-badge ${isLit ? 'done' : ''}">${isLit ? '✨ 已祝福' : '待探索'}</span>
          </div>
          ${cardsHtml}
        </div>
      `);
    });

    listEl.innerHTML = htmlParts.length ? htmlParts.join('') : '<p style="padding:14px;color:var(--text-muted);font-size:13px;">找不到符合關鍵字的單位或系所。</p>';

    listEl.querySelectorAll('.island-group-header').forEach((hdr) => {
      hdr.addEventListener('click', () => flyToIsland(hdr.dataset.isl));
    });
    listEl.querySelectorAll('.building-card').forEach((card) => {
      card.addEventListener('click', () => selectBuilding(card.dataset.id));
    });
    listEl.querySelectorAll('.b-dept-tag').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectBuilding(btn.dataset.bid, btn.dataset.did);
      });
    });
  }

  function renderStoriesTab() {
    const el = document.getElementById('stories-list');
    el.innerHTML = DATA.stories.map((st) => `
      <button type="button" class="story-card" data-story-key="${st.key}">
        <span class="story-card-icon" aria-hidden="true">${st.icon}</span>
        <div>
          <div class="story-card-title">${st.title}</div>
          <div class="story-card-sub">${st.subtitle}</div>
          <div class="story-card-body">${st.body}</div>
        </div>
      </button>
    `).join('');

    el.querySelectorAll('.story-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.storyKey;
        const targetObj = key === 'manger' ? world.manger.mangerGroup
          : key === 'jesus' ? world.manger.jesusGroup
          : key === 'mary' ? world.manger.maryGroup
          : key === 'joseph' ? world.manger.josephGroup
          : key === 'angels' ? people.featured.angelLead
          : key === 'shepherds' ? people.featured.shepherd1
          : key === 'magi' ? people.featured.magiLead
          : null;
        openStoryCard(key, targetObj);
      });
    });
  }

  function renderProgressTab() {
    const el = document.getElementById('progress-content');
    const visited = statsState.visitedIslands.size;
    const total = DATA.islands.length;
    const pct = Math.round((visited / total) * 100);

    const gridHtml = DATA.islands.map((isl) => {
      const lit = statsState.visitedIslands.has(isl.id);
      return `
        <button type="button" class="progress-island-btn ${lit ? 'lit' : ''}" data-isl="${isl.id}">
          <div><strong>${String(isl.number).padStart(2, '0')} ${isl.short}</strong></div>
          <div class="progress-island-status">${lit ? '🌟 已送出祝福' : '○ 尚未點亮'}</div>
        </button>
      `;
    }).join('');

    const showReplayCta = visited >= total || statsState.celebrated || isPreviewFinale;
    const replayLabel = visited >= total || statsState.celebrated ? '🎆 重播 12 島點燈大秀' : '🎆 預覽 12 島點燈大秀';

    el.innerHTML = `
      <div class="progress-summary-box">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>我的十字架點亮進度</strong>
          <strong style="color:var(--xmas-gold);">${visited} / ${total} 島 (${pct}%)</strong>
        </div>
        <div class="progress-bar-bg"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
        <p class="progress-summary-desc">
          ${visited >= total ? '🎆 恭喜您已走遍並點亮全部 12 座十字架島嶼！極光與金光外環已為您常駐點亮。' : '每當您為任一座島上的單位送出聖誕祝福，該座島嶼便會點亮並記錄在此；集滿 12 島將施放全島星光極光煙火大秀！'}
        </p>
        ${showReplayCta ? `<button type="button" id="btn-progress-replay-finale" class="progress-replay-btn">${replayLabel}</button>` : ''}
        ${(secretRelicsFound.size >= (DATA.secretRelics || []).length || isPreviewSecret) ? `<button type="button" id="btn-progress-open-secret" class="progress-replay-btn" style="margin-top:6px;">🌠 查看東方尋星專屬特別卡</button>` : ''}
      </div>
      <div class="progress-grid">${gridHtml}</div>
    `;

    const replayBtn = document.getElementById('btn-progress-replay-finale');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        triggerGrandFinale({ isReplay: true, isPreview: isPreviewFinale && visited < total });
      });
    }
    const secretBtn = document.getElementById('btn-progress-open-secret');
    if (secretBtn) {
      secretBtn.addEventListener('click', () => {
        openSecretRewardDialog({ isPreview: isPreviewSecret && secretRelicsFound.size < (DATA.secretRelics || []).length });
      });
    }

    el.querySelectorAll('.progress-island-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const isl = DATA.islands.find((i) => i.id === btn.dataset.isl);
        if (isl && isl.buildings.length > 0) {
          selectBuilding(isl.buildings[0].id);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     15. Guided "Bethlehem Night" 4-Act Auto Tour
     ------------------------------------------------------------------------ */
  let tourState = { active: false, actIndex: 0, actStart: 0 };

  function startTour(actIdx = 0) {
    pausedStoryKey = null;
    tourState = { active: true, actIndex: actIdx, actStart: performance.now() };
    document.getElementById('tour-bar').hidden = false;
    document.getElementById('btn-tour').classList.add('playing');
    applyTourAct(actIdx);
  }

  function applyTourAct(idx) {
    const act = DATA.tourActs[idx];
    if (!act) { stopTour(); return; }
    tourState.actIndex = idx;
    tourState.actStart = performance.now();
    document.getElementById('tour-step-badge').textContent = `${idx + 1} / ${DATA.tourActs.length}`;
    document.getElementById('tour-title').textContent = act.title;
    document.getElementById('tour-caption').textContent = act.caption;
    animateCameraTo(new THREE.Vector3(...act.target), new THREE.Vector3(...act.offset), 1300);
  }

  function stopTour() {
    if (!tourState.active) return;
    tourState.active = false;
    document.getElementById('tour-bar').hidden = true;
    document.getElementById('btn-tour').classList.remove('playing');
  }

  function updateTour() {
    if (!tourState.active) return;
    const act = DATA.tourActs[tourState.actIndex];
    const elapsed = performance.now() - tourState.actStart;
    const pct = Math.min(100, (elapsed / act.duration) * 100);
    document.getElementById('tour-progress-fill').style.width = `${pct}%`;
    if (elapsed >= act.duration) {
      if (tourState.actIndex + 1 < DATA.tourActs.length) {
        applyTourAct(tourState.actIndex + 1);
      } else {
        stopTour();
        showToast('✨ 「伯利恆之夜」導覽已完成，歡迎點擊各單位送上祝福！');
      }
    }
  }

  /* ------------------------------------------------------------------------
     16. 3-Track Pure Instrumental MP3 Audio Player & Playlist Dialog
     ------------------------------------------------------------------------ */
  const audioEl = new Audio();
  audioEl.preload = 'metadata';
  let currentTrackIndex = 0;
  let audioPlaying = false;
  let playlistSeeking = false;

  function formatAudioTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function syncPlaylistProgress(forceSlider = false) {
    const tr = DATA.tracks[currentTrackIndex];
    const curEl = document.getElementById('playlist-time-current');
    const totEl = document.getElementById('playlist-time-total');
    const seekEl = document.getElementById('playlist-seek');
    if (curEl) curEl.textContent = formatAudioTime(audioEl.currentTime);
    const hasDur = Number.isFinite(audioEl.duration) && audioEl.duration > 0;
    if (totEl) totEl.textContent = hasDur ? formatAudioTime(audioEl.duration) : (tr ? tr.duration : '0:00');
    if (seekEl && (!playlistSeeking || forceSlider)) {
      seekEl.value = hasDur ? String(((audioEl.currentTime / audioEl.duration) * 100).toFixed(1)) : '0';
    }
  }

  function loadTrack(idx, autoPlay = false) {
    currentTrackIndex = (idx + DATA.tracks.length) % DATA.tracks.length;
    const tr = DATA.tracks[currentTrackIndex];
    audioEl.src = tr.src;
    document.getElementById('audio-track-label').textContent = `${tr.num} ${tr.title}`;
    const seekEl = document.getElementById('playlist-seek');
    const curEl = document.getElementById('playlist-time-current');
    const totEl = document.getElementById('playlist-time-total');
    if (seekEl) seekEl.value = '0';
    if (curEl) curEl.textContent = '0:00';
    if (totEl) totEl.textContent = tr.duration || '0:00';
    renderPlaylistDialogContent();
    if (autoPlay) {
      audioEl.play().then(() => {
        audioPlaying = true;
        updateAudioUI();
      }).catch(() => {
        audioPlaying = false;
        updateAudioUI();
      });
    } else {
      updateAudioUI();
    }
  }

  function updateAudioUI() {
    const icon = document.getElementById('audio-play-icon');
    const toggleBtn = document.getElementById('btn-audio-toggle');
    const muteBtn = document.getElementById('btn-audio-mute');
    icon.textContent = audioPlaying ? '⏸' : '▶';
    toggleBtn.classList.toggle('playing', audioPlaying);
    muteBtn.textContent = audioEl.muted ? '🔇' : '🔊';

    const playlistToggle = document.getElementById('btn-playlist-toggle');
    if (playlistToggle) {
      playlistToggle.textContent = audioPlaying ? '⏸ 暫停' : '▶ 播放';
      playlistToggle.classList.toggle('playing', audioPlaying);
    }
    const activeStatePill = document.querySelector('#playlist-track-list .playlist-track-btn.active .playlist-track-state');
    if (activeStatePill) {
      activeStatePill.textContent = audioPlaying ? '▶ 播放中' : '⏸ 已暫停';
    }
  }

  function togglePlayPause() {
    if (!audioEl.src) loadTrack(0, false);
    if (audioPlaying) {
      audioEl.pause();
      audioPlaying = false;
      updateAudioUI();
    } else {
      audioEl.play().then(() => {
        audioPlaying = true;
        updateAudioUI();
      }).catch((err) => {
        console.warn('Audio playback blocked:', err);
        showToast('🎵 請再點一下播放按鈕開啟音樂');
      });
    }
  }

  audioEl.addEventListener('ended', () => {
    loadTrack(currentTrackIndex + 1, true);
  });
  audioEl.addEventListener('timeupdate', () => syncPlaylistProgress(false));
  audioEl.addEventListener('loadedmetadata', () => syncPlaylistProgress(false));

  function renderPlaylistDialogContent() {
    const listEl = document.getElementById('playlist-track-list');
    const tr = DATA.tracks[currentTrackIndex];
    document.getElementById('playlist-style-badge').textContent = tr.styleLabel;
    document.getElementById('playlist-now-title').textContent = `${tr.num} ${tr.title}`;
    document.getElementById('playlist-now-en').textContent = tr.enTitle;
    document.getElementById('playlist-concept').textContent = tr.concept;

    listEl.innerHTML = DATA.tracks.map((t, i) => {
      const isActive = i === currentTrackIndex;
      const stateBadge = isActive
        ? `<span class="playlist-track-state">${audioPlaying ? '▶ 播放中' : '⏸ 已暫停'}</span>`
        : '';
      return `
        <button type="button" class="playlist-track-btn ${isActive ? 'active' : ''}" data-track-idx="${i}">
          <span class="playlist-track-main">
            <span class="playlist-track-title">${t.num} ${t.title}</span>
            <span class="playlist-track-sub">${t.enTitle}</span>
          </span>
          <span class="playlist-track-meta">
            ${stateBadge}
            <span class="playlist-track-dur">${t.duration}</span>
          </span>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.playlist-track-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.trackIdx);
        if (idx === currentTrackIndex) {
          togglePlayPause();
        } else {
          loadTrack(idx, true);
        }
      });
    });

    syncPlaylistProgress(true);
    updateAudioUI();
  }

  loadTrack(0, false);

  /* ------------------------------------------------------------------------
     17. Native <dialog> Light-Dismiss Fallback & UI Event Bindings
     ------------------------------------------------------------------------ */
  // Pointer-position light-dismiss fallback for browsers without closedby="any" (e.g., Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dlg) => {
      let pressedOutside = false;
      dlg.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dlg); });
      dlg.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dlg)) dlg.close(''); });
    });
  }

  // 12-Island Grand Finale Show, Web Audio Festive Chimes & PNG Commemorative Card
  const isPreviewFinale = new URLSearchParams(window.location.search).get('previewFinale') === '1';
  const isPreviewSecret = new URLSearchParams(window.location.search).get('previewSecret') === '1';
  let radiantCompleted = false;
  let finaleState = null;
  let chimeCtx = null;
  let lastFireworkSfxAt = 0;

  function playFinaleAudioCue(cue) {
    if (audioEl.muted) return;
    if (cue === 'firework') {
      const nowMs = performance.now();
      if (nowMs - lastFireworkSfxAt < 110) return;
      lastFireworkSfxAt = nowMs;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!chimeCtx) chimeCtx = new AC();
      if (chimeCtx.state === 'suspended') chimeCtx.resume();
      const now = chimeCtx.currentTime;

      function playTone(freq, startOffset, dur, vol = 0.08, type = 'sine') {
        const osc = chimeCtx.createOscillator();
        const gain = chimeCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.0001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(vol, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
        osc.connect(gain);
        gain.connect(chimeCtx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur + 0.04);
      }

      if (cue === 'convergence') {
        [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          playTone(f, i * 0.19, 0.9, 0.065, 'triangle');
        });
      } else if (cue === 'climax') {
        playTone(261.63, 0, 2.6, 0.08, 'sine');
        [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => {
          playTone(f, i * 0.03, 2.2, 0.075, 'sine');
          playTone(f * 2, i * 0.03, 1.5, 0.03, 'triangle');
        });
      } else if (cue === 'firework') {
        const bufSize = Math.floor(chimeCtx.sampleRate * 0.16);
        const buf = chimeCtx.createBuffer(1, bufSize, chimeCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
        const noise = chimeCtx.createBufferSource();
        noise.buffer = buf;
        const filter = chimeCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        const nGain = chimeCtx.createGain();
        nGain.gain.value = 0.09;
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(chimeCtx.destination);
        noise.start(now);

        const sparkleFreq = 1318 + Math.random() * 780;
        playTone(sparkleFreq, 0.02, 0.55, 0.045, 'triangle');
      }
    } catch (err) {
      // Ignore audio errors on restricted browsers
    }
  }

  function activateRadiantCompletedState(unlockReplay = true) {
    radiantCompleted = true;
    env.setRadiantLevel(1.0);
    const replayHud = document.getElementById('btn-replay-finale');
    if (replayHud && unlockReplay) {
      replayHud.hidden = false;
    }
  }

  let currentCardVerseIdx = 0;

  function getCardVerses() {
    return (Array.isArray(DATA.cardVerses) && DATA.cardVerses.length > 0)
      ? DATA.cardVerses
      : [{ id: 'V01', ref: '路加福音 2:14', text: '在至高之處榮耀歸與神！在地上平安歸與祂所喜悅的人！' }];
  }

  function renderCelebrationVerse() {
    const verses = getCardVerses();
    if (currentCardVerseIdx < 0 || currentCardVerseIdx >= verses.length) {
      currentCardVerseIdx = 0;
    }
    const v = verses[currentCardVerseIdx];
    const tEl = document.getElementById('celebration-verse-text');
    const rEl = document.getElementById('celebration-verse-ref');
    const iEl = document.getElementById('celebration-verse-index');
    if (tEl) tEl.textContent = `「${v.text}」`;
    if (rEl) rEl.textContent = `— ${v.ref} —`;
    if (iEl) iEl.textContent = `${currentCardVerseIdx + 1} / ${verses.length}`;
  }

  function pickRandomCardVerse(excludeCurrent = false) {
    const verses = getCardVerses();
    if (verses.length <= 1) {
      currentCardVerseIdx = 0;
      renderCelebrationVerse();
      return;
    }
    let nextIdx = Math.floor(Math.random() * verses.length);
    if (excludeCurrent && nextIdx === currentCardVerseIdx) {
      nextIdx = (currentCardVerseIdx + 1 + Math.floor(Math.random() * (verses.length - 1))) % verses.length;
    }
    currentCardVerseIdx = nextIdx;
    renderCelebrationVerse();
  }

  function populateCelebrationDialog() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    const dEl = document.getElementById('celebration-date');
    const cEl = document.getElementById('celebration-total-count');
    if (dEl) dEl.textContent = dateStr;
    if (cEl) cEl.textContent = Number(statsState.totalBlessings || 0).toLocaleString('zh-TW');
    pickRandomCardVerse(false);
  }

  function finishGrandFinale() {
    if (!finaleState) return;
    finaleState = null;
    document.body.classList.remove('finale-active');
    const banner = document.getElementById('finale-banner');
    if (banner) banner.hidden = true;

    activateRadiantCompletedState(true);
    world.manger.starMesh.scale.setScalar(1);
    world.manger.starMesh.material.emissiveIntensity = 1.8;
    world.manger.beamMesh.scale.set(1, 1, 1);
    world.manger.beamMesh.material.opacity = 0.11;
    renderProgressTab();

    populateCelebrationDialog();
    const celeb = document.getElementById('celebration-dialog');
    if (celeb && !celeb.open && typeof celeb.showModal === 'function') {
      celeb.showModal();
    }
  }

  function triggerGrandFinale({ isReplay = false, isPreview = false } = {}) {
    stopTour();
    closeDetailCard();
    document.body.classList.add('finale-active');
    const banner = document.getElementById('finale-banner');
    const bannerTitle = document.getElementById('finale-banner-title');
    if (banner) banner.hidden = false;
    if (bannerTitle) {
      bannerTitle.textContent = isReplay
        ? '重溫伯利恆十字架・12 道光束匯聚天穹'
        : '12 座十字架島嶼全數點亮・伯利恆星光盛大匯聚';
    }

    if (prefersReducedMotion) {
      finaleState = { reduced: true, start: performance.now(), isPreview };
      env.setRadiantLevel(0.85);
      playFinaleAudioCue('climax');
      window.setTimeout(() => finishGrandFinale(), 1100);
      return;
    }

    const offset = isMobileViewport() ? new THREE.Vector3(74, 96, 166) : new THREE.Vector3(78, 92, 162);
    animateCameraTo(new THREE.Vector3(0, 12, 30), offset, 1850);
    playFinaleAudioCue('convergence');

    // Sort outer cross arms -> Island 1 center so light beams surge inward majestically
    const islandEntries = [...world.islandMap.values()].sort((a, b) => {
      const da = Math.hypot(a.worldPos.x, a.worldPos.z);
      const db = Math.hypot(b.worldPos.x, b.worldPos.z);
      return db - da;
    });
    const fireworkSchedule = [
      // Wave 1 (2.65s - 3.15s): Center giant willow + East/West cross arms
      { time: 2650, x: 0, z: 0, apex: 54, c1: 0xfef08a, c2: 0xf97316, style: 'willow', scale: 1.3 },
      { time: 2950, x: -46, z: 0, apex: 42, c1: 0x38bdf8, c2: 0xfef08a, style: 'chrysanthemum', scale: 1.1 },
      { time: 3150, x: 46, z: 0, apex: 42, c1: 0xf43f5e, c2: 0xfde047, style: 'chrysanthemum', scale: 1.1 },

      // Wave 2 (3.50s - 4.15s): Full North-to-South Cross Spine Cascade
      { time: 3500, x: 0, z: -50, apex: 44, c1: 0x34d399, c2: 0xfef08a, style: 'ring_star', scale: 1.15 },
      { time: 3660, x: 0, z: -24, apex: 46, c1: 0xfef08a, c2: 0xffffff, style: 'chrysanthemum', scale: 1.1 },
      { time: 3820, x: 0, z: 30, apex: 48, c1: 0xf59e0b, c2: 0xf472b6, style: 'ring_star', scale: 1.18 },
      { time: 3980, x: 0, z: 78, apex: 46, c1: 0x60a5fa, c2: 0xffffff, style: 'chrysanthemum', scale: 1.15 },
      { time: 4150, x: 0, z: 128, apex: 46, c1: 0xa78bfa, c2: 0xfef08a, style: 'willow', scale: 1.2 },

      // Wave 3 (4.50s - 5.15s): Cross diagonals & flank ring-stars
      { time: 4500, x: -32, z: -26, apex: 45, c1: 0xfef08a, c2: 0x34d399, style: 'ring_star', scale: 1.12 },
      { time: 4660, x: 32, z: -26, apex: 45, c1: 0xfb7185, c2: 0xfef08a, style: 'ring_star', scale: 1.12 },
      { time: 4820, x: -36, z: 42, apex: 47, c1: 0x38bdf8, c2: 0xffffff, style: 'chrysanthemum', scale: 1.15 },
      { time: 4980, x: 36, z: 42, apex: 47, c1: 0xf59e0b, c2: 0xfde047, style: 'chrysanthemum', scale: 1.15 },
      { time: 5150, x: 0, z: 52, apex: 52, c1: 0xf43f5e, c2: 0xffffff, style: 'ring_star', scale: 1.22 },

      // Wave 4 (5.55s - 6.20s): Southern Academies Fan
      { time: 5550, x: -24, z: 84, apex: 44, c1: 0x34d399, c2: 0xfef08a, style: 'chrysanthemum', scale: 1.1 },
      { time: 5710, x: 24, z: 84, apex: 44, c1: 0x60a5fa, c2: 0xfde047, style: 'chrysanthemum', scale: 1.1 },
      { time: 5870, x: 0, z: 106, apex: 50, c1: 0xfde047, c2: 0xf472b6, style: 'ring_star', scale: 1.22 },
      { time: 6030, x: -30, z: 130, apex: 42, c1: 0xf43f5e, c2: 0xffffff, style: 'chrysanthemum', scale: 1.08 },
      { time: 6200, x: 30, z: 130, apex: 42, c1: 0x38bdf8, c2: 0xfef08a, style: 'chrysanthemum', scale: 1.08 },

      // Wave 5 (6.60s - 7.25s): High-altitude Weeping Willows framing the Cross
      { time: 6600, x: -54, z: 6, apex: 49, c1: 0xfef08a, c2: 0xf59e0b, style: 'willow', scale: 1.2 },
      { time: 6760, x: 54, z: 6, apex: 49, c1: 0xfef08a, c2: 0x38bdf8, style: 'willow', scale: 1.2 },
      { time: 6920, x: 0, z: -44, apex: 52, c1: 0xfde047, c2: 0xffffff, style: 'willow', scale: 1.22 },
      { time: 7080, x: 0, z: 24, apex: 56, c1: 0xfbbf24, c2: 0xf43f5e, style: 'willow', scale: 1.26 },
      { time: 7250, x: 0, z: 118, apex: 48, c1: 0xfef08a, c2: 0xa78bfa, style: 'willow', scale: 1.2 },

      // Wave 6 (7.60s - 8.10s): Rapid 4-corner Crescendo
      { time: 7600, x: -42, z: -18, apex: 44, c1: 0x34d399, c2: 0xffffff, style: 'chrysanthemum', scale: 1.15 },
      { time: 7760, x: 42, z: -18, apex: 44, c1: 0xf43f5e, c2: 0xfef08a, style: 'chrysanthemum', scale: 1.15 },
      { time: 7930, x: -42, z: 68, apex: 44, c1: 0x38bdf8, c2: 0xfde047, style: 'ring_star', scale: 1.18 },
      { time: 8100, x: 42, z: 68, apex: 44, c1: 0xa78bfa, c2: 0xffffff, style: 'ring_star', scale: 1.18 },

      // Wave 7 (8.40s - 9.15s): Grand Finale Salvo Crest
      { time: 8400, x: -54, z: 0, apex: 48, c1: 0xfde047, c2: 0x38bdf8, style: 'chrysanthemum', scale: 1.25 },
      { time: 8450, x: 54, z: 0, apex: 48, c1: 0xf43f5e, c2: 0xffffff, style: 'chrysanthemum', scale: 1.25 },
      { time: 8550, x: 0, z: -52, apex: 50, c1: 0x34d399, c2: 0xfef08a, style: 'ring_star', scale: 1.25 },
      { time: 8650, x: 0, z: 64, apex: 52, c1: 0x60a5fa, c2: 0xfef08a, style: 'ring_star', scale: 1.25 },
      { time: 8780, x: 0, z: 132, apex: 48, c1: 0xa78bfa, c2: 0xfde047, style: 'chrysanthemum', scale: 1.25 },
      { time: 8900, x: -26, z: 28, apex: 54, c1: 0xfb923c, c2: 0xffffff, style: 'chrysanthemum', scale: 1.28 },
      { time: 8960, x: 26, z: 28, apex: 54, c1: 0xf472b6, c2: 0xfef08a, style: 'chrysanthemum', scale: 1.28 },
      { time: 9150, x: 0, z: 0, apex: 62, c1: 0xffffff, c2: 0xf5c451, style: 'willow', scale: 1.38 }
    ];

    finaleState = {
      reduced: false,
      start: performance.now(),
      isPreview,
      islandSent: new Array(islandEntries.length).fill(false),
      islandWaveLit: new Array(islandEntries.length).fill(false),
      islandEntries,
      climaxTriggered: false,
      finaleEchoWaveSent: false,
      rocketsSent: new Array(fireworkSchedule.length).fill(false),
      fireworkSchedule
    };
  }

  function updateGrandFinale(now, elapsed) {
    if (!finaleState || finaleState.reduced) return;
    const tMs = now - finaleState.start;

    // 0.12s - 1.75s: All 12 islands ignite and project bright convergence beams to Island 1 Star
    finaleState.islandEntries.forEach((isl, idx) => {
      if (!finaleState.islandSent[idx] && tMs >= 120 + idx * 115) {
        finaleState.islandSent[idx] = true;
        isl.pRingMat.opacity = 1.0;
        const beamColor = isl.data && isl.data.color ? isl.data.color : 0xfef08a;
        starFx.launchConvergenceBeam(isl.worldPos.clone().setY(3.2), new THREE.Vector3(0, 11.8, 0), beamColor, 1280);
      }
    });

    // 2.20s: Bethlehem Star Climax -> Starlight Dome + 3 Full-World Shockwaves + 3 Aurora Curtains + 1,100 Gold Snow
    if (!finaleState.climaxTriggered && tMs >= 2200) {
      finaleState.climaxTriggered = true;
      playFinaleAudioCue('climax');
      starFx.spawnStarlightDome(new THREE.Vector3(0, 11.8, 0), 118, 1950, 0xfef08a);
      starFx.spawnShockwaveRing(new THREE.Vector3(0, 6.5, 0), 185, 2600, 0xfef08a, 0.98);
      window.setTimeout(() => {
        if (finaleState) starFx.spawnShockwaveRing(new THREE.Vector3(0, 11.8, 0), 172, 2450, 0x7dd3fc, 0.92);
      }, 320);
      window.setTimeout(() => {
        if (finaleState) starFx.spawnShockwaveRing(new THREE.Vector3(0, 3.8, 0), 158, 2300, 0xfbbf24, 0.88);
      }, 680);
      env.setRadiantLevel(1.5);
      const bannerTitle = document.getElementById('finale-banner-title');
      if (bannerTitle) bannerTitle.textContent = '✨ 伯利恆星光響徹全島・聖誕極光與跨島大煙火齊放 ✨';
    }

    // Shockwave-synchronized ripple pulse as primary 185m wave reaches each island (2.2s - 4.8s)
    if (tMs >= 2200 && tMs <= 4900) {
      const waveU = Math.min(1, (tMs - 2200) / 2600);
      const waveR = (1 - Math.pow(1 - waveU, 3)) * 185;
      finaleState.islandEntries.forEach((isl, idx) => {
        if (finaleState.islandWaveLit[idx]) return;
        const islDist = Math.hypot(isl.worldPos.x, isl.worldPos.z);
        if (waveR >= islDist) {
          finaleState.islandWaveLit[idx] = true;
          isl.pRingMat.opacity = 1.0;
          starFx.spawnBurst(isl.worldPos.clone().setY(4.5), 10);
        }
      });
    }

    // Echo shockwave when Wave 7 Grand Finale Salvo blooms (8.95s)
    if (!finaleState.finaleEchoWaveSent && tMs >= 8950) {
      finaleState.finaleEchoWaveSent = true;
      playFinaleAudioCue('climax');
      starFx.spawnShockwaveRing(new THREE.Vector3(0, 8.0, 0), 168, 2100, 0xfde047, 0.94);
    }

    if (tMs >= 2200 && tMs < 11350) {
      const pulse = 1 + Math.sin(elapsed * 8.5) * 0.16;
      world.manger.starMesh.scale.setScalar(1.95 * pulse);
      world.manger.starMesh.material.emissiveIntensity = 4.2;
      world.manger.beamMesh.scale.set(2.1, 1.35, 2.1);
      world.manger.beamMesh.material.opacity = 0.42;
    }

    // 2.65s - 9.15s: 7-Wave Cross Fireworks (35 multi-style shells)
    finaleState.fireworkSchedule.forEach((fw, idx) => {
      if (!finaleState.rocketsSent[idx] && tMs >= fw.time) {
        finaleState.rocketsSent[idx] = true;
        starFx.launchFireworkRocket(
          new THREE.Vector3(fw.x, 3.0, fw.z),
          fw.apex,
          fw.c1,
          fw.c2,
          () => playFinaleAudioCue('firework'),
          fw.style,
          fw.scale
        );
      }
    });

    if (tMs >= 11500) {
      finishGrandFinale();
    }
  }

  /* Full-Screen 8.5s Aurora Meteor Shower Show for Secret Quest Completion */
  let meteorShowState = null;

  function finishMeteorShow() {
    if (!meteorShowState) return;
    const wasPreview = meteorShowState.isPreview;
    meteorShowState = null;
    document.body.classList.remove('finale-active');
    const banner = document.getElementById('meteor-banner');
    if (banner) banner.hidden = true;
    world.manger.starMesh.scale.setScalar(1);
    env.setRadiantLevel(radiantCompleted ? 0.52 : 0);
    openSecretRewardDialog({ isPreview: wasPreview });
  }

  function triggerMeteorShow({ isReplay = false, isPreview = false } = {}) {
    stopTour();
    closeDetailCard();
    dismissRelicDiscoveryBanner();
    if (finaleState) finishGrandFinale();

    document.body.classList.add('finale-active');
    const banner = document.getElementById('meteor-banner');
    const bannerTitle = document.getElementById('meteor-banner-title');
    if (banner) banner.hidden = false;
    if (bannerTitle) {
      bannerTitle.textContent = isReplay
        ? '重溫東方尋星奇蹟・伯利恆極光流星雨璀璨綻放'
        : '奇蹟降臨！東方三聖禮齊聚・伯利恆極光流星雨為您綻放';
    }

    if (prefersReducedMotion) {
      meteorShowState = { reduced: true, start: performance.now(), isPreview };
      env.setRadiantLevel(1.0);
      playFinaleAudioCue('climax');
      window.setTimeout(() => finishMeteorShow(), 1200);
      return;
    }

    const offset = isMobileViewport() ? new THREE.Vector3(70, 64, 152) : new THREE.Vector3(74, 58, 144);
    animateCameraTo(new THREE.Vector3(0, 14, 22), offset, 1600);
    playFinaleAudioCue('convergence');
    env.setRadiantLevel(1.45);
    starFx.triggerMeteorShower(76);

    const meteorFireworks = [
      // Wave A (2.1s): 4 aurora starbursts framing the night sky
      { time: 2100, x: -48, z: -12, apex: 52, c1: 0xc084fc, c2: 0xfef08a, style: 'ring_star', scale: 1.24 },
      { time: 2260, x: 48, z: -12, apex: 52, c1: 0x38bdf8, c2: 0xffffff, style: 'ring_star', scale: 1.24 },
      { time: 2420, x: -34, z: 48, apex: 50, c1: 0xfef08a, c2: 0xfb7185, style: 'willow', scale: 1.28 },
      { time: 2580, x: 34, z: 48, apex: 50, c1: 0x34d399, c2: 0xfef08a, style: 'willow', scale: 1.28 },
      // Wave B (4.3s): High-altitude cross & chapel starburst fan
      { time: 4300, x: 0, z: -48, apex: 56, c1: 0xfef08a, c2: 0xc084fc, style: 'ring_star', scale: 1.32 },
      { time: 4460, x: -56, z: 62, apex: 48, c1: 0xfb7185, c2: 0xffffff, style: 'chrysanthemum', scale: 1.24 },
      { time: 4620, x: 56, z: 24, apex: 52, c1: 0x38bdf8, c2: 0xfde047, style: 'chrysanthemum', scale: 1.24 },
      { time: 4780, x: 0, z: 92, apex: 54, c1: 0xc084fc, c2: 0xfef08a, style: 'willow', scale: 1.32 },
      // Wave C (6.1s): Grand finale starburst salvo around Bethlehem Star
      { time: 6100, x: -38, z: 4, apex: 58, c1: 0xfde047, c2: 0xffffff, style: 'ring_star', scale: 1.34 },
      { time: 6220, x: 38, z: 4, apex: 58, c1: 0xc084fc, c2: 0x38bdf8, style: 'ring_star', scale: 1.34 },
      { time: 6360, x: 0, z: 44, apex: 60, c1: 0xfb7185, c2: 0xfef08a, style: 'willow', scale: 1.38 },
      { time: 6520, x: 0, z: 0, apex: 66, c1: 0xffffff, c2: 0xf5c451, style: 'willow', scale: 1.46 }
    ];

    meteorShowState = {
      reduced: false,
      start: performance.now(),
      isPreview,
      domeFired: false,
      wave2Fired: false,
      wave3Fired: false,
      echoFired: false,
      rocketsSent: new Array(meteorFireworks.length).fill(false),
      meteorFireworks
    };
  }

  function updateMeteorShow(now, elapsed) {
    if (!meteorShowState || meteorShowState.reduced) return;
    const tMs = now - meteorShowState.start;

    if (!meteorShowState.domeFired && tMs >= 250) {
      meteorShowState.domeFired = true;
      starFx.spawnStarlightDome(new THREE.Vector3(0, 11.8, 0), 96, 1750, 0xc084fc);
      starFx.spawnShockwaveRing(new THREE.Vector3(0, 8, 0), 165, 2200, 0xfef08a, 0.92);
    }
    if (!meteorShowState.wave2Fired && tMs >= 2100) {
      meteorShowState.wave2Fired = true;
      playFinaleAudioCue('climax');
      starFx.spawnShockwaveRing(new THREE.Vector3(0, 10, 0), 175, 2300, 0x7dd3fc, 0.90);
    }
    if (!meteorShowState.wave3Fired && tMs >= 4300) {
      meteorShowState.wave3Fired = true;
      playFinaleAudioCue('climax');
      starFx.spawnShockwaveRing(new THREE.Vector3(0, 7, 0), 182, 2300, 0xfde047, 0.94);
    }
    if (!meteorShowState.echoFired && tMs >= 6100) {
      meteorShowState.echoFired = true;
      playFinaleAudioCue('climax');
    }

    meteorShowState.meteorFireworks.forEach((fw, idx) => {
      if (!meteorShowState.rocketsSent[idx] && tMs >= fw.time) {
        meteorShowState.rocketsSent[idx] = true;
        starFx.launchFireworkRocket(
          new THREE.Vector3(fw.x, 3.0, fw.z),
          fw.apex,
          fw.c1,
          fw.c2,
          () => playFinaleAudioCue('firework'),
          fw.style,
          fw.scale
        );
      }
    });

    const pulse = 1 + Math.sin(elapsed * 8.0) * 0.14;
    world.manger.starMesh.scale.setScalar(1.75 * pulse);

    if (tMs >= 8400) {
      finishMeteorShow();
    }
  }

  function wrapCjkText(cCtx, str, maxWidth) {
    const noStart = '，。！？；：、」』）';
    const out = [];
    let cur = '';
    for (const ch of str) {
      const test = cur + ch;
      if (cur && cCtx.measureText(test).width > maxWidth && !noStart.includes(ch)) {
        out.push(cur);
        cur = ch;
      } else {
        cur = test;
      }
    }
    if (cur) out.push(cur);
    return out;
  }

  function fitWrappedCjkFont(cCtx, text, {
    maxWidth,
    maxHeight,
    minSize = 26,
    maxSize = 48,
    weight = 700,
    lineHeightRatio = 1.4,
    fontFamily = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif'
  }) {
    for (let size = maxSize; size >= minSize; size--) {
      cCtx.font = `${weight} ${size}px ${fontFamily}`;
      const lines = wrapCjkText(cCtx, text, maxWidth);
      const lh = Math.round(size * lineHeightRatio);
      if (lines.length * lh <= maxHeight) {
        return { size, lh, lines };
      }
    }
    cCtx.font = `${weight} ${minSize}px ${fontFamily}`;
    return {
      size: minSize,
      lh: Math.round(minSize * lineHeightRatio),
      lines: wrapCjkText(cCtx, text, maxWidth)
    };
  }

  function generateCommemorativeCardPng() {
    const signerRaw = (document.getElementById('celebration-signer') || {}).value || '';
    const signer = signerRaw.trim().slice(0, 20) || '伯利恆同行者';
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const ctx = canvas.getContext('2d');

    // Deep Bethlehem starry night gradient backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, '#050b18');
    bgGrad.addColorStop(0.45, '#0f2042');
    bgGrad.addColorStop(1, '#060d1c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Painted aurora ribbons
    const aur1 = ctx.createLinearGradient(100, 120, 1100, 460);
    aur1.addColorStop(0, 'rgba(52, 211, 153, 0)');
    aur1.addColorStop(0.35, 'rgba(52, 211, 153, 0.24)');
    aur1.addColorStop(0.65, 'rgba(253, 224, 71, 0.22)');
    aur1.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aur1;
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.bezierCurveTo(360, 140, 820, 440, 1200, 210);
    ctx.lineTo(1200, 460);
    ctx.bezierCurveTo(800, 620, 360, 330, 0, 520);
    ctx.closePath();
    ctx.fill();

    // Twinkling backdrop stars
    for (let i = 0; i < 160; i++) {
      const sx = ((i * 197 + 43) % 1160) + 20;
      const sy = ((i * 313 + 71) % 1440) + 30;
      const sr = (i % 5 === 0) ? 2.4 : 1.2;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden double outer card border
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.72)';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

    // Header typography
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 32px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('馬 偕 醫 學 大 學', 600, 138);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 54px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('伯利恆十字架 3D 聖誕互動島', 600, 212);

    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 28px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('12 座十字架島嶼・全數點亮紀念賀卡', 600, 266);

    // Centerpiece Vector 12-Island Bethlehem Cross Constellation
    const cx = 600;
    const cy = 530;
    const step = 104;
    // Glow halo around cross center
    const centerGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 240);
    centerGlow.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
    centerGlow.addColorStop(0.5, 'rgba(245, 196, 81, 0.14)');
    centerGlow.addColorStop(1, 'rgba(245, 196, 81, 0)');
    ctx.fillStyle = centerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 240, 0, Math.PI * 2);
    ctx.fill();

    // Draw connecting golden bridge lines
    const byId = new Map();
    DATA.islands.forEach((isl) => {
      byId.set(isl.id, { x: cx + isl.gx * step, y: cy + isl.gz * (step * 0.84), isl });
    });
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.65)';
    ctx.lineWidth = 4;
    DATA.bridges.forEach((br) => {
      const a = byId.get(br.from);
      const b = byId.get(br.to);
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    });

    // Draw all 12 glowing island nodes
    byId.forEach(({ x, y, isl }) => {
      const rad = isl.isCenter ? 28 : 19;
      ctx.fillStyle = isl.color;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = isl.isCenter ? 3.5 : 2;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = `800 ${isl.isCenter ? 22 : 16}px "JetBrains Mono", "Consolas", sans-serif`;
      ctx.fillText(String(isl.number).padStart(2, '0'), x, y + (isl.isCenter ? 8 : 6));
    });

    // Draw 8-point Star of Bethlehem sparkles over Island 1
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 3;
    [[0, -64], [64, 0], [-42, -42], [42, -42]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx - dx, cy - dy);
      ctx.lineTo(cx + dx, cy + dy);
      ctx.stroke();
    });

    // Signer ribbon box
    ctx.fillStyle = 'rgba(245, 196, 81, 0.14)';
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(170, 1025, 860, 124, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = '700 26px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('致 親愛的同行者', 600, 1072);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 42px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(signer, 600, 1126);

    // Scripture & Stats Footer (uses the active verse with balanced CJK multi-line wrapping)
    const verses = getCardVerses();
    const activeVerse = verses[currentCardVerseIdx] || verses[0];
    const quotedVerse = `「${activeVerse.text}」`;

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 27px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    const singleW = ctx.measureText(quotedVerse).width;
    let refY = 1268;
    if (singleW <= 940) {
      ctx.fillText(quotedVerse, 600, 1222);
    } else {
      ctx.font = '600 26px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
      const twoLineTarget = Math.min(940, Math.max(540, singleW * 0.56));
      let lines = wrapCjkText(ctx, quotedVerse, twoLineTarget);
      if (lines.length === 2) {
        ctx.fillText(lines[0], 600, 1202);
        ctx.fillText(lines[1], 600, 1240);
        refY = 1286;
      } else {
        ctx.font = '600 24px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
        lines = wrapCjkText(ctx, quotedVerse, 940);
        const yStart = 1188;
        const lh = 33;
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, 600, yStart + idx * lh);
        });
        refY = Math.min(1306, yStart + lines.length * lh + 10);
      }
    }
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 24px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`— ${activeVerse.ref} —`, 600, refY);

    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    const totalCount = Number(statsState.totalBlessings || 0).toLocaleString('zh-TW');
    ctx.fillStyle = '#d1dceb';
    ctx.font = '700 24px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`點亮紀念日：${dateStr}  ｜  全校已累計 ${totalCount} 份聖誕祝福`, 600, 1348);

    ctx.fillStyle = '#f5c451';
    ctx.font = '700 22px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('寧願燒盡，不願銹壞 ｜ 哪裡有需要，就往哪裡去', 600, 1400);

    const link = document.createElement('a');
    link.download = 'MMU-Bethlehem-Cross-Christmas-Card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('📸 已下載您的 12 島點燈紀念賀卡（PNG）！');
  }

  /* ------------------------------------------------------------------------
     17b. Chapel Island 9-Card Flip Modal & 1200x1560 Devotional PNG Export
     ------------------------------------------------------------------------ */
  let currentChapelIdx = 0;

  function saveChapelReadSet() {
    try {
      localStorage.setItem(DATA.config.storageKeys.chapelRead, JSON.stringify([...chapelReadSet]));
    } catch (_) {}
  }

  function renderChapelModal(idx) {
    const verses = getCardVerses();
    currentChapelIdx = ((idx % verses.length) + verses.length) % verses.length;
    const v = verses[currentChapelIdx];
    chapelReadSet.add(v.id);
    saveChapelReadSet();

    const rcEl = document.getElementById('chapel-read-count');
    if (rcEl) rcEl.textContent = String(chapelReadSet.size);
    const bEl = document.getElementById('chapel-card-badge');
    if (bEl) bEl.textContent = `${v.id} ・ ${v.ref}`;
    const vEl = document.getElementById('chapel-card-verse');
    if (vEl) vEl.textContent = `「${v.text}」`;
    const dEl = document.getElementById('chapel-card-devotional');
    if (dEl) dEl.textContent = v.devotional || '';

    const pillsEl = document.getElementById('chapel-verse-pills');
    if (pillsEl) {
      pillsEl.innerHTML = verses.map((item, i) => `
        <button type="button" class="chapel-pill ${i === currentChapelIdx ? 'active' : ''} ${chapelReadSet.has(item.id) ? 'read' : ''}" data-cidx="${i}">
          <span>${item.id} ${item.shortRef || item.ref}</span>
        </button>
      `).join('');
      pillsEl.querySelectorAll('.chapel-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          renderChapelModal(Number(btn.dataset.cidx));
          const cardEl = document.getElementById('chapel-flip-card');
          if (cardEl && !cardEl.classList.contains('flipped')) cardEl.classList.add('flipped');
        });
      });
    }
  }

  function openChapelDialog({ withFlip = true } = {}) {
    const verses = getCardVerses();
    const startIdx = Math.floor(Math.random() * verses.length);
    const dlg = document.getElementById('chapel-dialog');
    const cardEl = document.getElementById('chapel-flip-card');
    renderChapelModal(startIdx);
    if (dlg && !dlg.open && typeof dlg.showModal === 'function') {
      dlg.showModal();
    }
    if (cardEl) {
      if (withFlip && !prefersReducedMotion) {
        cardEl.classList.remove('flipped');
        window.setTimeout(() => cardEl.classList.add('flipped'), 260);
      } else {
        cardEl.classList.add('flipped');
      }
    }
  }

  function focusAndOpenChapel() {
    closeDetailCard();
    stopTour();
    const pos = world.chapel.worldPos;
    const offset = isMobileViewport() ? new THREE.Vector3(16, 17, 26) : new THREE.Vector3(14, 15, 22);
    animateCameraTo(pos.clone().setY(3.2), offset, 950);
    window.setTimeout(() => openChapelDialog({ withFlip: true }), 420);
  }

  function generateChapelCardPng() {
    const signerRaw = (document.getElementById('chapel-signer') || {}).value || '';
    const signer = signerRaw.trim().slice(0, 20) || '伯利恆同行者';
    const verses = getCardVerses();
    const v = verses[currentChapelIdx] || verses[0];

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1560;
    const ctx = canvas.getContext('2d');

    // Deep chapel starry indigo gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, '#090720');
    bgGrad.addColorStop(0.5, '#191447');
    bgGrad.addColorStop(1, '#070b1a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle stars
    for (let i = 0; i < 140; i++) {
      const sx = ((i * 211 + 37) % 1160) + 20;
      const sy = ((i * 331 + 59) % 1500) + 30;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.78)' : 'rgba(221, 214, 254, 0.55)';
      ctx.beginPath();
      ctx.arc(sx, sy, i % 5 === 0 ? 2.2 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Double gold border
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.72)';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

    // Stained-glass Rose Window Crest (top compact to free scripture/devotional room)
    const rx = 600;
    const ry = 124;
    const rColors = ['#f59e0b', '#ec4899', '#38bdf8', '#a78bfa', '#34d399', '#fde047'];
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.arc(rx, ry, 44, (i / 12) * Math.PI * 2, ((i + 1) / 12) * Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = rColors[i % rColors.length];
      ctx.globalAlpha = 0.82;
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;
    ctx.beginPath();
    ctx.arc(rx, ry, 44, 0, Math.PI * 2);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 28px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('馬偕醫學大學・恩典祈禱教堂', 600, 204);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('聖誕經文與靈修祝福小卡', 600, 262);

    // Gold-Framed Scripture Callout (y=294..530) with auto-maximized typography
    ctx.fillStyle = 'rgba(245, 196, 81, 0.12)';
    ctx.strokeStyle = 'rgba(245, 196, 81, 0.62)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(96, 294, 1008, 236, 22);
    ctx.fill();
    ctx.stroke();

    const quoted = `「${v.text}」`;
    const vFit = fitWrappedCjkFont(ctx, quoted, {
      maxWidth: 928,
      maxHeight: 162,
      minSize: 28,
      maxSize: 48,
      weight: 700,
      lineHeightRatio: 1.34
    });
    ctx.fillStyle = '#fef3c7';
    ctx.font = `700 ${vFit.size}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
    ctx.textBaseline = 'top';
    const vBlockH = vFit.lines.length * vFit.lh;
    const vStart = 310 + Math.max(0, Math.floor((162 - vBlockH) * 0.5));
    vFit.lines.forEach((ln, idx) => {
      ctx.fillText(ln, 600, vStart + idx * vFit.lh);
    });
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 28px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`— ${v.ref} —`, 600, 506);

    // Spacious Devotional Reflection Panel (y=554..1148) with auto-maximized typography
    ctx.fillStyle = 'rgba(9, 13, 30, 0.78)';
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(96, 554, 1008, 594, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#c4b5fd';
    ctx.font = '700 28px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('✦ 靈 修 默 想 ✦', 600, 602);

    const dFit = fitWrappedCjkFont(ctx, v.devotional || '', {
      maxWidth: 916,
      maxHeight: 492,
      minSize: 28,
      maxSize: 48,
      weight: 500,
      lineHeightRatio: 1.52
    });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#f8fafc';
    ctx.font = `500 ${dFit.size}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
    const dBlockH = dFit.lines.length * dFit.lh;
    const dStartY = 632 + Math.max(0, Math.floor((492 - dBlockH) * 0.45));
    dFit.lines.forEach((ln, idx) => {
      ctx.fillText(ln, 142, dStartY + idx * dFit.lh);
    });
    ctx.textBaseline = 'alphabetic';

    // Signer Ribbon (y=1176..1296)
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(196, 181, 253, 0.14)';
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.48)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(170, 1176, 860, 120, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = '700 24px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('給 在主愛中同行的你', 600, 1218);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(signer, 600, 1270);

    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    ctx.fillStyle = '#d1dceb';
    ctx.font = '700 24px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`${v.id} 靈修祝福籤  ｜  領取日期：${dateStr}`, 600, 1368);

    ctx.fillStyle = '#f5c451';
    ctx.font = '700 22px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('寧願燒盡，不願銹壞 ｜ 哪裡有需要，就往哪裡去', 600, 1424);

    const link = document.createElement('a');
    link.download = 'MMU-Chapel-Devotional-Card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('📸 已下載教堂《經文與靈修祝福小卡》（PNG）！');
  }

  /* ------------------------------------------------------------------------
     17c. Zero-Spoiler Hidden Quest (3 Magi Relics), 30-Quota Claim & 1200x1500 Special PNG
     ------------------------------------------------------------------------ */
  function saveSecretProgress() {
    try {
      localStorage.setItem(DATA.config.storageKeys.secretRelics, JSON.stringify([...secretRelicsFound]));
      if (secretClaimState) {
        localStorage.setItem(DATA.config.storageKeys.secretClaim, JSON.stringify(secretClaimState));
      }
    } catch (_) {}
  }

  async function syncSecretSignerToBackend({ silent = false } = {}) {
    const signerInput = document.getElementById('secret-signer');
    const signerStatusEl = document.getElementById('secret-signer-status');
    const signer = ((signerInput || {}).value || '').trim().slice(0, 20);

    if (!signer) return false;

    if ((isPreviewSecret && (!secretClaimState || secretClaimState.isPreview))
      || !DATA.config.appsScriptUrl
      || (secretClaimState && secretClaimState.isLocalDemo)) {
      if (signerStatusEl) {
        signerStatusEl.textContent = `✨ 展示模式已套用榮譽署名「${signer}」（不寫入正式統計表）`;
      }
      return true;
    }

    if (secretClaimState && secretClaimState.signerHint === signer) {
      return true;
    }

    try {
      const resp = await fetch(DATA.config.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'updateSecretSigner',
          clientTag: getClientTag(),
          recordId: (secretClaimState && (secretClaimState.recordId || secretClaimState.redeemCode)) || '',
          signerHint: signer
        })
      });
      const json = await resp.json();
      if (json && json.ok) {
        secretClaimState = Object.assign({}, secretClaimState || { status: 'recorded' }, {
          status: 'recorded',
          recordId: json.recordId || (secretClaimState && secretClaimState.recordId) || '',
          signerHint: json.signerHint || signer
        });
        saveSecretProgress();
        if (signerStatusEl) {
          signerStatusEl.textContent = `✅ 已為「${secretClaimState.signerHint}」生成特別卡並留存尋星紀念紀錄`;
        }
        if (!silent) showToast(`✅ 已記錄署名「${secretClaimState.signerHint}」`);
        return true;
      }
    } catch (err) {
      console.warn('Silent secret signer sync failed:', err);
    }
    return false;
  }

  async function requestSecretClaim({ isPreview = false } = {}) {
    if (isPreview) return;
    if (secretClaimState && secretClaimState.status === 'recorded') return;

    const url = DATA.config.appsScriptUrl;
    if (!url) {
      secretClaimState = {
        status: 'recorded',
        isLocalDemo: true,
        claimedAt: new Date().toISOString()
      };
      saveSecretProgress();
      return;
    }

    try {
      const signerRaw = (document.getElementById('secret-signer') || {}).value || '';
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'claimSecret',
          clientTag: getClientTag(),
          signerHint: signerRaw.trim().slice(0, 20) || '東方尋星使者'
        })
      });
      const json = await resp.json();
      if (json && json.ok) {
        secretClaimState = json;
        saveSecretProgress();
      }
    } catch (err) {
      console.warn('Silent secret quest tracking failed:', err);
    }
  }

  function openSecretRewardDialog({ isPreview = false } = {}) {
    const signerInput = document.getElementById('secret-signer');
    const signerStatusEl = document.getElementById('secret-signer-status');
    if (secretClaimState && secretClaimState.signerHint && secretClaimState.signerHint !== '東方尋星使者') {
      if (signerInput && !signerInput.value.trim()) signerInput.value = secretClaimState.signerHint;
      if (signerStatusEl) {
        signerStatusEl.textContent = `✅ 已記錄尋星紀念署名：「${secretClaimState.signerHint}」（可隨時修改並重新下載特別卡）`;
      }
    }
    const dlg = document.getElementById('secret-reward-dialog');
    if (dlg && !dlg.open && typeof dlg.showModal === 'function') {
      dlg.showModal();
    }
    requestSecretClaim({ isPreview });
  }

  function collectSecretRelic(relicId) {
    const entry = world.relicMap.get(relicId);
    if (!entry || entry.collected) return;
    entry.collected = true;
    entry.group.visible = false;
    secretRelicsFound.add(relicId);
    saveSecretProgress();

    const pos = entry.group.position.clone();
    starFx.spawnShockwaveRing(pos, 16, 1100, entry.data.color, 0.85);
    starFx.spawnBurst(pos, 26);
    starFx.launchBlessingStar(pos, new THREE.Vector3(0, 11.8, 0), 1050);

    const total = (DATA.secretRelics || []).length;
    const found = secretRelicsFound.size;
    if (found < total) {
      playFinaleAudioCue('convergence');
      if (navigator.vibrate) {
        try { navigator.vibrate(25); } catch (_) {}
      }
      showRelicDiscoveryBanner(entry.data, found, total);
    } else {
      if (navigator.vibrate) {
        try { navigator.vibrate([30, 40, 50]); } catch (_) {}
      }
      renderProgressTab();
      triggerMeteorShow({ isReplay: false, isPreview: false });
    }
  }

  function generateSecretSpecialCardPng() {
    const signerRaw = (document.getElementById('secret-signer') || {}).value || '';
    const signer = signerRaw.trim().slice(0, 20) || '東方尋星使者';

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const ctx = canvas.getContext('2d');

    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, '#070414');
    bgGrad.addColorStop(0.5, '#1b1138');
    bgGrad.addColorStop(1, '#090d1f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dazzling meteor streaks & starlight specks on background
    for (let i = 0; i < 12; i++) {
      const sx = 90 + (i * 157) % 940;
      const sy = 80 + (i * 123) % 520;
      const grad = ctx.createLinearGradient(sx, sy, sx + 190, sy + 95);
      grad.addColorStop(0, i % 2 === 0 ? 'rgba(254, 240, 138, 0.78)' : 'rgba(192, 132, 252, 0.68)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = i % 3 === 0 ? 4 : 2.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 190, sy + 95);
      ctx.stroke();
    }
    for (let i = 0; i < 110; i++) {
      const px = ((i * 229 + 41) % 1160) + 20;
      const py = ((i * 347 + 67) % 1440) + 30;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.72)' : 'rgba(221, 214, 254, 0.5)';
      ctx.beginPath();
      ctx.arc(px, py, i % 5 === 0 ? 2.4 : 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 4.5;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 30px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('馬偕醫學大學・伯利恆十字架 3D 聖誕互動島', 600, 126);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 56px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('東方尋星使者 專屬特別卡', 600, 202);

    ctx.fillStyle = '#c4b5fd';
    ctx.font = '700 28px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('👑 黃金寶盒  ・  🕯️ 乳香金爐  ・  🏺 沒藥玉瓶', 600, 262);

    // Radiant Star Emblem (compact at y=408 to empower Dual Hero Focus below)
    const sx = 600;
    const sy = 408;
    const starHalo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 128);
    starHalo.addColorStop(0, 'rgba(254, 240, 138, 0.58)');
    starHalo.addColorStop(0.55, 'rgba(196, 181, 253, 0.22)');
    starHalo.addColorStop(1, 'rgba(196, 181, 253, 0)');
    ctx.fillStyle = starHalo;
    ctx.beginPath();
    ctx.arc(sx, sy, 128, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4.5;
    [[0, -88], [88, 0], [-56, -56], [56, -56]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(sx - dx, sy - dy);
      ctx.lineTo(sx + dx, sy + dy);
      ctx.stroke();
    });

    // Hero 1: Radiant Honor Signer Plaque (y=556..772)
    ctx.fillStyle = 'rgba(245, 196, 81, 0.16)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(120, 556, 960, 216, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.font = '700 28px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('✦ 東方尋星榮譽署名 ✦', 600, 612);

    const sFit = fitWrappedCjkFont(ctx, signer, {
      maxWidth: 860,
      maxHeight: 88,
      minSize: 40,
      maxSize: 66,
      weight: 800,
      lineHeightRatio: 1.2
    });
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${sFit.size}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
    ctx.shadowColor = 'rgba(250, 204, 21, 0.52)';
    ctx.shadowBlur = 16;
    ctx.textBaseline = 'middle';
    const sLine = sFit.lines.join(' ');
    ctx.fillText(sLine, 600, 694);
    ctx.shadowBlur = 0;
    ctx.textBaseline = 'alphabetic';

    // Hero 2: Matthew 2:10-11 Gold-Framed Scripture Panel (y=804..1180)
    ctx.fillStyle = 'rgba(12, 18, 42, 0.84)';
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.56)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(96, 804, 1008, 376, 24);
    ctx.fill();
    ctx.stroke();

    const matthewText = '「他們看見那星，就大大地歡喜；進了房子，看見小孩子和祂母親馬利亞，就俯伏拜那小孩子，揭開寶盒，拿黃金、乳香、沒藥為禮物獻給祂。」';
    const mFit = fitWrappedCjkFont(ctx, matthewText, {
      maxWidth: 924,
      maxHeight: 266,
      minSize: 30,
      maxSize: 44,
      weight: 700,
      lineHeightRatio: 1.44
    });
    ctx.fillStyle = '#fef3c7';
    ctx.font = `700 ${mFit.size}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
    ctx.textBaseline = 'top';
    const mBlockH = mFit.lines.length * mFit.lh;
    const mStartY = 830 + Math.max(0, Math.floor((266 - mBlockH) * 0.5));
    mFit.lines.forEach((ln, idx) => {
      ctx.fillText(ln, 600, mStartY + idx * mFit.lh);
    });
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#93c5fd';
    ctx.font = '800 30px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('— 馬太福音 2:10-11 —', 600, 1148);

    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    ctx.fillStyle = '#d1dceb';
    ctx.font = '700 26px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`尋獲三聖禮紀念日：${dateStr}`, 600, 1278);

    ctx.fillStyle = '#c4b5fd';
    ctx.font = '700 25px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('✦ 願伯利恆之星照亮你前行的每一步 ✦', 600, 1340);

    ctx.fillStyle = '#f5c451';
    ctx.font = '700 23px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText('寧願燒盡，不願銹壞 ｜ 哪裡有需要，就往哪裡去', 600, 1404);

    const link = document.createElement('a');
    link.download = 'MMU-Magi-Star-Special-Card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('📸 已下載《東方尋星使者》專屬特別卡（PNG）！');
  }

  // Celebration & Grand Finale Buttons
  document.getElementById('btn-finale-skip').addEventListener('click', finishGrandFinale);
  document.getElementById('btn-replay-finale').addEventListener('click', () => {
    triggerGrandFinale({ isReplay: true, isPreview: isPreviewFinale && statsState.visitedIslands.size < DATA.islands.length });
  });
  document.getElementById('btn-dialog-replay-finale').addEventListener('click', () => {
    const celeb = document.getElementById('celebration-dialog');
    if (celeb && celeb.open) celeb.close();
    triggerGrandFinale({ isReplay: true, isPreview: isPreviewFinale && statsState.visitedIslands.size < DATA.islands.length });
  });
  document.getElementById('btn-shuffle-verse').addEventListener('click', () => pickRandomCardVerse(true));
  document.getElementById('btn-download-card').addEventListener('click', generateCommemorativeCardPng);

  // Chapel Devotional Modal & Secret Reward Modal Bindings
  document.getElementById('btn-chapel').addEventListener('click', focusAndOpenChapel);
  const chapelCover = document.getElementById('chapel-flip-cover');
  if (chapelCover) {
    const flipNow = () => {
      const cardEl = document.getElementById('chapel-flip-card');
      if (cardEl) cardEl.classList.add('flipped');
    };
    chapelCover.addEventListener('click', flipNow);
    chapelCover.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipNow();
      }
    });
  }
  document.getElementById('btn-chapel-random').addEventListener('click', () => {
    const verses = getCardVerses();
    let next = Math.floor(Math.random() * verses.length);
    if (verses.length > 1 && next === currentChapelIdx) {
      next = (currentChapelIdx + 1 + Math.floor(Math.random() * (verses.length - 1))) % verses.length;
    }
    const cardEl = document.getElementById('chapel-flip-card');
    if (cardEl && !prefersReducedMotion) {
      cardEl.classList.remove('flipped');
      window.setTimeout(() => {
        renderChapelModal(next);
        cardEl.classList.add('flipped');
      }, 240);
    } else {
      renderChapelModal(next);
      if (cardEl) cardEl.classList.add('flipped');
    }
  });
  document.getElementById('btn-download-chapel-card').addEventListener('click', generateChapelCardPng);

  document.getElementById('btn-meteor-skip').addEventListener('click', finishMeteorShow);
  document.getElementById('btn-relic-disc-close').addEventListener('click', dismissRelicDiscoveryBanner);
  document.getElementById('secret-signer').addEventListener('change', () => {
    syncSecretSignerToBackend({ silent: true });
  });
  document.getElementById('btn-download-secret-card').addEventListener('click', () => {
    generateSecretSpecialCardPng();
    const signerVal = ((document.getElementById('secret-signer') || {}).value || '').trim();
    if (signerVal && !(isPreviewSecret && (!secretClaimState || secretClaimState.isPreview))) {
      syncSecretSignerToBackend({ silent: true });
    }
  });
  document.getElementById('btn-replay-meteors').addEventListener('click', () => {
    const dlg = document.getElementById('secret-reward-dialog');
    if (dlg && dlg.open) dlg.close();
    triggerMeteorShow({
      isReplay: true,
      isPreview: isPreviewSecret && secretRelicsFound.size < (DATA.secretRelics || []).length
    });
  });

  // Splash Dialog on Load (unlocks audio via user click)
  const splashDialog = document.getElementById('splash-dialog');
  splashDialog.addEventListener('close', () => {
    const choice = splashDialog.returnValue;
    splashDialog.returnValue = ''; // Reset to prevent stale returnValue leak
    if (choice === 'music') {
      loadTrack(0, true);
      showToast(`🎵 已開啟聖誕純音樂：《${DATA.tracks[0].title}》`);
    }
    if (isPreviewFinale) {
      window.setTimeout(() => {
        triggerGrandFinale({ isReplay: false, isPreview: statsState.visitedIslands.size < DATA.islands.length });
      }, 350);
    } else if (isPreviewSecret) {
      window.setTimeout(() => {
        triggerMeteorShow({ isReplay: false, isPreview: true });
      }, 350);
    }
  });
  if (typeof splashDialog.showModal === 'function') {
    splashDialog.showModal();
  }

  // Other Modals
  const playlistDialog = document.getElementById('playlist-dialog');
  const helpDialog = document.getElementById('help-dialog');
  document.getElementById('btn-playlist').addEventListener('click', () => {
    renderPlaylistDialogContent();
    playlistDialog.showModal();
  });
  document.getElementById('btn-help').addEventListener('click', () => {
    helpDialog.showModal();
  });

  // Audio Controls & Playlist Seek
  document.getElementById('btn-audio-toggle').addEventListener('click', togglePlayPause);
  document.getElementById('btn-playlist-toggle').addEventListener('click', togglePlayPause);
  document.getElementById('btn-audio-prev').addEventListener('click', () => loadTrack(currentTrackIndex - 1, true));
  document.getElementById('btn-audio-next').addEventListener('click', () => loadTrack(currentTrackIndex + 1, true));
  document.getElementById('btn-audio-mute').addEventListener('click', () => {
    audioEl.muted = !audioEl.muted;
    updateAudioUI();
  });
  const playlistSeekEl = document.getElementById('playlist-seek');
  if (playlistSeekEl) {
    playlistSeekEl.addEventListener('pointerdown', () => { playlistSeeking = true; });
    playlistSeekEl.addEventListener('pointerup', () => { playlistSeeking = false; });
    playlistSeekEl.addEventListener('change', () => { playlistSeeking = false; });
    playlistSeekEl.addEventListener('input', (e) => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = (Number(e.target.value) / 100) * audioEl.duration;
        syncPlaylistProgress(true);
      }
    });
  }

  // Top Scene Controls
  document.querySelectorAll('[data-time]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-time]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      env.applyTimePreset(btn.dataset.time);
    });
  });

  document.getElementById('btn-overview').addEventListener('click', flyToOverview);
  document.getElementById('btn-labels').addEventListener('click', (e) => {
    labelsEnabled = !labelsEnabled;
    e.currentTarget.classList.toggle('active', labelsEnabled);
  });
  document.getElementById('btn-tour').addEventListener('click', () => {
    if (tourState.active) stopTour();
    else startTour(0);
  });
  document.getElementById('btn-tour-next').addEventListener('click', () => {
    if (tourState.actIndex + 1 < DATA.tourActs.length) applyTourAct(tourState.actIndex + 1);
    else stopTour();
  });
  document.getElementById('btn-tour-stop').addEventListener('click', stopTour);

  // Tabs with Keyboard Arrow Navigation (Selection Follows Focus)
  const tabBtns = Array.from(document.querySelectorAll('[role="tab"]'));
  function activateTab(btn) {
    tabBtns.forEach((b) => {
      const sel = b === btn;
      b.setAttribute('aria-selected', sel ? 'true' : 'false');
    });
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-panel').forEach((p) => {
      const match = p.id === `panel-${target}`;
      p.hidden = !match;
      if (match) p.setAttribute('tabindex', '0');
      else p.removeAttribute('tabindex');
    });
    if (isMobileViewport() && currentSheetStage === 'peek') setSheetStage('half');
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = tabBtns[(idx + 1) % tabBtns.length];
        next.focus();
        activateTab(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
        prev.focus();
        activateTab(prev);
      }
    });
  });

  document.getElementById('btn-my-progress').addEventListener('click', () => {
    document.body.classList.remove('sidebar-collapsed');
    selectedBuildingId = null;
    activeStoryKey = null;
    updateSelectionUI();
    activateTab(document.getElementById('tab-progress'));
    if (isMobileViewport()) setSheetStage('half');
  });

  // Sidebar Collapse / Sheet Drag Gestures
  document.getElementById('sidebar-collapse').addEventListener('click', () => {
    document.body.classList.add('sidebar-collapsed');
  });
  document.getElementById('sidebar-toggle').addEventListener('click', () => {
    document.body.classList.remove('sidebar-collapsed');
    if (isMobileViewport() && currentSheetStage === 'peek') setSheetStage('half');
  });

  document.querySelectorAll('.sheet-stage-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setSheetStage(btn.dataset.sheetStage);
    });
  });

  function bindSheetDragGesture(grabberEl, isDetailHeader = false) {
    if (!grabberEl) return;
    let startY = null;
    grabberEl.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      startY = e.clientY;
    });
    window.addEventListener('pointerup', (e) => {
      if (startY === null) return;
      const dy = e.clientY - startY;
      startY = null;
      if (Math.abs(dy) < 28) return;
      const stages = ['peek', 'half', 'full'];
      const curIdx = stages.indexOf(currentSheetStage);
      if (dy < -28) {
        setSheetStage(stages[Math.min(stages.length - 1, curIdx + 1)]);
      } else if (dy > 28) {
        if (isDetailHeader && currentSheetStage === 'peek') {
          closeDetailCard();
          setSheetStage('half');
        } else {
          setSheetStage(stages[Math.max(0, curIdx - 1)]);
        }
      }
    });
  }
  bindSheetDragGesture(document.getElementById('sheet-grabber'), false);
  bindSheetDragGesture(document.getElementById('detail-sheet-grabber'), true);

  // Search Input
  const searchInput = document.getElementById('building-search');
  searchInput.addEventListener('input', renderSidebarIslandsTab);
  document.getElementById('search-clear').addEventListener('click', () => {
    searchInput.value = '';
    renderSidebarIslandsTab();
  });

  // Detail Card Actions & Navigation
  function closeDetailCard() {
    selectedBuildingId = null;
    activeDeptId = null;
    activeStoryKey = null;
    pausedStoryKey = null;
    updateSelectionUI();
  }
  document.getElementById('detail-close').addEventListener('click', closeDetailCard);
  document.getElementById('detail-back').addEventListener('click', closeDetailCard);
  document.getElementById('detail-expand-toggle').addEventListener('click', () => {
    setSheetStage(currentSheetStage === 'full' ? 'half' : 'full');
  });

  function stepBuilding(delta) {
    const idx = allBuildingsFlat.findIndex((item) => item.b.id === selectedBuildingId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + allBuildingsFlat.length) % allBuildingsFlat.length;
    selectBuilding(allBuildingsFlat[nextIdx].b.id);
  }
  document.getElementById('detail-prev').addEventListener('click', () => stepBuilding(-1));
  document.getElementById('detail-next').addEventListener('click', () => stepBuilding(1));
  document.getElementById('btn-story-manger').addEventListener('click', () => openStoryCard('manger', world.manger.mangerGroup));
  document.getElementById('btn-story-tour').addEventListener('click', () => startTour(0));

  // Raycasting Clicks on 3D Stage (Stop tour if dragging)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 6) {
      stopTour();
      return;
    }
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects([...world.pickables, ...people.characterHitboxes], false);
    if (hits.length > 0) {
      const ud = hits[0].object.userData;
      if (ud.secretRelicId) {
        collectSecretRelic(ud.secretRelicId);
      } else if (ud.isChapel) {
        focusAndOpenChapel();
      } else if (ud.building) {
        selectBuilding(ud.building.id, ud.deptId || null);
      } else if (ud.storyKey) {
        openStoryCard(ud.storyKey, hits[0].object.parent);
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (hasOpenModalDialog()) return;
    if (e.key === 'Escape' && (selectedBuildingId || activeStoryKey)) {
      closeDetailCard();
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    labelRenderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* ------------------------------------------------------------------------
     18. Initialize State, Sync Backend & Start Animation Loop
     ------------------------------------------------------------------------ */
  loadLocalStorageState();
  renderSidebarIslandsTab();
  renderStoriesTab();
  renderProgressTab();
  if (statsState.visitedIslands.size >= DATA.islands.length || statsState.celebrated) {
    activateRadiantCompletedState(true);
  } else if (isPreviewFinale) {
    const rHud = document.getElementById('btn-replay-finale');
    if (rHud) rHud.hidden = false;
  }
  fetchBackendStats();
  if (DATA.config.appsScriptUrl && DATA.config.pollIntervalMs > 0) {
    window.setInterval(fetchBackendStats, DATA.config.pollIntervalMs);
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    if (camAnim) {
      const u = Math.min(1, (performance.now() - camAnim.t0) / camAnim.duration);
      const ease = 1 - Math.pow(1 - u, 3);
      camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
      controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
      if (u >= 1) camAnim = null;
    }

    if (!prefersReducedMotion) {
      world.manger.starMesh.rotation.y = elapsed * 0.55;
      world.manger.mangerLight.intensity = 3.0 + Math.sin(elapsed * 3.2) * 0.45;
      world.buildingMap.forEach((entry) => {
        entry.starBeacon.rotation.y = elapsed * 0.8;
      });
      if (world.chapel) {
        world.chapel.ringMat.opacity = 0.24 + Math.sin(elapsed * 1.8) * 0.08;
        world.chapel.light.intensity = 1.65 + Math.sin(elapsed * 2.6) * 0.25;
      }
      if (world.relicMap) {
        let rIdx = 0;
        world.relicMap.forEach((r) => {
          if (!r.collected) {
            r.group.position.y = r.baseY + Math.sin(elapsed * 2.3 + rIdx * 1.9) * 0.22;
            r.group.rotation.y = elapsed * 0.9 + rIdx;
            r.haloMat.opacity = 0.24 + Math.sin(elapsed * 3.1 + rIdx) * 0.14;
          }
          rIdx++;
        });
      }
      if (radiantCompleted && !finaleState) {
        let idx = 0;
        world.islandMap.forEach((entry) => {
          entry.pRingMat.opacity = 0.42 + Math.sin(elapsed * 2.0 + idx * 0.5) * 0.18;
          idx++;
        });
      }
    }

    updateTour();
    updateGrandFinale(performance.now(), elapsed);
    updateMeteorShow(performance.now(), elapsed);
    controls.update();
    env.update(elapsed, dt);
    people.update(dt, pausedStoryKey, camera.position);
    starFx.update(dt);
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
    clipLabels();
  }
  animate();
})();
