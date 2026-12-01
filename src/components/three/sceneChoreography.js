/**
 * Scroll-driven 3D camera & sculptural object choreography across the 6 portfolio scenes.
 */

export const STORY_CHAPTERS = [
  { id: '01', code: 'THE SPARK', caption: 'Dari satu baris kode', selector: '.intro-scene' },
  { id: '02', code: 'FOUNDATION', caption: 'Fondasi XII PPLG 2', selector: '.about-scene' },
  { id: '03', code: 'ARSENAL', caption: '4 Pilar keahlian', selector: '.skills-scene' },
  { id: '04', code: 'ARTIFACTS', caption: 'Karya & produk nyata', selector: '.projects-scene-container' },
  { id: '05', code: 'JOURNEY', caption: 'Perjalanan 2022–2025', selector: '.timeline-scene' },
  { id: '06', code: 'THE SIGNAL', caption: 'Terhubung & berkolaborasi', selector: '.contact-scene' },
];

export const SCENE_SELECTORS = STORY_CHAPTERS.map((ch) => ch.selector);

/**
 * Per-scene 3D keyframes (indices 0..5 match SCENE_SELECTORS).
 * Positions are deliberately balanced around editorial typography for readability.
 */
export const SCENE_KEYFRAMES = [
  {
    name: 'Intro',
    cameraPos: [0, 0.15, 7.2],
    cameraLookAt: [0, 0, 0],
    groupPos: [2.15, 0.1, -0.35],
    groupRotOffset: [0.18, -0.35, 0.06],
    rotSpeed: [0, 0.22, 0],
    coreScale: 0.95,
    wireOpacity: 0.24,
    particleOpacity: 0.72,
    ringScale: 0.85,
    satelliteSpread: 0.0,
  },
  {
    name: 'About',
    cameraPos: [0, 0.05, 7.0],
    cameraLookAt: [0, 0, 0],
    groupPos: [-2.55, -0.05, -0.3],
    groupRotOffset: [0.16, 0.35, -0.04],
    rotSpeed: [0, 0.16, 0],
    coreScale: 0.92,
    wireOpacity: 0.24,
    particleOpacity: 0.72,
    ringScale: 0.68,
    satelliteSpread: 0.2,
  },
  {
    name: 'Skills',
    cameraPos: [0, 0.05, 7.8],
    cameraLookAt: [0, 0, 0],
    groupPos: [0, 0, -0.35],
    groupRotOffset: [0.04, 0.0, 0.0],
    rotSpeed: [0, 0.05, 0],
    coreScale: 0.68,
    wireOpacity: 0.2,
    particleOpacity: 0.76,
    ringScale: 0.95,
    satelliteSpread: 1.0,
  },
  {
    name: 'Projects',
    cameraPos: [0.2, 0.1, 7.6],
    cameraLookAt: [0, 0, 0],
    groupPos: [0, 0, -0.8],
    groupRotOffset: [0.05, -0.18, 0.04],
    rotSpeed: [0, 0.1, 0],
    coreScale: 0.7,
    wireOpacity: 0.22,
    particleOpacity: 0.68,
    ringScale: 1.15,
    satelliteSpread: 0.35,
  },
  {
    name: 'Timeline',
    cameraPos: [0, 0.0, 7.0],
    cameraLookAt: [0, 0, 0],
    groupPos: [2.5, 0.0, -0.3],
    groupRotOffset: [0.06, 0.25, 0.0],
    rotSpeed: [0, 0.18, 0],
    coreScale: 0.85,
    wireOpacity: 0.22,
    particleOpacity: 0.76,
    ringScale: 0.68,
    satelliteSpread: 0.15,
  },
  {
    name: 'Contact',
    cameraPos: [0, -0.02, 7.0],
    cameraLookAt: [0, 0, 0],
    groupPos: [2.55, 0.05, -0.3],
    groupRotOffset: [0.14, 0.1, 0.02],
    rotSpeed: [0, 0.14, 0],
    coreScale: 0.92,
    wireOpacity: 0.24,
    particleOpacity: 0.76,
    ringScale: 0.72,
    satelliteSpread: 0.0,
  },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function smoothstep(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * Measures DOM top offsets of the 6 scene elements.
 */
export function measureSceneRanges() {
  const totalHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const measured = [];

  for (const selector of SCENE_SELECTORS) {
    const el = document.querySelector(selector);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    measured.push({ top, height: rect.height });
  }

  if (measured.length !== SCENE_KEYFRAMES.length) {
    return null;
  }

  return { measured, totalHeight };
}

/**
 * Maps current vertical scrollY to a continuous scene float [0 .. 5].
 * Uses measured scene sections when available, with a fallback to normalized scroll.
 */
export function computeSceneTimeline(scrollY, fallbackProgress, ranges) {
  const maxIndex = SCENE_KEYFRAMES.length - 1;

  const buildWeights = (sceneFloat) =>
    SCENE_KEYFRAMES.map((_, i) => Math.max(0, 1 - Math.abs(sceneFloat - i)));

  if (!ranges || ranges.measured.length !== SCENE_KEYFRAMES.length) {
    const clamped = Math.max(0, Math.min(1, fallbackProgress));
    const sceneFloat = clamped * maxIndex;
    const fromIdx = Math.min(maxIndex, Math.floor(sceneFloat));
    const toIdx = Math.min(maxIndex, fromIdx + 1);
    const localT = sceneFloat - fromIdx;
    const activeSceneIdx = Math.round(sceneFloat);
    return {
      sceneFloat,
      fromIdx,
      toIdx,
      localT,
      activeSceneIdx,
      rawLocal: localT,
      weights: buildWeights(sceneFloat),
    };
  }

  const { measured } = ranges;
  // Center of viewport gives intuitive scene transition timing
  const anchorY = scrollY + window.innerHeight * 0.45;

  let sceneIdx = 0;
  for (let i = 0; i < measured.length; i++) {
    if (anchorY >= measured[i].top) {
      sceneIdx = i;
    }
  }

  const current = measured[sceneIdx];
  const next = measured[Math.min(maxIndex, sceneIdx + 1)];
  const span = sceneIdx < maxIndex ? Math.max(1, next.top - current.top) : Math.max(1, current.height);
  const rawLocal = Math.max(0, Math.min(1, (anchorY - current.top) / span));

  // Keep shape stable through each scene's main content and morph smoothly near its exit (0.72..1.0)
  const morphWindow = sceneIdx < maxIndex ? smoothstep((rawLocal - 0.72) / 0.28) : 0;
  const sceneFloat = Math.min(maxIndex, sceneIdx + morphWindow);
  const fromIdx = Math.min(maxIndex, Math.floor(sceneFloat));
  const toIdx = Math.min(maxIndex, fromIdx + 1);
  const localT = sceneFloat - fromIdx;
  const activeSceneIdx = Math.round(sceneFloat);

  return {
    sceneFloat,
    fromIdx,
    toIdx,
    localT,
    activeSceneIdx,
    rawLocal,
    weights: buildWeights(sceneFloat),
  };
}

/**
 * Evaluates interpolated 3D choreography parameters from `fromIdx`, `toIdx`, and `localT`.
 */
export function evaluateChoreography(fromIdx, toIdx, localT) {
  const a = SCENE_KEYFRAMES[fromIdx];
  const b = SCENE_KEYFRAMES[toIdx];
  const t = smoothstep(localT);

  // Bell-curve transition burst peaks at t = 0.5 during scene morphing
  const transitionBurst = Math.sin(Math.PI * localT);

  return {
    cameraPos: lerpVec3(a.cameraPos, b.cameraPos, t),
    cameraLookAt: lerpVec3(a.cameraLookAt, b.cameraLookAt, t),
    groupPos: lerpVec3(a.groupPos, b.groupPos, t),
    groupRotOffset: lerpVec3(a.groupRotOffset, b.groupRotOffset, t),
    rotSpeed: lerpVec3(a.rotSpeed, b.rotSpeed, t),
    coreScale: lerp(a.coreScale, b.coreScale, t),
    wireOpacity: lerp(a.wireOpacity, b.wireOpacity, t),
    particleOpacity: lerp(a.particleOpacity, b.particleOpacity, t),
    ringScale: lerp(a.ringScale, b.ringScale, t),
    satelliteSpread: lerp(a.satelliteSpread, b.satelliteSpread, t),
    transitionBurst,
  };
}
