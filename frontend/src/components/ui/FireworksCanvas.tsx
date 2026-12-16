import { useEffect, useRef } from "react";

interface FireworksCanvasProps {
  active?: boolean;
  intensity?: "normal" | "high";
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
}

const COLORS = [
  "#ff7a29", // arancione primary
  "#f9c835", // oro stelle
  "#26b59f", // verde acqua secondary
  "#f05d67", // corallo
  "#38bdf8", // azzurro cielo
  "#ffffff", // bianco scintilla
];

export default function FireworksCanvas({
  active = true,
  intensity = "normal",
  className = "",
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let width = 0;
    let height = 0;
    let animationId = 0;
    const particles: Particle[] = [];

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst(cx: number, cy: number) {
      const count = intensity === "high" ? 38 : 24;
      const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * (intensity === "high" ? 4.2 : 3.2);
        const color =
          Math.random() < 0.65
            ? baseColor
            : COLORS[Math.floor(Math.random() * COLORS.length)];

        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.014,
          size: 2.2 + Math.random() * 2.6,
          color,
        });
      }
    }

    function spawnRandomBurst() {
      if (width === 0 || height === 0) return;
      const x = width * (0.15 + Math.random() * 0.7);
      const y = height * (0.1 + Math.random() * 0.36);
      spawnBurst(x, y);
    }

    function tick() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 + 0.055; // gravità morbida
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationId = window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);

    // Raffica iniziale appena si apre la schermata
    spawnBurst(width * 0.28, height * 0.22);
    const t1 = window.setTimeout(
      () => spawnBurst(width * 0.72, height * 0.18),
      260
    );
    const t2 = window.setTimeout(() => {
      if (intensity === "high") spawnBurst(width * 0.5, height * 0.14);
    }, 550);

    // Fuochi continui morbidi in sottofondo
    const intervalMs = intensity === "high" ? 950 : 1450;
    const intervalId = window.setInterval(spawnRandomBurst, intervalMs);

    animationId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(intervalId);
      window.cancelAnimationFrame(animationId);
    };
  }, [active, intensity]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}