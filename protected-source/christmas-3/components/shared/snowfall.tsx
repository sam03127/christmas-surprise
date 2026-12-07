import { useEffect, useRef } from 'react';
import styles from './snowfall.module.css';

/** Props for {@link Snowfall}. */
export interface SnowfallProps {
  /** Number of flakes on a 1280px-wide screen (scaled down on small screens). */
  count?: number;
  /** Speed multiplier. */
  speed?: number;
  /** RGB triplet such as `243,235,221`. */
  color?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
}

/**
 * Cinematic canvas snowfall. Renders a still frame when the user prefers reduced motion,
 * pauses when the tab is hidden and scales its density down on phones.
 * @param props - density, speed and colour
 * @returns a fixed, non-interactive canvas layer
 */
export function Snowfall({ count = 90, speed = 1, color = '243,235,221' }: SnowfallProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;

    const make = (initial: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -10,
        r: 0.6 + depth * 2.2,
        vy: (18 + depth * 42) * speed,
        drift: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.25 + depth * 0.65,
      };
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(count * Math.min(1, Math.max(0.45, width / 1280)));
      flakes = Array.from({ length: target }, () => make(true));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color},${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (time: number) => {
      const dt = Math.min((time - last) / 1000 || 0.016, 0.05);
      last = time;
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.phase += dt * 0.8;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y > height + 10 || f.x < -20 || f.x > width + 20) flakes[i] = make(false);
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduced) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    if (reduced) draw();
    else raf = requestAnimationFrame(tick);

    const observer = new ResizeObserver(() => {
      resize();
      if (reduced) draw();
    });
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [count, speed, color]);

  return <canvas ref={ref} className={styles.canvas} aria-hidden="true" />;
}
