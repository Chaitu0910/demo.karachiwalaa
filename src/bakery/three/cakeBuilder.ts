import * as THREE from 'three';
import { CAKE_SIZES, FLAVOR_SPECS } from '../store';
import { CakeCustomization } from '../types';
import {
  createFrostingBumpTexture,
  createMarbleTexture,
  createPlaqueTexture,
  createSpongeBumpTexture,
  createWaferTexture,
} from './textures';

export interface ExplodableLayer {
  object: THREE.Object3D;
  baseY: number;
  offsetY: number;
}

export interface BuiltCakeRig {
  root: THREE.Group;
  explodableLayers: ExplodableLayer[];
  flameMeshes: THREE.Mesh[];
  candleLight: THREE.PointLight | null;
  dispose: () => void;
}

/**
 * Helper to create a smooth sculpted drip ring geometry around the top lip of a cake tier.
 */
function createDripSkirtGeometry(radius: number, height: number, seedOffset = 0): THREE.BufferGeometry {
  const segsR = 72;
  const segsH = 12;
  const geom = new THREE.CylinderGeometry(radius + 0.018, radius + 0.016, height, segsR, segsH, true);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    // t = 0 at top edge, 1 at bottom edge
    const t = 0.5 - y / height;
    const wave =
      0.34 +
      0.28 * Math.sin(angle * 7 + seedOffset) +
      0.22 * Math.sin(angle * 13 + seedOffset * 1.9) +
      0.16 * Math.cos(angle * 19 + seedOffset * 0.7);
    const dripReach = height * Math.max(0.18, Math.min(1.0, wave));
    const newY = height * 0.5 - t * dripReach;
    const bulge = 1 + 0.015 * Math.sin(t * Math.PI);
    pos.setXYZ(i, x * bulge, newY, z * bulge);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a fluted whipped cream rosette geometry via LatheGeometry.
 */
function createRosetteGeometry(radius = 0.14, height = 0.21): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(radius, 0.01),
    new THREE.Vector2(radius * 0.94, height * 0.28),
    new THREE.Vector2(radius * 0.72, height * 0.52),
    new THREE.Vector2(radius * 0.48, height * 0.74),
    new THREE.Vector2(radius * 0.18, height * 0.94),
    new THREE.Vector2(0.002, height),
  ];
  const geom = new THREE.LatheGeometry(pts, 18);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const twist = angle + y * 14;
    const flute = 1 + 0.18 * Math.sin(twist * 7);
    pos.setX(i, x * flute);
    pos.setZ(i, z * flute);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a rounded scalloped gold cake board + dark marble & brushed-brass pedestal stand.
 */
