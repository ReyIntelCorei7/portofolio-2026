import { useEffect, useRef } from 'react';

/**
 * Ambient canvas rendering drifting sakura petals and delicate sumi-e ink motes
 * that react subtly to pointer breeze and scroll velocity.
 */
export default function SakuraCanvas({ scrollStateRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: width * 0.5, vx: 0 };
    const onPointerMove = (e) => {
      const dx = e.clientX - pointer.x;
      pointer.vx = Math.max(-2.2, Math.min(2.2, dx * 0.035));
      pointer.x = e.clientX;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize);

    const PETAL_COUNT = width < 768 ? 12 : 20;
    const createPetal = (randomY = false) => ({
      x: Math.random() * (width + 180) - 90,
      y: randomY ? Math.random() * height : -20 - Math.random() * 120,
      size: 5.5 + Math.random() * 6.5,
      vx: -0.4 - Math.random() * 0.55,
      vy: 0.45 + Math.random() * 0.72,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.024,
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: 0.015 + Math.random() * 0.016,
      flipPhase: Math.random() * Math.PI * 2,
      flipSpeed: 0.02 + Math.random() * 0.022,
      opacity: 0.36 + Math.random() * 0.36,
      tone: Math.random() > 0.35 ? 'blush' : 'pale',
    });

    const petals = Array.from({ length: PETAL_COUNT }, () => createPetal(true));

    let rafId = 0;
    const drawPetal = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      const scaleY = 0.44 + 0.56 * Math.abs(Math.cos(p.flipPhase));
      ctx.scale(1, scaleY);

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.bezierCurveTo(s * 0.72, -s * 0.65, s * 0.82, s * 0.35, 0, s * 0.85);
      ctx.bezierCurveTo(-s * 0.82, s * 0.35, -s * 0.72, -s * 0.65, 0, -s * 0.85);

      ctx.fillStyle =
        p.tone === 'blush'
          ? `rgba(233, 166, 181, ${p.opacity})`
          : `rgba(250, 228, 234, ${p.opacity})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(195, 115, 134, ${p.opacity * 0.32})`;
      ctx.lineWidth = 0.55;
      ctx.stroke();
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      const scrollVelocity = scrollStateRef?.current?.velocity || 0;
      const velBoost = Math.max(-3, Math.min(3, scrollVelocity * 0.035));
      pointer.vx *= 0.94;

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        p.swayPhase += p.swayFreq;
        p.flipPhase += p.flipSpeed;
        p.rot += p.vRot;

        const breeze = Math.sin(p.swayPhase) * 0.42 + pointer.vx * 0.32;
        p.x += p.vx + breeze;
        p.y += p.vy + Math.abs(velBoost) * 0.38;

        if (p.y > height + 24 || p.x < -50) {
          Object.assign(p, createPetal(false));
          p.x = width * 0.12 + Math.random() * width;
        }
        drawPetal(p);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
    };
  }, [scrollStateRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    />
  );
}
