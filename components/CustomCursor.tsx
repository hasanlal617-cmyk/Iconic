"use client";

import { useEffect, useState, useRef, useCallback } from "react";

export default function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const outerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  // Use a simple CSS transform approach instead of framer-motion springs
  // This is much more performant as it doesn't cause React re-renders
  const posRef = useRef({ x: -100, y: -100 });
  const targetRef = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number>(0);

  const lerp = useCallback((start: number, end: number, factor: number) => {
    return start + (end - start) * factor;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setMounted(true);

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisible) setIsVisible(true);
      targetRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const interactive = target.closest("button, a, input, select, textarea, [role='button'], [data-interactive]");
      setIsHovered(!!interactive);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    // Use a single RAF loop with CSS transforms (no React state updates)
    const animate = () => {
      const speed = 0.12;
      posRef.current.x = lerp(posRef.current.x, targetRef.current.x, speed);
      posRef.current.y = lerp(posRef.current.y, targetRef.current.y, speed);

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) translate(-50%, -50%)`;
      }

      // Dot follows faster
      if (dotRef.current) {
        const dotX = lerp(posRef.current.x, targetRef.current.x, 0.6);
        const dotY = lerp(posRef.current.y, targetRef.current.y, 0.6);
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [isVisible, lerp]);

  if (!mounted || !isVisible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Outer ambient glow halo */}
      <div
        ref={outerRef}
        className="absolute rounded-full border border-cyan-400/40 bg-cyan-400/10 transition-[width,height] duration-200 ease-out"
        style={{
          width: isHovered ? 64 : 36,
          height: isHovered ? 64 : 36,
          boxShadow: isHovered
            ? "0 0 25px rgba(34, 211, 238, 0.5), inset 0 0 15px rgba(34, 211, 238, 0.2)"
            : "0 0 12px rgba(34, 211, 238, 0.25)",
          willChange: "transform",
        }}
      />

      {/* Center pinpoint droplet */}
      <div
        ref={dotRef}
        className="absolute rounded-full bg-gradient-to-tr from-white to-cyan-200 shadow-[0_0_8px_#22d3ee] transition-[width,height] duration-200"
        style={{
          width: isHovered ? 4 : 8,
          height: isHovered ? 4 : 8,
          willChange: "transform",
        }}
      />
    </div>
  );
}