function createPedestalStand(
  marbleTex: THREE.CanvasTexture,
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[]
): { group: THREE.Group; topSurfaceY: number } {
  const group = new THREE.Group();

  const marbleMat = new THREE.MeshPhysicalMaterial({
    map: marbleTex,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  mats.push(marbleMat);

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a854,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.3,
  });
  mats.push(brassMat);

  // Turned pedestal silhouette from y = 0 (bottom-center flush on floor)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.06, 0.0),
    new THREE.Vector2(1.06, 0.06),
    new THREE.Vector2(0.95, 0.13),
    new THREE.Vector2(0.54, 0.24),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.28, 0.68),
    new THREE.Vector2(0.42, 0.88),
    new THREE.Vector2(0.96, 1.0),
    new THREE.Vector2(1.94, 1.04),
    new THREE.Vector2(1.98, 1.12),
    new THREE.Vector2(1.92, 1.16),
    new THREE.Vector2(0.0, 1.16),
  ];
  const standGeom = new THREE.LatheGeometry(profile, 64);
  geoms.push(standGeom);
  const standMesh = new THREE.Mesh(standGeom, marbleMat);
  standMesh.castShadow = true;
  standMesh.receiveShadow = true;
  group.add(standMesh);

  // Brushed brass waist collar ring
  const collarGeom = new THREE.TorusGeometry(0.31, 0.036, 14, 48);
  geoms.push(collarGeom);
  const collarMesh = new THREE.Mesh(collarGeom, brassMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = 0.56;
  collarMesh.castShadow = true;
  group.add(collarMesh);

  // Brushed brass outer plate rim trim
  const rimGeom = new THREE.TorusGeometry(1.955, 0.022, 14, 72);
  geoms.push(rimGeom);
  const rimMesh = new THREE.Mesh(rimGeom, brassMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 1.11;
  group.add(rimMesh);

  // Scalloped foot ring accent
  const footGeom = new THREE.TorusGeometry(1.02, 0.02, 12, 64);
  geoms.push(footGeom);
  const footMesh = new THREE.Mesh(footGeom, brassMat);
  footMesh.rotation.x = Math.PI / 2;
  footMesh.position.y = 0.08;
  group.add(footMesh);

  return { group, topSurfaceY: 1.16 };
}

/**
 * Builds a complete multi-part composite 3D cake with explodable inner layers,
 * flavor-specific sculptural toppings, live inscription plaque, and optional candles.
 */
export function buildCakeRig(
  config: CakeCustomization,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltCakeRig {
  const spec = FLAVOR_SPECS[config.flavorId];
  const sizeSpec = CAKE_SIZES.find((s) => s.id === config.sizeId) ?? CAKE_SIZES[0];

  const root = new THREE.Group();
  const explodableLayers: ExplodableLayer[] = [];
  const flameMeshes: THREE.Mesh[] = [];
  const geoms: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];

  const registerLayer = (object: THREE.Object3D, offsetY: number) => {
    explodableLayers.push({ object, baseY: object.position.y, offsetY });
  };

  // Shared procedural textures
  const frostingBump = createFrostingBumpTexture(maxAnisotropy);
  const spongeBump = createSpongeBumpTexture(maxAnisotropy);
  const marbleTex = createMarbleTexture(maxAnisotropy);
  texs.push(frostingBump, spongeBump, marbleTex);

  // 1. Turned pedestal stand (stationary base)
  const { group: standGroup, topSurfaceY } = createPedestalStand(marbleTex, geoms, mats);
  root.add(standGroup);

  // Shared PBR materials
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a854,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.35,
  });
  const frostingMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.frostingHex),
    roughness: spec.frostingRoughness,
    metalness: 0.02,
    bumpMap: frostingBump,
    bumpScale: 0.014,
    sheen: 0.25,
    sheenRoughness: 0.7,
  });
  const spongeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.spongeHex),
    roughness: 0.95,
    metalness: 0.0,
    bumpMap: spongeBump,
    bumpScale: 0.035,
  });
  const fillingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.fillingHex),
    roughness: 0.62,
    metalness: 0.0,
  });
  const dripMat = spec.dripHex
    ? new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(spec.dripHex),
        roughness: spec.dripRoughness,
        metalness: 0.04,
        clearcoat: spec.dripClearcoat,
        clearcoatRoughness: 0.12,
      })
    : null;
  const rosetteMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(
      spec.topStyle === 'gold_truffle'
        ? '#331A10'
        : spec.topStyle === 'kitkat'
        ? '#5C3521'
        : '#FAF3E6'
    ),
    roughness: 0.64,
    metalness: 0.0,
  });
  mats.push(goldMat, frostingMat, spongeMat, fillingMat, rosetteMat);
  if (dripMat) mats.push(dripMat);

  // 2. Thin brushed-gold cake board directly atop pedestal
  const boardGeom = new THREE.CylinderGeometry(1.66, 1.7, 0.045, 64);
  geoms.push(boardGeom);
  const boardMesh = new THREE.Mesh(boardGeom, goldMat);
  boardMesh.position.y = topSurfaceY + 0.023;
  boardMesh.castShadow = true;
  boardMesh.receiveShadow = true;
  root.add(boardMesh);
  registerLayer(boardMesh, 0.08);

  // Tier specs based on selected size
  const tierDefs: { r: number; h: number }[] =
    sizeSpec.tiers === 1
      ? config.sizeId === '1kg'
        ? [{ r: 1.48, h: 1.06 }]
        : [{ r: 1.32, h: 0.86 }]
      : sizeSpec.tiers === 2
      ? [
          { r: 1.5, h: 0.88 },
          { r: 1.02, h: 0.72 },
        ]
      : [
          { r: 1.56, h: 0.82 },
          { r: 1.12, h: 0.68 },
          { r: 0.72, h: 0.56 },
        ];

  let cursorY = topSurfaceY + 0.045;
  let explodeStep = 0.24;

  tierDefs.forEach((tier, tierIdx) => {
    const isTopTier = tierIdx === tierDefs.length - 1;
    const isBottomTier = tierIdx === 0;

    // Inner Sponge + Filling stack (visible when user drags Exploded Layers slider!)
    const innerR = tier.r - 0.07;
    const spongeH = tier.h * 0.31;
    const fillH = tier.h * 0.14;

    const s1Geom = new THREE.CylinderGeometry(innerR, innerR, spongeH, 48);
    geoms.push(s1Geom);
    const s1 = new THREE.Mesh(s1Geom, spongeMat);
    s1.position.y = cursorY + spongeH * 0.5;
    s1.castShadow = true;
    root.add(s1);
    registerLayer(s1, explodeStep);

    explodeStep += 0.24;
    const f1Geom = new THREE.CylinderGeometry(innerR + 0.015, innerR + 0.015, fillH, 48);
    geoms.push(f1Geom);
    const f1 = new THREE.Mesh(f1Geom, fillingMat);
    f1.position.y = cursorY + spongeH + fillH * 0.5;
    root.add(f1);
    registerLayer(f1, explodeStep);

    explodeStep += 0.24;
    const s2 = new THREE.Mesh(s1Geom, spongeMat);
    s2.position.y = cursorY + spongeH + fillH + spongeH * 0.5;
    s2.castShadow = true;
    root.add(s2);
    registerLayer(s2, explodeStep);

    // Outer smooth frosted shell (slightly lifted in exploded view to reveal sponge layers!)
    const shellGroup = new THREE.Group();
    shellGroup.position.y = cursorY + tier.h * 0.5;

    const shellGeom = new THREE.CylinderGeometry(tier.r, tier.r * 1.01, tier.h, 64);
    geoms.push(shellGeom);
    const shellMesh = new THREE.Mesh(shellGeom, frostingMat);
    shellMesh.castShadow = true;
    shellMesh.receiveShadow = true;
    shellGroup.add(shellMesh);

    // Subtle rounded bevel cap for plush frosting silhouette
    const capGeom = new THREE.TorusGeometry(tier.r - 0.045, 0.048, 14, 64);
    geoms.push(capGeom);
    const capMesh = new THREE.Mesh(capGeom, frostingMat);
    capMesh.rotation.x = Math.PI / 2;
    capMesh.position.y = tier.h * 0.5 - 0.01;
    shellGroup.add(capMesh);

    // Bottom delicate beaded trim border
    const beadGeom = new THREE.SphereGeometry(0.055, 10, 8);
    geoms.push(beadGeom);
    const beadCount = Math.round(tier.r * 30);
    const beadInst = new THREE.InstancedMesh(beadGeom, rosetteMat, beadCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beadCount; i++) {
      const a = (i / beadCount) * Math.PI * 2;
      dummy.position.set(
        Math.cos(a) * (tier.r + 0.012),
        -tier.h * 0.5 + 0.04,
        Math.sin(a) * (tier.r + 0.012)
      );
      dummy.scale.set(1, 0.78, 1);
      dummy.updateMatrix();
      beadInst.setMatrixAt(i, dummy.matrix);
    }
    beadInst.instanceMatrix.needsUpdate = true;
    beadInst.computeBoundingSphere();
    shellGroup.add(beadInst);

    // Optional Oreo/Red Velvet crumb skirt around bottom edge
    if (spec.topStyle === 'red_velvet' || spec.topStyle === 'oreo') {
      const crumbColor = spec.topStyle === 'red_velvet' ? 0x7b171d : 0x1e1817;
      const crumbMat = new THREE.MeshStandardMaterial({ color: crumbColor, roughness: 0.96 });
      mats.push(crumbMat);
      const crumbGeom = new THREE.DodecahedronGeometry(0.045, 0);
      geoms.push(crumbGeom);
      const crumbCount = 140;
      const crumbInst = new THREE.InstancedMesh(crumbGeom, crumbMat, crumbCount);
      for (let i = 0; i < crumbCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const hOff = Math.random() * (tier.h * 0.24);
        const rad = tier.r + 0.018 + Math.random() * 0.02;
        dummy.position.set(Math.cos(a) * rad, -tier.h * 0.5 + hOff + 0.02, Math.sin(a) * rad);
        dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        const s = 0.65 + Math.random() * 0.75;
        dummy.scale.set(s, s * 0.75, s);
        dummy.updateMatrix();
        crumbInst.setMatrixAt(i, dummy.matrix);
      }
      crumbInst.instanceMatrix.needsUpdate = true;
      crumbInst.computeBoundingSphere();
      shellGroup.add(crumbInst);
    }

    // KitKat wafer crown fingers around the bottom tier (and ribbon!)
    if (spec.topStyle === 'kitkat' && (isBottomTier || isTopTier)) {
      const waferTex = createWaferTexture(maxAnisotropy);
      texs.push(waferTex);
      const waferMat = new THREE.MeshStandardMaterial({
        map: waferTex,
        roughness: 0.68,
        metalness: 0.02,
      });
      mats.push(waferMat);
      const fingerCount = Math.max(18, Math.round(tier.r * 22));
      const fingerW = ((Math.PI * 2 * (tier.r + 0.05)) / fingerCount) * 0.88;
      const fingerH = tier.h + 0.14;
      const fingerGeom = new THREE.BoxGeometry(fingerW, fingerH, 0.11);
      geoms.push(fingerGeom);
      const fingerInst = new THREE.InstancedMesh(fingerGeom, waferMat, fingerCount);
      for (let i = 0; i < fingerCount; i++) {
        const a = (i / fingerCount) * Math.PI * 2;
        dummy.position.set(
          Math.cos(a) * (tier.r + 0.055),
          0.06,
          Math.sin(a) * (tier.r + 0.055)
        );
        dummy.rotation.set(0, -a + Math.PI / 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        fingerInst.setMatrixAt(i, dummy.matrix);
      }
      fingerInst.instanceMatrix.needsUpdate = true;
      fingerInst.castShadow = true;
      fingerInst.computeBoundingSphere();
      shellGroup.add(fingerInst);

      // Satin antique gold ribbon band + sculptural bow on bottom tier
      if (isBottomTier && spec.ribbonHex) {
        const ribbonMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(spec.ribbonHex),
          roughness: 0.34,
          metalness: 0.4,
          sheen: 0.9,
          sheenColor: new THREE.Color(0xf5df9b),
        });
        mats.push(ribbonMat);
        const bandGeom = new THREE.CylinderGeometry(
          tier.r + 0.118,
          tier.r + 0.118,
          0.11,
          64,
          1,
          true
        );
        geoms.push(bandGeom);
        const band = new THREE.Mesh(bandGeom, ribbonMat);
        shellGroup.add(band);

        // Bow loops at front (+Z)
        const bowGroup = new THREE.Group();
        bowGroup.position.set(0, 0, tier.r + 0.13);
        const loopGeom = new THREE.TorusGeometry(0.14, 0.032, 10, 24);
        geoms.push(loopGeom);
        const leftLoop = new THREE.Mesh(loopGeom, ribbonMat);
        leftLoop.position.set(-0.15, 0.03, 0.04);
        leftLoop.rotation.set(0.2, 0.4, 0.35);
        leftLoop.scale.set(1.25, 0.72, 0.7);
        const rightLoop = leftLoop.clone();
        rightLoop.position.x = 0.15;
        rightLoop.rotation.set(0.2, -0.4, -0.35);
        const knotGeom = new THREE.SphereGeometry(0.058, 12, 10);
        geoms.push(knotGeom);
        const knot = new THREE.Mesh(knotGeom, ribbonMat);
        knot.scale.set(1.1, 0.9, 0.75);
        knot.position.z = 0.05;
        bowGroup.add(leftLoop, rightLoop, knot);
        shellGroup.add(bowGroup);
      }
    }

    root.add(shellGroup);
    // Shift outer shell gently upward slightly more than sponge in exploded view so layers peek clearly
    registerLayer(shellGroup, explodeStep + 0.32);

    // Sculpted glossy drip skirt (skip on KitKat wafer wall & Red Velvet pure cream)
    if (dripMat && spec.topStyle !== 'kitkat') {
      const dripGroup = new THREE.Group();
      dripGroup.position.y = cursorY + tier.h;

      const capDiskGeom = new THREE.CylinderGeometry(tier.r + 0.015, tier.r + 0.018, 0.04, 64);
      geoms.push(capDiskGeom);
      const capDisk = new THREE.Mesh(capDiskGeom, dripMat);
      capDisk.position.y = 0.01;
      capDisk.receiveShadow = true;
      dripGroup.add(capDisk);

      const skirtGeom = createDripSkirtGeometry(tier.r, Math.min(0.46, tier.h * 0.56), tierIdx * 2.1);
      geoms.push(skirtGeom);
      const skirtMesh = new THREE.Mesh(skirtGeom, dripMat);
      skirtMesh.position.y = -Math.min(0.46, tier.h * 0.56) * 0.5 + 0.01;
      skirtMesh.castShadow = true;
      dripGroup.add(skirtMesh);

      root.add(dripGroup);
      registerLayer(dripGroup, explodeStep + 0.58);
    }

    // Top garnish layer on every tier edge (and full crown on top tier)
    const garnishGroup = new THREE.Group();
    garnishGroup.position.y = cursorY + tier.h + 0.02;

    // Piped rosette ring around rim (skip KitKat outer edge)
    if (spec.topStyle !== 'kitkat') {
      const rCount = isTopTier ? Math.max(10, Math.round(tier.r * 9)) : Math.round(tier.r * 12);
      const rosGeom = createRosetteGeometry(isTopTier ? 0.145 : 0.1, isTopTier ? 0.2 : 0.14);
      geoms.push(rosGeom);
      const rosInst = new THREE.InstancedMesh(rosGeom, rosetteMat, rCount);
      for (let i = 0; i < rCount; i++) {
        const a = (i / rCount) * Math.PI * 2;
        const rad = tier.r - (isTopTier ? 0.2 : 0.14);
        dummy.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
        dummy.rotation.set(0, -a, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        rosInst.setMatrixAt(i, dummy.matrix);
      }
      rosInst.instanceMatrix.needsUpdate = true;
      rosInst.castShadow = true;
      rosInst.computeBoundingSphere();
      garnishGroup.add(rosInst);
    }

    // Flavor-specific centerpiece crown on the TOP tier
    if (isTopTier) {
      addTopFlavorGarnish(garnishGroup, spec.topStyle, tier.r, geoms, mats, goldMat, dummy);
    }

    root.add(garnishGroup);
    registerLayer(garnishGroup, explodeStep + 0.85);

    cursorY += tier.h;
    explodeStep += 0.9;
  });

  // 3. Live Inscription Plaque angled cleanly on the front top of the cake
  const topRadius = tierDefs[tierDefs.length - 1].r;
  const plaqueGroup = new THREE.Group();
  const plaqueTex = createPlaqueTexture(
    config.message,
    config.diet,
    spec.plaqueHex,
    spec.plaqueTextHex,
    maxAnisotropy
  );
  texs.push(plaqueTex);

  const plaqueW = Math.min(1.25, topRadius * 1.18);
  const plaqueH = plaqueW * 0.5;
  const plaqueGeom = new THREE.BoxGeometry(plaqueW, plaqueH, 0.045);
  geoms.push(plaqueGeom);
  const plaqueSideMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.plaqueHex),
    roughness: 0.4,
    metalness: 0.1,
  });
  const plaqueFrontMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    roughness: 0.32,
    metalness: 0.08,
  });
  mats.push(plaqueSideMat, plaqueFrontMat);
  const plaqueMesh = new THREE.Mesh(plaqueGeom, [
    plaqueSideMat,
    plaqueSideMat,
    plaqueSideMat,
    plaqueSideMat,
    plaqueFrontMat,
    plaqueSideMat,
  ]);
  plaqueMesh.castShadow = true;
  plaqueGroup.add(plaqueMesh);

  // Subtle brass easel back clip
  const plaqueRimGeom = new THREE.BoxGeometry(plaqueW + 0.03, plaqueH + 0.03, 0.025);
  geoms.push(plaqueRimGeom);
  const plaqueRim = new THREE.Mesh(plaqueRimGeom, goldMat);
  plaqueRim.position.z = -0.015;
  plaqueGroup.add(plaqueRim);

  plaqueGroup.position.set(0, cursorY + 0.25, topRadius * 0.46);
  plaqueGroup.rotation.x = -0.46;
  root.add(plaqueGroup);
  registerLayer(plaqueGroup, explodeStep + 0.25);

  // 4. Optional Celebration Wax Candles with warm flickering flame
  let candleLight: THREE.PointLight | null = null;
  if (config.candles) {
    const candleGroup = new THREE.Group();
    candleGroup.position.y = cursorY + 0.03;

    const waxMat = new THREE.MeshStandardMaterial({
      color: 0xf7eee0,
      roughness: 0.45,
    });
    const wickMat = new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.9 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc663 });
    mats.push(waxMat, wickMat, flameMat);

    const candleGeom = new THREE.CylinderGeometry(0.032, 0.036, 0.52, 16);
    const holderGeom = new THREE.CylinderGeometry(0.056, 0.044, 0.08, 16);
    const wickGeom = new THREE.CylinderGeometry(0.006, 0.006, 0.07, 8);
    const flameGeom = new THREE.SphereGeometry(0.038, 12, 12);
    flameGeom.scale(0.68, 1.85, 0.68);
    geoms.push(candleGeom, holderGeom, wickGeom, flameGeom);

    const candleCount = sizeSpec.tiers === 1 ? 3 : 5;
    const arcSpan = Math.PI * 0.58;
    const candleRad = topRadius * 0.42;

    for (let i = 0; i < candleCount; i++) {
      const t = i / (candleCount - 1);
      const angle = -Math.PI * 0.5 - arcSpan / 2 + t * arcSpan;
      const cx = Math.cos(angle) * candleRad;
      const cz = Math.sin(angle) * candleRad;
      const hScale = i === Math.floor(candleCount / 2) ? 1.15 : 0.92 + (i % 2) * 0.1;

      const cUnit = new THREE.Group();
      cUnit.position.set(cx, 0, cz);

      const holder = new THREE.Mesh(holderGeom, goldMat);
      holder.position.y = 0.04;
      const wax = new THREE.Mesh(candleGeom, waxMat);
      wax.scale.y = hScale;
      wax.position.y = 0.06 + (0.52 * hScale) / 2;
      wax.castShadow = true;
      const wick = new THREE.Mesh(wickGeom, wickMat);
      wick.position.y = 0.06 + 0.52 * hScale + 0.025;
      const flame = new THREE.Mesh(flameGeom, flameMat);
      flame.position.y = 0.06 + 0.52 * hScale + 0.09;
      flame.userData.phase = i * 1.4;

      cUnit.add(holder, wax, wick, flame);
      candleGroup.add(cUnit);
      flameMeshes.push(flame);
    }

    if (!isSoftwareGl) {
      candleLight = new THREE.PointLight(0xffb95e, 1.8, 4.5, 2);
      candleLight.position.set(0, 0.72, -candleRad * 0.6);
      candleGroup.add(candleLight);
    }

    root.add(candleGroup);
    registerLayer(candleGroup, explodeStep + 0.6);
  }

  return {
    root,
    explodableLayers,
    flameMeshes,
    candleLight,
    dispose: () => {
      geoms.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}

/**
 * Adds flavor-specific 3D artisanal toppings on the top tier surface.
 */
function addTopFlavorGarnish(
  group: THREE.Group,
  topStyle: string,
  radius: number,
  geoms: THREE.BufferGeometry[],
  mats: THREE.Material[],
  goldMat: THREE.Material,
  dummy: THREE.Object3D
) {
  if (topStyle === 'cherries') {
    const cherryMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c0814,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const curlMat = new THREE.MeshStandardMaterial({ color: 0x2a160e, roughness: 0.42 });
    mats.push(cherryMat, curlMat);

    const cherryGeom = new THREE.SphereGeometry(0.11, 18, 16);
    geoms.push(cherryGeom);
    const count = 8;
    const rad = radius - 0.22;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.PI / count;
      const cherry = new THREE.Mesh(cherryGeom, cherryMat);
      cherry.position.set(Math.cos(a) * rad, 0.23, Math.sin(a) * rad);
      cherry.castShadow = true;
      group.add(cherry);
    }

    // Center curled chocolate shavings pile
    const curlGeom = new THREE.TorusGeometry(0.085, 0.022, 6, 16, Math.PI * 1.4);
    geoms.push(curlGeom);
    const curlInst = new THREE.InstancedMesh(curlGeom, curlMat, 28);
    for (let i = 0; i < 28; i++) {
      const r = Math.random() * (radius * 0.48);
      const a = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(a) * r, 0.04 + Math.random() * 0.08, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      dummy.scale.setScalar(0.85 + Math.random() * 0.55);
      dummy.updateMatrix();
      curlInst.setMatrixAt(i, dummy.matrix);
    }
    curlInst.instanceMatrix.needsUpdate = true;
    curlInst.computeBoundingSphere();
    group.add(curlInst);
    return;
  }

  if (topStyle === 'gold_truffle') {
    const trufMat = new THREE.MeshStandardMaterial({ color: 0x201009, roughness: 0.48 });
    mats.push(trufMat);
    const trufGeom = new THREE.SphereGeometry(0.115, 18, 14);
    geoms.push(trufGeom);
    const count = 7;
    const rad = radius * 0.54;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const truf = new THREE.Mesh(trufGeom, trufMat);
      truf.position.set(Math.cos(a) * rad, 0.1, Math.sin(a) * rad);
      truf.castShadow = true;
      group.add(truf);
    }

    // Antique gold leaf accent flakes
    const flakeGeom = new THREE.PlaneGeometry(0.11, 0.08);
    geoms.push(flakeGeom);
    const flakeInst = new THREE.InstancedMesh(flakeGeom, goldMat, 18);
    for (let i = 0; i < 18; i++) {
      const r = Math.random() * (radius * 0.75);
      const a = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(a) * r, 0.045 + Math.random() * 0.025, Math.sin(a) * r);
      dummy.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.35, Math.random() * 3, 0);
      dummy.scale.setScalar(0.5 + Math.random() * 1.1);
      dummy.updateMatrix();
      flakeInst.setMatrixAt(i, dummy.matrix);
    }
    flakeInst.instanceMatrix.needsUpdate = true;
    flakeInst.computeBoundingSphere();
    group.add(flakeInst);
    return;
  }

  if (topStyle === 'pineapple') {
    const pineMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6ad2e,
      roughness: 0.32,
      clearcoat: 0.65,
    });
    mats.push(pineMat);
    const wedgeGeom = new THREE.TorusGeometry(0.12, 0.055, 8, 18, Math.PI * 1.05);
    geoms.push(wedgeGeom);
    const count = 8;
    const rad = radius * 0.55;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const w = new THREE.Mesh(wedgeGeom, pineMat);
      w.position.set(Math.cos(a) * rad, 0.09, Math.sin(a) * rad);
      w.rotation.set(0.7, -a + Math.PI / 2, 0);
      w.castShadow = true;
      group.add(w);
    }
    return;
  }

  if (topStyle === 'red_velvet') {
    const crumbMat = new THREE.MeshStandardMaterial({ color: 0x7e1a21, roughness: 0.96 });
    const whiteChocMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7efe0,
      roughness: 0.28,
      clearcoat: 0.5,
    });
    mats.push(crumbMat, whiteChocMat);

    const crumbGeom = new THREE.DodecahedronGeometry(0.042, 0);
    geoms.push(crumbGeom);
    const crumbInst = new THREE.InstancedMesh(crumbGeom, crumbMat, 90);
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = radius - 0.18 + (Math.random() - 0.5) * 0.16;
      dummy.position.set(Math.cos(a) * r, 0.04 + Math.random() * 0.04, Math.sin(a) * r);
      dummy.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      dummy.scale.setScalar(0.6 + Math.random() * 0.7);
      dummy.updateMatrix();
      crumbInst.setMatrixAt(i, dummy.matrix);
    }
    crumbInst.instanceMatrix.needsUpdate = true;
    crumbInst.computeBoundingSphere();
    group.add(crumbInst);

    // White chocolate curls at center
    const scrollGeom = new THREE.CylinderGeometry(0.055, 0.048, 0.28, 12, 1, true);
    geoms.push(scrollGeom);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const s = new THREE.Mesh(scrollGeom, whiteChocMat);
      s.position.set(Math.cos(a) * 0.16, 0.1, Math.sin(a) * 0.16);
      s.rotation.set(Math.PI * 0.42, a, 0.4);
      group.add(s);
    }
    return;
  }

  if (topStyle === 'chocochips') {
    const chipMat = new THREE.MeshStandardMaterial({ color: 0x2d180e, roughness: 0.32 });
    mats.push(chipMat);
    const chipGeom = new THREE.ConeGeometry(0.055, 0.095, 8);
    geoms.push(chipGeom);
    const inst = new THREE.InstancedMesh(chipGeom, chipMat, 56);
    for (let i = 0; i < 56; i++) {
      const r = Math.random() * (radius * 0.78);
      const a = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(a) * r, 0.055, Math.sin(a) * r);
      dummy.rotation.set((Math.random() - 0.5) * 0.6, Math.random() * 3, (Math.random() - 0.5) * 0.6);
      dummy.scale.setScalar(0.8 + Math.random() * 0.5);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
    return;
  }

  if (topStyle === 'blueberry') {
    const berryMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d1c44,
      roughness: 0.24,
      clearcoat: 0.85,
      sheen: 0.4,
      sheenColor: new THREE.Color(0x6b72a8),
    });
    const mintMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3f, roughness: 0.65 });
    mats.push(berryMat, mintMat);

    const berryGeom = new THREE.SphereGeometry(0.075, 14, 12);
    geoms.push(berryGeom);
    const inst = new THREE.InstancedMesh(berryGeom, berryMat, 30);
    for (let i = 0; i < 30; i++) {
      const r = Math.pow(Math.random(), 0.7) * (radius * 0.66);
      const a = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(a) * r, 0.065 + (1 - r / radius) * 0.05, Math.sin(a) * r);
      dummy.scale.set(1, 0.86, 1);
      dummy.rotation.set(0, Math.random() * 3, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);

    const leafGeom = new THREE.ConeGeometry(0.06, 0.2, 6);
    geoms.push(leafGeom);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(leafGeom, mintMat);
      leaf.position.set(Math.cos(a) * 0.34, 0.09, Math.sin(a) * 0.34);
      leaf.rotation.set(Math.PI * 0.42, a, 0.2);
      leaf.scale.set(1, 1, 0.25);
      group.add(leaf);
    }
    return;
  }

  if (topStyle === 'kitkat') {
    const pearlDark = new THREE.MeshPhysicalMaterial({ color: 0x2c170d, roughness: 0.2, clearcoat: 0.9 });
    const pearlMilk = new THREE.MeshPhysicalMaterial({ color: 0x6f4328, roughness: 0.25, clearcoat: 0.8 });
    mats.push(pearlDark, pearlMilk);
    const pearlGeom = new THREE.SphereGeometry(0.065, 12, 10);
    geoms.push(pearlGeom);

    const countDark = 36;
    const countMilk = 32;
    const darkInst = new THREE.InstancedMesh(pearlGeom, pearlDark, countDark);
    const milkInst = new THREE.InstancedMesh(pearlGeom, pearlMilk, countMilk);

    for (let i = 0; i < countDark; i++) {
      const r = Math.sqrt(Math.random()) * (radius * 0.82);
      const a = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(a) * r, 0.06, Math.sin(a) * r);
      dummy.scale.setScalar(0.8 + Math.random() * 0.45);
      dummy.updateMatrix();
      darkInst.setMatrixAt(i, dummy.matrix);
    }
    darkInst.instanceMatrix.needsUpdate = true;
    darkInst.computeBoundingSphere();

    for (let i = 0; i < countMilk; i++) {
      const r = Math.sqrt(Math.random()) * (radius * 0.82);
      const a = Math.random() * Math.PI * 2;
      dummy.position.set(Math.cos(a) * r, 0.065, Math.sin(a) * r);
      dummy.scale.setScalar(0.75 + Math.random() * 0.5);
      dummy.updateMatrix();
      milkInst.setMatrixAt(i, dummy.matrix);
    }
    milkInst.instanceMatrix.needsUpdate = true;
    milkInst.computeBoundingSphere();
    group.add(darkInst, milkInst);
    return;
  }

  if (topStyle === 'oreo') {
    const cookieMat = new THREE.MeshStandardMaterial({ color: 0x181414, roughness: 0.88 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xeee9e0, roughness: 0.72 });
    mats.push(cookieMat, creamMat);

    const biscuitGeom = new THREE.CylinderGeometry(0.16, 0.16, 0.036, 24);
    const fillGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.025, 24);
    geoms.push(biscuitGeom, fillGeom);

    const count = 8;
    const rad = radius * 0.62;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const oreo = new THREE.Group();
      const topB = new THREE.Mesh(biscuitGeom, cookieMat);
      topB.position.y = 0.03;
      const botB = new THREE.Mesh(biscuitGeom, cookieMat);
      botB.position.y = -0.03;
      const mid = new THREE.Mesh(fillGeom, creamMat);
      oreo.add(topB, botB, mid);
      oreo.position.set(Math.cos(a) * rad, 0.18, Math.sin(a) * rad);
      oreo.rotation.set(Math.PI * 0.36, -a + Math.PI / 2, 0.18);
      oreo.castShadow = true;
      group.add(oreo);
    }
  }
}
