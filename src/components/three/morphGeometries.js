/**
 * Procedural 3D point-cloud generators for scroll-driven morphing motion graphics.
 * Uses deterministic PRNG so particle layouts are balanced and reproducible.
 */

function createRng(seed = 2026) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Scene 0 (Intro): Sculptural torus-knot ribbon + outer equatorial ring */
function createTorusKnotPoints(count, rand) {
  const out = new Float32Array(count * 3);
  const p = 2;
  const q = 3;
  const ringRatio = 0.18;
  const knotCount = Math.floor(count * (1 - ringRatio));

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < knotCount) {
      const t = (i / knotCount) * Math.PI * 2 * p;
      const rTube = 0.42 + rand() * 0.12;
      const phi = rand() * Math.PI * 2;

      const cosQt = Math.cos((q / p) * t);
      const sinQt = Math.sin((q / p) * t);
      const R = 1.65 + 0.65 * cosQt;

      const cx = R * Math.cos(t);
      const cy = R * Math.sin(t);
      const cz = 0.72 * sinQt;

      // Radial thickness around the curve
      const radialAngle = t + phi;
      out[idx] = cx + rTube * Math.cos(phi) * Math.cos(radialAngle);
      out[idx + 1] = cy + rTube * Math.cos(phi) * Math.sin(radialAngle);
      out[idx + 2] = cz + rTube * Math.sin(phi);
    } else {
      const a = ((i - knotCount) / Math.max(1, count - knotCount)) * Math.PI * 2;
      const r = 2.95 + (rand() - 0.5) * 0.08;
      out[idx] = Math.cos(a) * r;
      out[idx + 1] = (rand() - 0.5) * 0.08;
      out[idx + 2] = Math.sin(a) * r;
    }
  }
  return out;
}

/** Scene 1 (About): Structured modular 3D cube lattice */
function createCubeGridPoints(count, rand) {
  const out = new Float32Array(count * 3);
  const side = Math.ceil(Math.cbrt(count * 0.75));
  const span = 2.9;

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < side * side * side && rand() < 0.78) {
      const xStep = i % side;
      const yStep = Math.floor(i / side) % side;
      const zStep = Math.floor(i / (side * side)) % side;
      const norm = side > 1 ? side - 1 : 1;

      out[idx] = (xStep / norm - 0.5) * span + (rand() - 0.5) * 0.08;
      out[idx + 1] = (yStep / norm - 0.5) * span + (rand() - 0.5) * 0.08;
      out[idx + 2] = (zStep / norm - 0.5) * span + (rand() - 0.5) * 0.08;
    } else {
      // Sample cube edges for sharp architectural silhouette
      const edge = Math.floor(rand() * 12);
      const t = (rand() - 0.5) * (span + 0.5);
      const half = (span + 0.5) * 0.5;
      const s1 = rand() > 0.5 ? half : -half;
      const s2 = rand() > 0.5 ? half : -half;

      if (edge < 4) {
        out[idx] = t;
        out[idx + 1] = s1;
        out[idx + 2] = s2;
      } else if (edge < 8) {
        out[idx] = s1;
        out[idx + 1] = t;
        out[idx + 2] = s2;
      } else {
        out[idx] = s1;
        out[idx + 1] = s2;
        out[idx + 2] = t;
      }
    }
  }
  return out;
}

/** Scene 2 (Skills): Central core + 4 orbital skill clusters */
function createOrbitalClusterPoints(count, rand) {
  const out = new Float32Array(count * 3);
  const centers = [
    [0, 0, 0], // Core
    [2.35, 1.05, -0.4], // Frontend
    [-2.35, 0.9, 0.5], // Backend
    [2.0, -1.2, 0.65], // Mobile & Game
    [-2.05, -1.1, -0.55], // Design Tools
  ];

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const clusterIdx = i < count * 0.36 ? 0 : 1 + (i % 4);
    const [cx, cy, cz] = centers[clusterIdx];
    const maxRadius = clusterIdx === 0 ? 1.15 : 0.72;

    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const r = Math.cbrt(rand()) * maxRadius;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));

    out[idx] = cx + r * sinPhi * Math.cos(theta);
    out[idx + 1] = cy + r * u;
    out[idx + 2] = cz + r * sinPhi * Math.sin(theta);
  }
  return out;
}

/** Scene 3 (Projects): Floating layered architectural frames / monolith planes */
function createMonolithPlanesPoints(count, rand) {
  const out = new Float32Array(count * 3);
  const planeConfigs = [
    { x: -1.95, y: 0.4, z: -0.9, w: 1.9, h: 2.6, rotY: 0.35 },
    { x: 0.0, y: -0.15, z: 0.25, w: 2.2, h: 2.9, rotY: -0.18 },
    { x: 1.95, y: 0.35, z: -0.65, w: 1.9, h: 2.5, rotY: -0.42 },
  ];

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const plane = planeConfigs[i % planeConfigs.length];
    const borderMode = rand() < 0.55;

    let lx = (rand() - 0.5) * plane.w;
    let ly = (rand() - 0.5) * plane.h;

    if (borderMode) {
      // Crisp frame perimeter particles
      const side = Math.floor(rand() * 4);
      if (side === 0) ly = plane.h * 0.5;
      else if (side === 1) ly = -plane.h * 0.5;
      else if (side === 2) lx = plane.w * 0.5;
      else lx = -plane.w * 0.5;
    }

    const cosY = Math.cos(plane.rotY);
    const sinY = Math.sin(plane.rotY);

    out[idx] = plane.x + lx * cosY;
    out[idx + 1] = plane.y + ly;
    out[idx + 2] = plane.z - lx * sinY + (rand() - 0.5) * 0.06;
  }
  return out;
}

