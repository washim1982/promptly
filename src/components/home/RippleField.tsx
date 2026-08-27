import { useEffect, useRef } from 'react';

// "Ripple Field" background — drifting glowing particles connected like a
// constellation; clicking/tapping spawns an expanding shockwave ring that pushes
// nearby particles outward, after which they resume their normal drift.
// Vanilla Canvas 2D, no libraries. devicePixelRatio-aware (capped 2x), particle
// count scales with screen area, pauses when hidden, static under reduced motion.

// ---- Tweakable constants (match your brand palette here) ------------------
const BG = '#0a0e17'; // near-black navy backdrop
const PARTICLE_COLOR = 'rgba(180,210,255,0.8)'; // soft blue-white
const PARTICLE_RADIUS = 1.6;
const LINE_RGB = '120,170,255'; // connection line color -> rgba(LINE_RGB, alpha)
const LINE_MAX_ALPHA = 0.5;
const CONNECT_DIST = 110; // px: link particles closer than this
const DENSITY = 1 / 14000; // particles per px² (lighter on mobile)
const MAX_PARTICLES = 420;
const DRIFT = 0.25; // px/frame constant drift speed
// Shockwave pulse:
const PULSE_GROW = 4; // px/frame ring growth
const PULSE_MAX = 420; // px max radius (pulse ends here)
const PUSH_BAND = 40; // px: particles within this of the ring get pushed
const PUSH_STRENGTH = 5; // px max outward displacement
// Brand-purple alternative (swap the two lines above):
//   const PARTICLE_COLOR = 'rgba(150,140,235,0.85)';  // from #7F77DD
//   const LINE_RGB = '83,74,183';                      // from #534AB7

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}
interface Pulse {
  x: number;
  y: number;
  r: number;
  life: number;
}

export default function RippleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const context = cv.getContext('2d');
    if (!context) return;
    const canvas: HTMLCanvasElement = cv;
    const ctx: CanvasRenderingContext2D = context;

    let w = 0;
    let h = 0;
    let raf = 0;
    let particles: Particle[] = [];
    const pulses: Pulse[] = [];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function seed() {
      const count = Math.max(
        20,
        Math.min(MAX_PARTICLES, Math.round(w * h * DENSITY)),
      );
      particles = [];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(a) * DRIFT,
          vy: Math.sin(a) * DRIFT,
        });
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function spawn(clientX: number, clientY: number) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      pulses.push({ x, y, r: 0, life: 1 });
    }

    function step() {
      // Advance pulses.
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.r += PULSE_GROW;
        p.life = 1 - p.r / PULSE_MAX;
        if (p.life <= 0) pulses.splice(i, 1);
      }

      // Move particles + apply pulse pushes + wrap.
      for (const pt of particles) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        for (const pl of pulses) {
          const dx = pt.x - pl.x;
          const dy = pt.y - pl.y;
          const d = Math.hypot(dx, dy);
          if (d < 0.001) continue;
          const ringDist = Math.abs(d - pl.r);
          if (ringDist < PUSH_BAND) {
            const f = (1 - ringDist / PUSH_BAND) * pl.life * PUSH_STRENGTH;
            pt.x += (dx / d) * f;
            pt.y += (dy / d) * f;
          }
        }
        if (pt.x < 0) pt.x += w;
        else if (pt.x > w) pt.x -= w;
        if (pt.y < 0) pt.y += h;
        else if (pt.y > h) pt.y -= h;
      }
    }

    function draw() {
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);

      // Constellation lines.
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > CONNECT_DIST * CONNECT_DIST) continue;
          const alpha = (1 - Math.sqrt(d2) / CONNECT_DIST) * LINE_MAX_ALPHA;
          ctx.strokeStyle = `rgba(${LINE_RGB},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Particles.
      ctx.fillStyle = PARTICLE_COLOR;
      for (const pt of particles) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, PARTICLE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pulse rings.
      for (const pl of pulses) {
        ctx.strokeStyle = `rgba(200,220,255,${(pl.life * 0.4).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    function frame() {
      step();
      draw();
      raf = requestAnimationFrame(frame);
    }

    resize();
    if (reduce) draw(); // one static frame
    else raf = requestAnimationFrame(frame);

    const onResize = () => resize();
    const onClick = (e: MouseEvent) => spawn(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) spawn(t.clientX, t.clientY);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(frame);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('click', onClick);
      window.removeEventListener('touchstart', onTouch);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
