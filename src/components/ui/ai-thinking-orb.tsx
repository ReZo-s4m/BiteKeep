"use client";

import React, { useEffect, useRef, useState } from "react";

const LABELS = ["Thinking", "Searching", "Analyzing", "Composing"];

/**
 * Compact Dotted Thinking Orb + Cycling Status Label
 * Adapted from ai-thiking-orb-and-input.tsx for inline chat loading states.
 */
export function AiThinkingOrb({ label }: { label?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [labelIndex, setLabelIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setLabelIndex((prev) => (prev + 1) % LABELS.length);
    }, 1150);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 44;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rings = 8;
    const dots: Array<{ x: number; y: number; z: number; seed: number }> = [];
    for (let k = 0; k < rings; k++) {
      const y = 1 - ((k + 0.5) / rings) * 2;
      const r = Math.sqrt(1 - y * y);
      const m = Math.max(4, Math.round(14 * r));
      for (let j = 0; j < m; j++) {
        const a = (j / m) * Math.PI * 2 + k * 0.35;
        dots.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r, seed: (k + j) * 0.7 });
      }
    }

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt * 1.4;

      ctx.clearRect(0, 0, size, size);
      const cyw = Math.cos(t);
      const syw = Math.sin(t);
      const c0 = size / 2;
      const R = 15;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const x1 = d.x * cyw + d.z * syw;
        const z1 = -d.x * syw + d.z * cyw;
        const f = 2.6 / (2.6 - z1);
        const depth = (z1 + 1) / 2;
        const pulse = 0.5 + 0.5 * Math.sin(t * 3 + d.seed);
        const alpha = 0.25 + 0.65 * depth * pulse;
        const radius = 0.9 + 0.9 * depth;
        const px = c0 + x1 * R * f;
        const py = c0 - d.y * R * f;

        ctx.fillStyle = `rgba(228, 29, 45, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/95 border border-[#E5E0D8] px-3.5 py-2 shadow-xs">
      <canvas ref={canvasRef} className="w-9 h-9 shrink-0" aria-hidden="true" />
      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B1B1B]">
        <span>{label || LABELS[labelIndex]}</span>
        <span className="inline-flex gap-0.5">
          <span className="w-1 h-1 rounded-full bg-[#E41D2D] animate-bounce [animation-delay:0ms]" />
          <span className="w-1 h-1 rounded-full bg-[#E41D2D] animate-bounce [animation-delay:150ms]" />
          <span className="w-1 h-1 rounded-full bg-[#E41D2D] animate-bounce [animation-delay:300ms]" />
        </span>
      </div>
    </div>
  );
}
