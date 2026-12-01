import { useEffect, useRef } from 'react';
import './ForegroundDepth.css';

const MOTE_COUNT = 16;

function createMotes() {
  const motes = [];
  for (let i = 0; i < MOTE_COUNT; i++) {
    // Bias motes slightly toward perimeter/edges so center reading remains effortless
    const side = i % 2 === 0 ? 0.04 + ((i * 7) % 19) * 0.01 : 0.77 + ((i * 11) % 19) * 0.01;
    motes.push({
      nx: side,
      ny: ((i * 0.173) % 1),
      size: 2.2 + (i % 3) * 1.1,
      speed: 0.4 + (i % 4) * 0.18,
      kind: i % 3 === 0 ? 'cross' : 'dot',
      alpha: 0.16 + (i % 3) * 0.07,
      phase: i * 1.1,
    });
  }
  return motes;
}

/**
 * Lightweight 2D foreground depth plane (z-index: 2) rendering subtle
 * scroll-parallax micro-crosshairs and motes in front of scene cards.
 */
export default function ForegroundDepth({ scrollStateRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const motes = createMotes();
    const pointer = { tx: 0, ty: 0, x: 0, y: 0 };

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();

    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 28;
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 28;
    };

    window.addEventListener('resize', updateSize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let isVisible = !document.hidden;
    let time = 0;
    let last = performance.now();

    const render = (now) => {
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;
      time += dt;

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      const scrollY = scrollStateRef?.current?.scroll ?? window.scrollY;

      motes.forEach((m) => {
        const parallaxY = ((m.ny * h - scrollY * 0.18 * m.speed) % h + h) % h;
        const x = m.nx * w + pointer.x * m.speed + Math.sin(time * 0.9 + m.phase) * 6;
        const y = parallaxY + pointer.y * m.speed;

        ctx.strokeStyle = `rgba(21, 21, 21, ${m.alpha})`;
        ctx.fillStyle = `rgba(21, 21, 21, ${m.alpha})`;
        ctx.lineWidth = 1.1;

        if (m.kind === 'cross') {
          const r = m.size + 1.5;
          ctx.beginPath();
          ctx.moveTo(x - r, y);
          ctx.lineTo(x + r, y);
          ctx.moveTo(x, y - r);
          ctx.lineTo(x, y + r);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, m.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      if (isVisible) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        last = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(rafId);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [scrollStateRef]);

  return <canvas ref={canvasRef} className="foreground-depth-canvas" aria-hidden="true" />;
}
