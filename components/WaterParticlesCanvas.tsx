"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  pulsePhase: number;
  color: string;
}

const MAX_PARTICLES = 10;

export default function WaterParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    let particles: Particle[] = [];
    const colors = [
      "rgba(34, 211, 238, ",
      "rgba(14, 165, 233, ",
      "rgba(255, 255, 255, ",
    ];

    const initParticles = () => {
      particles = [];
      const count = Math.min(Math.floor((width * height) / 80000), MAX_PARTICLES);

      for (let i = 0; i < count; i++) {
        const radius = Math.random() * 2 + 1;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius,
          vx: (Math.random() - 0.5) * 0.15,
          vy: -Math.random() * 0.25 - 0.08,
          alpha: Math.random() * 0.3 + 0.1,
          pulsePhase: Math.random() * Math.PI * 2,
          color: colors[i % colors.length],
        });
      }
    };

    initParticles();

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        if (!canvas) return;
        width = canvas.offsetWidth;
        height = canvas.offsetHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);
        initParticles();
      }, 200);
    };

    window.addEventListener("resize", handleResize, { passive: true });

    let time = 0;
    let lastFrameTime = 0;
    const targetFPS = 30; // Cap at 30fps for particles - they don't need 60fps
    const frameInterval = 1000 / targetFPS;

    const render = (timestamp: number) => {
      const elapsed = timestamp - lastFrameTime;
      
      if (elapsed >= frameInterval) {
        lastFrameTime = timestamp - (elapsed % frameInterval);
        time += 0.015;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.y < -5) {
            p.y = height + 5;
            p.x = Math.random() * width;
          }
          if (p.x < -5) p.x = width + 5;
          if (p.x > width + 5) p.x = -5;

          const dynamicAlpha = p.alpha * (0.85 + 0.15 * Math.sin(time + p.pulsePhase));

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `${p.color}${dynamicAlpha})`;
          ctx.fill();
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(rafRef.current);
      clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40 transform-gpu"
      style={{ willChange: "auto" }}
      aria-hidden="true"
    />
  );
}
