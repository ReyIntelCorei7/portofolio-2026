import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  getCertificateTexture,
  getOrientedPreviewUrl,
} from './three/certificateTextures';
import './CertificateStage3D.css';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl2') || c.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

/**
 * Interactive 3D orbital plaque carousel displaying certificates in Three.js
 * with pointer tilt inspection, curved depth layout, and click-to-select/inspect.
 */
export default function CertificateStage3D({
  items,
  activeIndex,
  showSecondary,
  onSelectIndex,
  onInspectActive,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const activeIndexRef = useRef(activeIndex);
  const showSecondaryRef = useRef(showSecondary);
  const onSelectRef = useRef(onSelectIndex);
  const onInspectRef = useRef(onInspectActive);
  const pointerRef = useRef({ tx: 0, ty: 0, x: 0, y: 0, inside: false });
  const [webglOk] = useState(hasWebGL);
  const [fallbackUrl, setFallbackUrl] = useState('');

  const renderNowRef = useRef(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    showSecondaryRef.current = showSecondary;
    onSelectRef.current = onSelectIndex;
    onInspectRef.current = onInspectActive;
    if (typeof renderNowRef.current === 'function') {
      renderNowRef.current();
    }
  }, [activeIndex, showSecondary, onSelectIndex, onInspectActive]);

  // Fallback image preview when WebGL is disabled
  useEffect(() => {
    if (webglOk) return undefined;
    const active = items[activeIndex];
    if (!active) return undefined;
    const useSec = showSecondary && active.secondaryImage;
    const src = useSec ? active.secondaryImage : active.image;
    const rot = useSec ? active.secondaryRotateDeg : active.rotateDeg;
    let alive = true;
    getOrientedPreviewUrl(src, rot, 1024).then((url) => {
      if (alive) setFallbackUrl(url);
    });
    return () => {
      alive = false;
    };
  }, [webglOk, items, activeIndex, showSecondary]);

  useEffect(() => {
    if (!webglOk) return undefined;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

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

    const getSize = () => ({
      w: Math.max(240, container.clientWidth || 560),
      h: Math.max(180, container.clientHeight || 390),
    });

    const initial = getSize();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initial.w, initial.h, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, initial.w / initial.h, 0.1, 40);
    camera.position.set(0, 0.08, 6.2);

    const ambient = new THREE.AmbientLight(0xffffff, 1.5);
    const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.35);
    keyLight.position.set(3, 5, 6);
    const rimLight = new THREE.DirectionalLight(0xd8d5cc, 0.7);
    rimLight.position.set(-4, -2, 3);
    scene.add(ambient, keyLight, rimLight);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    const placeholderMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf4f3ef,
      }),
    );

    let cancelled = false;
    const plaques = items.map((cert, index) => {
      const isPortrait = cert.aspect === 'portrait';
      const w = isPortrait ? 1.68 : 2.75;
      const h = isPortrait ? 2.36 : 1.94;

      const wrap = new THREE.Group();

      // Charcoal / metallic outer plaque frame
      const frameGeo = track(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08));
      const frameMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x1a1a18,
          roughness: 0.42,
          metalness: 0.25,
          transparent: true,
          opacity: 1,
        }),
      );
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);

      // Subtle tier-colored edge trim
      const edgeGeo = track(new THREE.EdgesGeometry(frameGeo));
      const edgeMat = track(
        new THREE.LineBasicMaterial({
          color: new THREE.Color(cert.tierColor || '#151515'),
          transparent: true,
          opacity: 0.9,
        }),
      );
      const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);

      // Hard neo-brutalist backing shadow plate
      const shadowGeo = track(new THREE.PlaneGeometry(w + 0.14, h + 0.14));
      const shadowMat = track(
        new THREE.MeshBasicMaterial({
          color: 0x151515,
          transparent: true,
          opacity: 0.9,
        }),
      );
      const shadowPlate = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlate.position.set(0.09, -0.09, -0.06);

      // Certificate artwork face
      const faceGeo = track(new THREE.PlaneGeometry(w, h));
      const faceMat = track(
        new THREE.MeshBasicMaterial({
          map: null,
          color: 0xffffff,
          transparent: true,
          opacity: 1,
        }),
      );
      const faceMesh = new THREE.Mesh(faceGeo, placeholderMat);
      faceMesh.position.z = 0.044;
      faceMesh.userData.certIndex = index;
      frameMesh.userData.certIndex = index;

      wrap.add(shadowPlate, frameMesh, edgeLines, faceMesh);
      stageGroup.add(wrap);

      // Load primary texture asynchronously with auto-orientation
      getCertificateTexture(cert.image, cert.rotateDeg, 960)
        .then((tex) => {
          if (cancelled) return;
          faceMat.map = tex;
          faceMat.needsUpdate = true;
          faceMesh.material = faceMat;
        })
        .catch(() => {});

      let secondaryTex = null;
      if (cert.secondaryImage) {
        getCertificateTexture(
          cert.secondaryImage,
          cert.secondaryRotateDeg ?? cert.rotateDeg,
          960,
        )
          .then((tex) => {
            if (cancelled) return;
            secondaryTex = tex;
          })
          .catch(() => {});
      }

      return {
        wrap,
        frameMat,
        edgeMat,
        shadowMat,
        faceMat,
        faceMesh,
        cert,
        getSecondaryTex: () => secondaryTex,
        primaryTexLoaded: () => faceMat.map,
      };
    });

    // Raycaster for clicking plaques
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 10) return;
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const targets = plaques.map((p) => p.faceMesh);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.certIndex;
        if (typeof idx === 'number') {
          if (idx === activeIndexRef.current) {
            onInspectRef.current?.();
          } else {
            onSelectRef.current?.(idx);
          }
        }
      }
    };

    const onPointerMove = (e) => {
      if (prefersReducedMotion) return;
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.tx =
        ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerRef.current.ty =
        ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      pointerRef.current.inside = true;
    };

    const onPointerLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
      pointerRef.current.inside = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    const handleResize = () => {
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let isInViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    let smoothedIndex = activeIndexRef.current;
    let rafId = 0;
    let elapsed = 0;
    let last = performance.now();
    let activePrimaryTex = null;

    const animate = (now) => {
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;
      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      if (isInViewport && !document.hidden) {
        const targetIdx = activeIndexRef.current;
        smoothedIndex += (targetIdx - smoothedIndex) * 0.12;

        const p = pointerRef.current;
        p.x += (p.tx - p.x) * 0.1;
        p.y += (p.ty - p.y) * 0.1;

        const compactScale = camera.aspect < 1.15 ? 0.92 : 1.05;
        camera.position.z +=
          ((camera.aspect < 1.15 ? 5.6 : 6.1) - camera.position.z) * 0.08;

        plaques.forEach((plaque, i) => {
          const offset = i - smoothedIndex;
          const absOff = Math.abs(offset);

          // Swap primary / secondary texture if item supports prize toggle
          if (i === targetIdx && plaque.cert.secondaryImage) {
            if (!activePrimaryTex && plaque.primaryTexLoaded()) {
              activePrimaryTex = plaque.primaryTexLoaded();
            }
            const secTex = plaque.getSecondaryTex();
            const wanted =
              showSecondaryRef.current && secTex ? secTex : activePrimaryTex;
            if (wanted && plaque.faceMat.map !== wanted) {
              plaque.faceMat.map = wanted;
              plaque.faceMat.needsUpdate = true;
            }
          }

          // Curved orbital arc placement
          const angle = offset * 0.56;
          const radius = 3.85;
          const x = Math.sin(angle) * radius;
          const z = (Math.cos(angle) - 1) * radius + (1 - Math.min(1, absOff)) * 0.95;
          const y =
            Math.sin(elapsed * 1.3 + i * 0.9) * (prefersReducedMotion ? 0 : 0.04) -
            Math.min(1, absOff) * 0.1;

          plaque.wrap.position.set(x, y, z);

          const scale = Math.max(0.52, 1 - absOff * 0.24) * compactScale;
          plaque.wrap.scale.setScalar(scale);

          const focusBoost = Math.max(0, 1 - absOff);
          const tiltY = -angle * 0.8 + p.x * 0.26 * focusBoost;
          const tiltX = p.y * 0.18 * focusBoost;
          plaque.wrap.rotation.set(tiltX, tiltY, 0);

          const visibilityOpacity = Math.max(0, 1 - Math.max(0, absOff - 1.35) * 0.85);
          plaque.wrap.visible = visibilityOpacity > 0.03;

          const dim = Math.max(0.28, 1 - absOff * 0.35) * visibilityOpacity;
          plaque.faceMat.opacity = dim;
          plaque.frameMat.opacity = dim;
          plaque.shadowMat.opacity = dim * 0.85;
          plaque.edgeMat.opacity = (0.3 + focusBoost * 0.65) * visibilityOpacity;
        });

        renderer.render(scene, camera);
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    renderNowRef.current = () => {
      if (prefersReducedMotion) {
        animate(performance.now());
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      renderNowRef.current = null;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      resizeObserver.disconnect();
      io.disconnect();
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
    };
  }, [items, webglOk]);

  if (!webglOk) {
    return (
      <div className="cert-stage-3d" onClick={onInspectActive}>
        <div className="cert-fallback-card">
          {fallbackUrl && (
            <img
              src={fallbackUrl}
              alt={items[activeIndex]?.title || 'Certificate'}
              className="cert-fallback-img"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="cert-stage-3d">
      <canvas ref={canvasRef} className="cert-stage-canvas" />
      <span className="cert-stage-hint">Hover Tilt • Klik Plakat untuk Inspect</span>
    </div>
  );
}
