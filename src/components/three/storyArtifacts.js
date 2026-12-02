import * as THREE from 'three';

const SKILL_ACCENTS = [
  new THREE.Color('#6c5ce7'), // Frontend
  new THREE.Color('#10b981'), // Backend
  new THREE.Color('#f97316'), // Mobile & Game
  new THREE.Color('#ec4899'), // Design Tools
];

const PROJECT_ACCENTS = [
  new THREE.Color('#4b7399'), // Yagataw Hotel
  new THREE.Color('#2e9e5b'), // Tokopedia Clone
];

const BASE_STONE = new THREE.Color('#dad8cf');
const BASE_WIRE = new THREE.Color('#151515');

function createWireOverlay(geometry, opacity = 0.25) {
  const edges = new THREE.EdgesGeometry(geometry);
  const mat = new THREE.LineBasicMaterial({
    color: 0x151515,
    transparent: true,
    opacity,
  });
  return { line: new THREE.LineSegments(edges, mat), edges, mat };
}

function setGroupOpacity(group, factor) {
  group.visible = factor > 0.02;
  if (!group.visible) return;
  group.traverse((child) => {
    if (child.material && typeof child.material.userData?.baseOpacity === 'number') {
      child.material.opacity = child.material.userData.baseOpacity * factor;
    }
  });
}

function tagBaseOpacity(mat, baseOpacity) {
  mat.transparent = true;
  mat.opacity = baseOpacity;
  mat.userData.baseOpacity = baseOpacity;
  return mat;
}

/**
 * Builds the 6 chapter-specific 3D storytelling groups inside `parentGroup`.
 */
