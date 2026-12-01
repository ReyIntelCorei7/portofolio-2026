import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildMorphDataset, updateMorphedPositions } from './three/morphGeometries';
import {
  computeSceneTimeline,
  evaluateChoreography,
  measureSceneRanges,
} from './three/sceneChoreography';
import { createStoryArtifacts } from './three/storyArtifacts';
import './ThreeBackground.css';

function createCircleSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const center = size / 2;
  const gradient = ctx.createRadialGradient(center, center, 2, center, center, center);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.55, 'rgba(255, 255, 255, 0.85)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function buildParticleColors(count) {
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color('#151515'),
    new THREE.Color('#3a3a36'),
    new THREE.Color('#6b6a64'),
  ];

  for (let i = 0; i < count; i++) {
    const color = palette[i % palette.length];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  return colors;
}

export default function ThreeBackground({
  scrollStateRef,
  storyStateRef,
  onActiveSceneChange,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      100,
    );
    camera.position.set(0, 0.25, 7.2);

    // Editorial studio lighting for warm stone & charcoal surfaces
    const ambientLight = new THREE.AmbientLight(0xfaf8f2, 1.35);
    const keyLight = new THREE.DirectionalLight(0xfffcf5, 1.65);
    keyLight.position.set(5, 6, 6);
    const rimLight = new THREE.DirectionalLight(0xc8c5bc, 0.9);
    rimLight.position.set(-6, -3, -4);
    scene.add(ambientLight, keyLight, rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Chapter-specific 3D storytelling artifacts
    const storyArtifacts = createStoryArtifacts(rootGroup);

    // 2. Morphing particle cloud
    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 750 : 1600;
    const dataset = buildMorphDataset(particleCount);
    const particleGeo = new THREE.BufferGeometry();
    const initialPositions = new Float32Array(dataset.targets[0]);
    const positionAttr = new THREE.BufferAttribute(initialPositions, 3);
    particleGeo.setAttribute('position', positionAttr);
    particleGeo.setAttribute(
      'color',
      new THREE.BufferAttribute(buildParticleColors(particleCount), 3),
    );

    const spriteTexture = createCircleSpriteTexture();
    const particleMat = new THREE.PointsMaterial({
      size: isMobile ? 0.065 : 0.055,
      map: spriteTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    rootGroup.add(particlePoints);

    // 3. Architectural orbital construction rings
    const ringGroup = new THREE.Group();
    const outerRingGeo = new THREE.TorusGeometry(2.7, 0.008, 8, 96);
    const innerRingGeo = new THREE.TorusGeometry(2.05, 0.006, 8, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x151515,
      transparent: true,
      opacity: 0.16,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
    outerRing.rotation.x = Math.PI * 0.38;
    const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
    innerRing.rotation.y = Math.PI * 0.28;
    ringGroup.add(outerRing, innerRing);
    rootGroup.add(ringGroup);

    // Pointer parallax state
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const onPointerMove = (e) => {
      if (prefersReducedMotion) return;
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let sceneRanges = measureSceneRanges();
    const handleResize = () => {
      const width = window.innerWidth;
      const height = Math.max(1, window.innerHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getPixelRatio());
      renderer.setSize(width, height, false);
      sceneRanges = measureSceneRanges();
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver(() => {
      sceneRanges = measureSceneRanges();
    });
    resizeObserver.observe(document.body);

    let smoothedScrollProgress = scrollStateRef?.current?.progress ?? 0;
    let smoothedVelocity = 0;
    let lastReportedScene = -1;
    const targetLookAt = new THREE.Vector3();
    const currentLookAt = new THREE.Vector3();

    let rafId = 0;
    let isPageVisible = !document.hidden;
    const clock = new THREE.Clock();
    let elapsedTime = 0;

    const renderFrame = () => {
      const delta = Math.min(clock.getDelta(), 0.05);
      if (!prefersReducedMotion) {
        elapsedTime += delta;
      }

      const state = scrollStateRef?.current;
      const docMax = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const rawScrollY = state ? state.scroll : window.scrollY;
      const rawProgress = state ? state.progress : rawScrollY / docMax;
      const rawVelocity = state ? Math.abs(state.velocity || 0) : 0;

      smoothedScrollProgress += (rawProgress - smoothedScrollProgress) * 0.14;
      smoothedVelocity += (Math.min(rawVelocity * 0.018, 0.65) - smoothedVelocity) * 0.12;

      const {
        fromIdx,
        toIdx,
        localT,
        activeSceneIdx,
        rawLocal,
        weights,
      } = computeSceneTimeline(rawScrollY, smoothedScrollProgress, sceneRanges);

      if (activeSceneIdx !== lastReportedScene) {
        lastReportedScene = activeSceneIdx;
        if (typeof onActiveSceneChange === 'function') {
          onActiveSceneChange(activeSceneIdx);
        }
      }

      if (storyStateRef?.current) {
        if (activeSceneIdx === 4) {
          storyStateRef.current.timelineProgress = rawLocal;
        } else if (activeSceneIdx < 4) {
          storyStateRef.current.timelineProgress = 0;
        } else {
          storyStateRef.current.timelineProgress = 1;
        }
      }

      const choreo = evaluateChoreography(fromIdx, toIdx, localT);

      const isCompact = window.innerWidth <= 960;
      const isPortrait = camera.aspect < 0.9;
      const aspectBoost = Math.max(0, 1.35 - camera.aspect) * 2.25;
      camera.position.x += (choreo.cameraPos[0] - camera.position.x) * 0.08;
      camera.position.y += (choreo.cameraPos[1] - camera.position.y) * 0.08;
      camera.position.z +=
        (choreo.cameraPos[2] + aspectBoost - camera.position.z) * 0.08;

      targetLookAt.set(
        choreo.cameraLookAt[0],
        choreo.cameraLookAt[1],
        choreo.cameraLookAt[2],
      );
      currentLookAt.lerp(targetLookAt, 0.08);
      camera.lookAt(currentLookAt);

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      // On compact/mobile viewports where cards center horizontally, frame sculpture neatly above/around cards
      const groupXScale = isCompact ? 0.18 : 1;
      const compactYOffset = isCompact && activeSceneIdx !== 2 ? 1.9 : 0;
      const targetGroupScale = isPortrait && activeSceneIdx !== 2 ? 0.78 : 1;
      rootGroup.scale.x += (targetGroupScale - rootGroup.scale.x) * 0.08;
      rootGroup.scale.y += (targetGroupScale - rootGroup.scale.y) * 0.08;
      rootGroup.scale.z += (targetGroupScale - rootGroup.scale.z) * 0.08;
      rootGroup.position.x +=
        (choreo.groupPos[0] * groupXScale - rootGroup.position.x) * 0.08;
      rootGroup.position.y +=
        (choreo.groupPos[1] + compactYOffset - rootGroup.position.y) * 0.08;
      rootGroup.position.z += (choreo.groupPos[2] - rootGroup.position.z) * 0.08;

      // Keep X/Z upright with subtle bounded sway so vertical structures (Timeline/About) never tumble sideways
      const rotX =
        choreo.groupRotOffset[0] +
        Math.sin(elapsedTime * 0.45) * 0.06 +
        pointer.y * 0.14;
      const rotY =
        choreo.groupRotOffset[1] +
        elapsedTime * choreo.rotSpeed[1] +
        pointer.x * 0.22;
      const rotZ =
        choreo.groupRotOffset[2] +
        Math.cos(elapsedTime * 0.35) * 0.04;

      rootGroup.rotation.x += (rotX - rootGroup.rotation.x) * 0.08;
      rootGroup.rotation.y += (rotY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.z += (rotZ - rootGroup.rotation.z) * 0.08;

      // Update story-driven 3D artifacts
      storyArtifacts.update(weights, elapsedTime, storyStateRef?.current, isPortrait);

      // Ring motion
      ringGroup.scale.setScalar(choreo.ringScale);
      outerRing.rotation.z = elapsedTime * 0.12;
      innerRing.rotation.x = -elapsedTime * 0.16;
      ringMat.opacity = choreo.wireOpacity * 0.72;

      // Morph particle cloud & trigger dissolve burst on transitions / fast scroll
      const scatterAmount = prefersReducedMotion
        ? 0
        : choreo.transitionBurst * 0.72 + smoothedVelocity * 0.45;
      particleMat.opacity = choreo.particleOpacity;
      updateMorphedPositions(
        positionAttr,
        dataset,
        fromIdx,
        toIdx,
        localT,
        scatterAmount,
        elapsedTime,
      );

      renderer.render(scene, camera);

      if (!prefersReducedMotion && isPageVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible && !prefersReducedMotion) {
        clock.getDelta();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      } else if (!isPageVisible) {
        cancelAnimationFrame(rafId);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleReducedMotionScroll = () => {
      if (prefersReducedMotion) {
        renderFrame();
      }
    };
    window.addEventListener('scroll', handleReducedMotionScroll, { passive: true });

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleReducedMotionScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver.disconnect();

      storyArtifacts.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (spriteTexture) spriteTexture.dispose();
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [scrollStateRef, storyStateRef, onActiveSceneChange]);

  return (
    <div className="three-background" aria-hidden="true">
      <canvas ref={canvasRef} className="three-canvas" />
      <svg
        className="three-construction-overlay"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx="720"
          cy="450"
          r="340"
          fill="none"
          stroke="#151515"
          strokeOpacity="0.06"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
        <circle
          cx="1110"
          cy="220"
          r="210"
          fill="none"
          stroke="#151515"
          strokeOpacity="0.05"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="450"
          x2="1440"
          y2="450"
          stroke="#151515"
          strokeOpacity="0.045"
          strokeWidth="1"
        />
        <line
          x1="720"
          y1="0"
          x2="720"
          y2="900"
          stroke="#151515"
          strokeOpacity="0.045"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