/** Scene 4 (Timeline): Vertical double-helix / ascending spiral */
function createHelixPoints(count, rand) {
  const out = new Float32Array(count * 3);
  const turns = 2.75;
  const height = 5.4;

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const progress = i / count;
    const y = (progress - 0.5) * height;
    const strand = i % 2 === 0 ? 0 : Math.PI;
    const angle = progress * Math.PI * 2 * turns + strand;

    const isRung = i % 9 === 0;
    const r = isRung ? (rand() * 2 - 1) * 1.45 : 1.45 + (rand() - 0.5) * 0.14;

    out[idx] = Math.cos(angle) * r;
    out[idx + 1] = y + (rand() - 0.5) * 0.08;
    out[idx + 2] = Math.sin(angle) * r;
  }
  return out;
}

/** Scene 5 (Contact): Minimalist Fibonacci sphere + tilted orbital halo */
function createSphereHaloPoints(count, rand) {
  const out = new Float32Array(count * 3);
  const sphereCount = Math.floor(count * 0.74);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    if (i < sphereCount) {
      const t = (i + 0.5) / sphereCount;
      const y = 1 - 2 * t;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const r = 1.68 + (rand() - 0.5) * 0.06;

      out[idx] = Math.cos(theta) * radiusAtY * r;
      out[idx + 1] = y * r;
      out[idx + 2] = Math.sin(theta) * radiusAtY * r;
    } else {
      const a = ((i - sphereCount) / Math.max(1, count - sphereCount)) * Math.PI * 2;
      const r = 2.65 + (rand() - 0.5) * 0.1;
      const hx = Math.cos(a) * r;
      const hz = Math.sin(a) * r;
      const tilt = 0.48;

      out[idx] = hx;
      out[idx + 1] = hz * Math.sin(tilt);
      out[idx + 2] = hz * Math.cos(tilt);
    }
  }
  return out;
}

/**
 * Generates all 6 scene point clouds plus random per-particle scatter directions.
 */
export function buildMorphDataset(particleCount) {
  const rand = createRng(2026);
  const targets = [
    createTorusKnotPoints(particleCount, rand),
    createCubeGridPoints(particleCount, rand),
    createOrbitalClusterPoints(particleCount, rand),
    createMonolithPlanesPoints(particleCount, rand),
    createHelixPoints(particleCount, rand),
    createSphereHaloPoints(particleCount, rand),
  ];

  // Deterministic unit scatter vectors for scene-transition dissolve bursts
  const scatterDirs = new Float32Array(particleCount * 3);
  const phases = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const idx = i * 3;
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));

    scatterDirs[idx] = sinPhi * Math.cos(theta);
    scatterDirs[idx + 1] = u;
    scatterDirs[idx + 2] = sinPhi * Math.sin(theta);
    phases[i] = rand() * Math.PI * 2;
  }

  return { targets, scatterDirs, phases };
}

/**
 * Updates vertex buffer in-place by morphing between scene `fromIdx` and `toIdx`
 * with a scroll-velocity & transition-driven particle dissolve burst.
 */
export function updateMorphedPositions(
  positionAttr,
  dataset,
  fromIdx,
  toIdx,
  blendT,
  scatterAmount,
  time,
) {
  const arr = positionAttr.array;
  const fromArr = dataset.targets[fromIdx];
  const toArr = dataset.targets[toIdx];
  const { scatterDirs, phases } = dataset;
  const count = positionAttr.count;

  // Smoothstep easing for cleaner morph curves
  const t = blendT * blendT * (3 - 2 * blendT);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const bx = fromArr[idx] + (toArr[idx] - fromArr[idx]) * t;
    const by = fromArr[idx + 1] + (toArr[idx + 1] - fromArr[idx + 1]) * t;
    const bz = fromArr[idx + 2] + (toArr[idx + 2] - fromArr[idx + 2]) * t;

    const phase = phases[i];
    const drift = Math.sin(time * 0.9 + phase) * 0.045;
    const burst = scatterAmount * (0.65 + 0.55 * Math.sin(phase * 1.7 + time * 1.4));

    arr[idx] = bx + scatterDirs[idx] * burst + drift;
    arr[idx + 1] = by + scatterDirs[idx + 1] * burst + Math.cos(time * 0.75 + phase) * 0.04;
    arr[idx + 2] = bz + scatterDirs[idx + 2] * burst;
  }

  positionAttr.needsUpdate = true;
}
