import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './ProjectDevice3D.css';

function checkWebGLSupport() {
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

/**
 * Interactive 3D hardware showcase (Laptop or Smartphone) projecting
 * the real project screenshot onto the 3D screen inside ProjectsScene.
 */
export default function ProjectDevice3D({
  image,
  variant = 'laptop',
  accentColor = '#151515',
  title = 'Project Preview',
}) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ targetX: 0, targetY: 0, x: 0, y: 0, hovered: false });
  const [webglSupported] = useState(checkWebGLSupport);

  useEffect(() => {
    if (!webglSupported) return undefined;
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

    const width = Math.max(240, canvas.clientWidth || 380);
    const height = Math.max(180, canvas.clientHeight || 235);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.35, variant === 'laptop' ? 4.4 : 4.1);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 1.45);
    const key = new THREE.DirectionalLight(0xfffdf8, 1.4);
    key.position.set(3, 5, 4);
    const fill = new THREE.DirectionalLight(accentColor, 0.75);
    fill.position.set(-4, -2, 2);
    scene.add(ambient, key, fill);

    const deviceGroup = new THREE.Group();
    scene.add(deviceGroup);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    const bodyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1c1c1a,
        roughness: 0.36,
        metalness: 0.35,
      }),
    );
    const deckMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2d2d2a,
        roughness: 0.55,
        metalness: 0.2,
      }),
    );
    const edgeMat = track(
      new THREE.LineBasicMaterial({
        color: 0x151515,
        transparent: true,
        opacity: 0.55,
      }),
    );

    const loader = new THREE.TextureLoader();
    const screenTex = image ? loader.load(encodeURI(image)) : null;
    if (screenTex) {
      screenTex.colorSpace = THREE.SRGBColorSpace;
      track(screenTex);
    }

    const screenMat = track(
      new THREE.MeshBasicMaterial({
        map: screenTex || null,
        color: screenTex ? 0xffffff : 0xf4f3ef,
      }),
    );

    if (variant === 'laptop') {
      // Laptop Base
      const baseGeo = track(new THREE.BoxGeometry(2.35, 0.08, 1.55));
      const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
      baseMesh.position.set(0, -0.58, 0.32);
      const baseWire = new THREE.LineSegments(
        track(new THREE.EdgesGeometry(baseGeo)),
        edgeMat,
      );
      baseWire.position.copy(baseMesh.position);

      // Keyboard deck inset
      const keysGeo = track(new THREE.BoxGeometry(1.9, 0.02, 0.85));
      const keysMesh = new THREE.Mesh(keysGeo, deckMat);
      keysMesh.position.set(0, -0.535, 0.16);

      // Lid / Display assembly hinged at back
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, -0.54, -0.44);
      lidPivot.rotation.x = -0.24;

      const lidGeo = track(new THREE.BoxGeometry(2.35, 1.48, 0.06));
      const lidMesh = new THREE.Mesh(lidGeo, bodyMat);
      lidMesh.position.set(0, 0.74, 0);
      const lidWire = new THREE.LineSegments(
        track(new THREE.EdgesGeometry(lidGeo)),
        edgeMat,
      );
      lidWire.position.copy(lidMesh.position);

      const screenGeo = track(new THREE.PlaneGeometry(2.16, 1.32));
      const screenMesh = new THREE.Mesh(screenGeo, screenMat);
      screenMesh.position.set(0, 0.74, 0.032);

      lidPivot.add(lidMesh, lidWire, screenMesh);
      deviceGroup.add(baseMesh, baseWire, keysMesh, lidPivot);
      deviceGroup.position.y = -0.08;
    } else {
      // Sleek Smartphone / Mobile Showcase + Back Card Accent
      const phoneGeo = track(new THREE.BoxGeometry(1.18, 2.22, 0.11));
      const phoneMesh = new THREE.Mesh(phoneGeo, bodyMat);
      const phoneWire = new THREE.LineSegments(
        track(new THREE.EdgesGeometry(phoneGeo)),
        edgeMat,
      );

      const screenGeo = track(new THREE.PlaneGeometry(1.06, 2.04));
      const screenMesh = new THREE.Mesh(screenGeo, screenMat);
      screenMesh.position.z = 0.057;

      const islandGeo = track(new THREE.BoxGeometry(0.28, 0.055, 0.01));
      const islandMesh = new THREE.Mesh(islandGeo, bodyMat);
      islandMesh.position.set(0, 0.92, 0.06);

      // Floating accent UI frame behind phone for motion-graphics depth
      const backingGeo = track(new THREE.BoxGeometry(1.52, 1.85, 0.02));
      const backingWire = new THREE.LineSegments(
        track(new THREE.EdgesGeometry(backingGeo)),
        edgeMat,
      );
      backingWire.position.set(0.26, -0.08, -0.24);

      deviceGroup.add(phoneMesh, phoneWire, screenMesh, islandMesh, backingWire);
    }

    const handleResize = () => {
      if (!canvas) return;
      const w = Math.max(200, canvas.clientWidth);
      const h = Math.max(160, canvas.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);

    let rafId = 0;
    let time = 0;
    let lastStamp = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastStamp) * 0.001, 0.05);
      lastStamp = now;
      if (!prefersReducedMotion) {
        time += dt;
      }

      const p = pointerRef.current;
      p.x += (p.targetX - p.x) * 0.1;
      p.y += (p.targetY - p.y) * 0.1;

      const idleRotY = prefersReducedMotion ? -0.22 : Math.sin(time * 0.85) * 0.28;
      const idleRotX = prefersReducedMotion ? 0.08 : Math.cos(time * 0.65) * 0.06;

      const targetRotY = p.hovered ? p.x * 0.55 : idleRotY;
      const targetRotX = p.hovered ? p.y * 0.3 : idleRotX;

      deviceGroup.rotation.y += (targetRotY - deviceGroup.rotation.y) * 0.1;
      deviceGroup.rotation.x += (targetRotX - deviceGroup.rotation.x) * 0.1;
      deviceGroup.position.y =
        (variant === 'laptop' ? -0.08 : 0) +
        (prefersReducedMotion ? 0 : Math.sin(time * 1.4) * 0.04);

      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      renderer.dispose();
    };
  }, [image, variant, accentColor, webglSupported]);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    pointerRef.current.targetX = nx;
    pointerRef.current.targetY = ny;
    pointerRef.current.hovered = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetX = 0;
    pointerRef.current.targetY = 0;
    pointerRef.current.hovered = false;
  };

  if (!webglSupported && image) {
    return (
      <img
        className="mockup-project-image"
        src={image}
        alt={`Preview ${title}`}
      />
    );
  }

  return (
    <div
      className="device-3d-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={`Interactive 3D preview of ${title}`}
    >
      <canvas ref={canvasRef} className="device-3d-canvas" />
      <span className="device-3d-hint">3D Inspect</span>
    </div>
  );
}