export function createStoryArtifacts(parentGroup) {
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  // ---------------------------------------------------------------------------
  // 0. INTRO: Blueprint Wireframe Cube + Inner Code Spark
  // ---------------------------------------------------------------------------
  const introGroup = new THREE.Group();
  const outerBoxGeo = track(new THREE.BoxGeometry(1.9, 1.9, 1.9));
  const outerBoxWire = createWireOverlay(outerBoxGeo, 0.34);
  track(outerBoxWire.edges);
  tagBaseOpacity(track(outerBoxWire.mat), 0.34);

  const midBoxGeo = track(new THREE.BoxGeometry(1.25, 1.25, 1.25));
  const midBoxWire = createWireOverlay(midBoxGeo, 0.22);
  track(midBoxWire.edges);
  tagBaseOpacity(track(midBoxWire.mat), 0.22);

  const sparkGeo = track(new THREE.OctahedronGeometry(0.42, 0));
  const sparkMat = tagBaseOpacity(
    track(
      new THREE.MeshStandardMaterial({
        color: 0x151515,
        roughness: 0.3,
        metalness: 0.35,
        flatShading: true,
      }),
    ),
    0.88,
  );
  const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
  introGroup.add(outerBoxWire.line, midBoxWire.line, sparkMesh);
  parentGroup.add(introGroup);

  // ---------------------------------------------------------------------------
  // 1. ABOUT: Modular Architectural Foundation Blocks
  // ---------------------------------------------------------------------------
  const aboutGroup = new THREE.Group();
  const blockSpecs = [
    { pos: [0, -0.8, 0], size: [1.65, 0.42, 1.65] },
    { pos: [-0.22, -0.32, 0.12], size: [1.2, 0.44, 1.2] },
    { pos: [0.18, 0.18, -0.08], size: [0.95, 0.46, 0.95] },
    { pos: [-0.08, 0.7, 0.06], size: [0.68, 0.48, 0.68] },
    { pos: [0.05, 1.18, 0], size: [0.42, 0.42, 0.42] },
  ];
  const blockMat = tagBaseOpacity(
    track(
      new THREE.MeshStandardMaterial({
        color: 0xd9d7ce,
        roughness: 0.55,
        metalness: 0.12,
        flatShading: true,
      }),
    ),
    0.85,
  );
  const blockEntries = blockSpecs.map((spec) => {
    const geo = track(new THREE.BoxGeometry(...spec.size));
    const mesh = new THREE.Mesh(geo, blockMat);
    const wire = createWireOverlay(geo, 0.32);
    track(wire.edges);
    tagBaseOpacity(track(wire.mat), 0.32);
    const wrap = new THREE.Group();
    wrap.position.set(...spec.pos);
    wrap.add(mesh, wire.line);
    aboutGroup.add(wrap);
    return { wrap, baseY: spec.pos[1] };
  });
  parentGroup.add(aboutGroup);

  // ---------------------------------------------------------------------------
  // 2. SKILLS: 4 Distinct Craft Artifacts (Frontend, Backend, Mobile/Game, Design)
  // ---------------------------------------------------------------------------
  const skillsGroup = new THREE.Group();
  const skillPositions = [
    [-2.4, 1.62, 0.2], // Frontend (upper-left, clear of center cards)
    [2.4, 1.62, 0.2], // Backend (upper-right, clear of center cards)
    [-2.25, -1.62, 0.25], // Mobile & Game (lower-left, clear of center cards)
    [2.25, -1.62, 0.25], // Design Tools (lower-right, clear of center cards)
  ];

  const skillEntries = skillPositions.map((pos, idx) => {
    const wrap = new THREE.Group();
    wrap.position.set(...pos);

    const mat = tagBaseOpacity(
      track(
        new THREE.MeshStandardMaterial({
          color: BASE_STONE.clone(),
          roughness: 0.42,
          metalness: 0.18,
          flatShading: true,
        }),
      ),
      0.88,
    );
    const wireMat = tagBaseOpacity(
      track(
        new THREE.LineBasicMaterial({
          color: BASE_WIRE.clone(),
        }),
      ),
      0.34,
    );

    if (idx === 0) {
      // Frontend: Layered UI Window Frame
      const frameGeo = track(new THREE.BoxGeometry(0.92, 0.64, 0.08));
      const barGeo = track(new THREE.BoxGeometry(0.92, 0.12, 0.1));
      const frameMesh = new THREE.Mesh(frameGeo, mat);
      const barMesh = new THREE.Mesh(barGeo, mat);
      barMesh.position.y = 0.28;
      const wire = new THREE.LineSegments(track(new THREE.EdgesGeometry(frameGeo)), wireMat);
      wrap.add(frameMesh, barMesh, wire);
    } else if (idx === 1) {
      // Backend: 3 Stacked Database / Server Cylinders
      const tierGeo = track(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 16));
      const tierEdges = track(new THREE.EdgesGeometry(tierGeo));
      [-0.24, 0, 0.24].forEach((ty) => {
        const tier = new THREE.Mesh(tierGeo, mat);
        tier.position.y = ty;
        const wire = new THREE.LineSegments(tierEdges, wireMat);
        wire.position.y = ty;
        wrap.add(tier, wire);
      });
    } else if (idx === 2) {
      // Mobile & Game: Handheld Device / Prism Controller
      const bodyGeo = track(new THREE.BoxGeometry(0.52, 0.88, 0.12));
      const dpadGeo = track(new THREE.OctahedronGeometry(0.14, 0));
      const body = new THREE.Mesh(bodyGeo, mat);
      const dpad = new THREE.Mesh(dpadGeo, mat);
      dpad.position.set(0, -0.14, 0.09);
      const wire = new THREE.LineSegments(track(new THREE.EdgesGeometry(bodyGeo)), wireMat);
      wrap.add(body, dpad, wire);
    } else {
      // Design Tools: Sculptural Ring + Pen-Nib Cone
      const ringGeo = track(new THREE.TorusGeometry(0.36, 0.06, 10, 28));
      const nibGeo = track(new THREE.ConeGeometry(0.18, 0.5, 4));
      const ring = new THREE.Mesh(ringGeo, mat);
      const nib = new THREE.Mesh(nibGeo, mat);
      nib.rotation.z = -Math.PI * 0.25;
      const wire = new THREE.LineSegments(track(new THREE.EdgesGeometry(nibGeo)), wireMat);
      wire.rotation.z = -Math.PI * 0.25;
      wrap.add(ring, nib, wire);
    }

    skillsGroup.add(wrap);
    return {
      wrap,
      mat,
      wireMat,
      basePos: new THREE.Vector3(...pos),
      highlight: 0,
    };
  });
  parentGroup.add(skillsGroup);

  // ---------------------------------------------------------------------------
  // 3. PROJECTS: Gallery Architectural Frames (Ambient stage behind Device Showcase)
  // ---------------------------------------------------------------------------
  const projectsBgGroup = new THREE.Group();
  const galleryFrameSpecs = [
    { pos: [-3.15, 0.25, -0.7], rotY: 0.28, w: 1.5, h: 2.1 },
    { pos: [3.15, -0.2, -0.6], rotY: -0.32, w: 1.5, h: 2.1 },
  ];
  const projectWireMat = tagBaseOpacity(
    track(new THREE.LineBasicMaterial({ color: BASE_WIRE.clone() })),
    0.26,
  );
  galleryFrameSpecs.forEach((spec) => {
    const geo = track(new THREE.BoxGeometry(spec.w, spec.h, 0.05));
    const edges = track(new THREE.EdgesGeometry(geo));
    const line = new THREE.LineSegments(edges, projectWireMat);
    line.position.set(...spec.pos);
    line.rotation.y = spec.rotY;
    projectsBgGroup.add(line);
  });
  parentGroup.add(projectsBgGroup);

  // ---------------------------------------------------------------------------
  // 4. HONORS: 3D Laurel Crown & 8 Orbiting Certificate Gem Nodes (2025-2026)
  // ---------------------------------------------------------------------------
  const honorsGroup = new THREE.Group();
  const crownCoreGeo = track(new THREE.OctahedronGeometry(0.65, 0));
  const crownCoreMat = tagBaseOpacity(
    track(
      new THREE.MeshStandardMaterial({
        color: BASE_STONE.clone(),
        roughness: 0.35,
        metalness: 0.35,
        flatShading: true,
      }),
    ),
    0.85,
  );
  const crownCoreMesh = new THREE.Mesh(crownCoreGeo, crownCoreMat);
  const crownWire = createWireOverlay(crownCoreGeo, 0.34);
  track(crownWire.edges);
  tagBaseOpacity(track(crownWire.mat), 0.34);

  const laurelRingGeo = track(new THREE.TorusGeometry(2.3, 0.015, 8, 72));
  const laurelMat = tagBaseOpacity(
    track(new THREE.MeshBasicMaterial({ color: BASE_WIRE.clone() })),
    0.26,
  );
  const laurelRingA = new THREE.Mesh(laurelRingGeo, laurelMat);
  laurelRingA.rotation.x = Math.PI * 0.36;
  const laurelRingB = new THREE.Mesh(laurelRingGeo, laurelMat);
  laurelRingB.rotation.y = Math.PI * 0.34;
  laurelRingB.rotation.x = -Math.PI * 0.22;

  const gemGeo = track(new THREE.OctahedronGeometry(0.14, 0));
  const honorGems = Array.from({ length: 8 }, (_, i) => {
    const gemMat = tagBaseOpacity(
      track(
        new THREE.MeshStandardMaterial({
          color: BASE_STONE.clone(),
          roughness: 0.38,
          metalness: 0.28,
          flatShading: true,
        }),
      ),
      0.86,
    );
    const mesh = new THREE.Mesh(gemGeo, gemMat);
    const angle = (i / 8) * Math.PI * 2;
    mesh.position.set(
      Math.cos(angle) * 2.3,
      Math.sin(angle * 2) * 0.45,
      Math.sin(angle) * 2.3,
    );
    honorsGroup.add(mesh);
    return { mesh, gemMat, baseAngle: angle };
  });

  honorsGroup.add(crownCoreMesh, crownWire.line, laurelRingA, laurelRingB);
  parentGroup.add(honorsGroup);

  // ---------------------------------------------------------------------------
  // 5. CONTACT: Signal Beacon Sphere + Expanding Pulse Rings
  // ---------------------------------------------------------------------------
  const signalGroup = new THREE.Group();
  const beaconGeo = track(new THREE.IcosahedronGeometry(0.85, 1));
  const beaconMat = tagBaseOpacity(
    track(
      new THREE.MeshStandardMaterial({
        color: BASE_STONE.clone(),
        roughness: 0.45,
        metalness: 0.2,
        flatShading: true,
      }),
    ),
    0.85,
  );
  const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
  const beaconWire = createWireOverlay(beaconGeo, 0.28);
  track(beaconWire.edges);
  tagBaseOpacity(track(beaconWire.mat), 0.28);

  const pulseRingGeo = track(new THREE.TorusGeometry(1.1, 0.014, 8, 64));
  const pulseRings = [0, 1, 2].map((i) => {
    const mat = tagBaseOpacity(
      track(new THREE.MeshBasicMaterial({ color: BASE_WIRE.clone() })),
      0.32,
    );
    const mesh = new THREE.Mesh(pulseRingGeo, mat);
    mesh.rotation.x = Math.PI * 0.36;
    signalGroup.add(mesh);
    return { mesh, mat, phase: i / 3 };
  });
  signalGroup.add(beaconMesh, beaconWire.line);
  parentGroup.add(signalGroup);

  const tempColor = new THREE.Color();

  function update(weights, time, storyState, isPortrait = false) {
    // 0. Intro Blueprint
    const w0 = weights[0];
    setGroupOpacity(introGroup, w0);
    if (introGroup.visible) {
      introGroup.scale.setScalar(0.85 + w0 * 0.2);
      outerBoxWire.line.rotation.y = time * 0.22;
      outerBoxWire.line.rotation.x = time * 0.12;
      midBoxWire.line.rotation.y = -time * 0.32;
      sparkMesh.rotation.y = time * 0.6;
      sparkMesh.scale.setScalar(1 + Math.sin(time * 2.2) * 0.12);
    }

    // 1. About Foundation
    const w1 = weights[1];
    setGroupOpacity(aboutGroup, w1);
    if (aboutGroup.visible) {
      aboutGroup.scale.setScalar(0.75 + w1 * 0.25);
      blockEntries.forEach((entry, i) => {
        entry.wrap.position.y =
          entry.baseY + Math.sin(time * 1.1 + i * 0.6) * 0.04;
        entry.wrap.rotation.y = time * 0.12 + i * 0.22;
      });
    }

    // 2. Skills Craft Arsenal (interactive hover sync)
    const w2 = weights[2];
    setGroupOpacity(skillsGroup, w2);
    if (skillsGroup.visible) {
      const hoveredSkill = storyState?.hoveredSkillIndex ?? -1;
      const xSpread = isPortrait ? 0.46 : 1;
      const ySpread = isPortrait ? 1.15 : 1;
      skillEntries.forEach((entry, i) => {
        const isHovered = hoveredSkill === i;
        const targetHighlight = isHovered ? 1 : 0;
        entry.highlight += (targetHighlight - entry.highlight) * 0.12;

        const floatY = Math.sin(time * 1.4 + i * 1.3) * 0.08;
        const baseScale = isPortrait ? 0.62 : 0.72;
        const focusScale = baseScale + w2 * 0.28 + entry.highlight * 0.42;
        entry.wrap.scale.setScalar(focusScale);
        entry.wrap.position.set(
          entry.basePos.x * xSpread * (0.7 + w2 * 0.3) * (1 - entry.highlight * 0.1),
          entry.basePos.y * ySpread + floatY,
          entry.basePos.z + entry.highlight * 1.15,
        );
        entry.wrap.rotation.y = time * (0.55 + entry.highlight * 1.1) + i;
        entry.wrap.rotation.x = Math.sin(time * 0.6 + i) * 0.22;

        entry.mat.color.copy(BASE_STONE).lerp(SKILL_ACCENTS[i], entry.highlight * 0.85);
        entry.wireMat.color.copy(BASE_WIRE).lerp(SKILL_ACCENTS[i], entry.highlight * 0.65);
      });
    }

    // 3. Projects Gallery Frames
    const w3 = weights[3];
    setGroupOpacity(projectsBgGroup, w3);
    if (projectsBgGroup.visible) {
      const projIdx = storyState?.activeProjectIndex ?? 0;
      const projColor = PROJECT_ACCENTS[projIdx] || PROJECT_ACCENTS[0];
      projectWireMat.color.lerp(projColor, 0.08);
      projectsBgGroup.rotation.y = Math.sin(time * 0.35) * 0.08;
    }

    // 4. Honors Laurel Crown (synced to active certificate tier color)
    const w4 = weights[4];
    setGroupOpacity(honorsGroup, w4);
    if (honorsGroup.visible) {
      const certHex = storyState?.activeCertColor || '#d4a017';
      const activeCertIdx = storyState?.activeCertIndex ?? 0;
      tempColor.set(certHex);

      crownCoreMat.color.lerp(tempColor, 0.08);
      crownWire.mat.color.copy(BASE_WIRE).lerp(tempColor, 0.5);
      laurelMat.color.copy(BASE_WIRE).lerp(tempColor, 0.45);

      crownCoreMesh.rotation.y = time * 0.42;
      crownWire.line.rotation.y = time * 0.42;
      laurelRingA.rotation.z = time * 0.18;
      laurelRingB.rotation.z = -time * 0.22;

      honorGems.forEach((gem, i) => {
        const isSelected = i === activeCertIdx % 8;
        const a = gem.baseAngle + time * 0.22;
        gem.mesh.position.set(
          Math.cos(a) * 2.3,
          Math.sin(a * 2 + time * 0.6) * 0.45,
          Math.sin(a) * 2.3,
        );
        gem.mesh.scale.setScalar((isSelected ? 1.55 : 0.85) * (0.7 + w4 * 0.3));
        gem.mesh.rotation.y = time * 0.9 + i;
        gem.gemMat.color.lerp(isSelected ? tempColor : BASE_STONE, 0.12);
      });
    }

    // 5. Contact Signal Beacon (interactive social hover sync)
    const w5 = weights[5];
    setGroupOpacity(signalGroup, w5);
    if (signalGroup.visible) {
      const socialHex = storyState?.hoveredSocialColor || '';
      const hasHover = Boolean(socialHex);
      if (hasHover) {
        tempColor.set(socialHex);
      } else {
        tempColor.copy(BASE_STONE);
      }
      beaconMat.color.lerp(tempColor, 0.1);
      beaconMesh.rotation.y = time * 0.35;
      beaconWire.line.rotation.y = time * 0.35;

      const speed = hasHover ? 0.85 : 0.42;
      pulseRings.forEach((ring) => {
        const cycle = (time * speed + ring.phase) % 1;
        ring.mesh.scale.setScalar(0.7 + cycle * 0.95);
        ring.mat.opacity = (1 - cycle) * (hasHover ? 0.55 : 0.28) * w5;
        ring.mat.color.lerp(hasHover ? tempColor : BASE_WIRE, 0.1);
      });
    }
  }

  function dispose() {
    disposables.forEach((item) => {
      if (item && typeof item.dispose === 'function') {
        item.dispose();
      }
    });
  }

  return { update, dispose };
}
