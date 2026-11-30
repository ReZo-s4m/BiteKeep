"use client";

import React, { useEffect, useRef, useState } from "react";

interface TaglineRevealProps {
  lines: string[];
  className?: string;
}

/**
 * B11 Tagline Reveal Section:
 * Words begin at 28% opacity and illuminate individually in reading order
 * as they cross the viewport trigger line, using the base curve
 * cubic-bezier(0.22, 1, 0.36, 1).
 */
export function TaglineReveal({ lines, className = "" }: TaglineRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const wordsByLine = lines.map((line) => line.split(" "));
  const totalWords = wordsByLine.reduce((acc, w) => acc + w.length, 0);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (mq?.matches) {
      setReducedMotion(true);
      setRevealedCount(totalWords);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    let timers: number[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            for (let i = 1; i <= totalWords; i++) {
              const id = window.setTimeout(() => {
                setRevealedCount((prev) => Math.max(prev, i));
              }, i * 55);
              timers.push(id);
            }
            observer.disconnect();
          }
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [totalWords]);

  let globalIndex = 0;

  return (
    <div
      ref={containerRef}
      className={`max-w-[680px] mx-auto text-center space-y-2 ${className}`}
    >
      {wordsByLine.map((words, lineIdx) => (
        <p
          key={lineIdx}
          className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#1B1B1B] text-balance leading-snug"
        >
          {words.map((word, wIdx) => {
            const idx = globalIndex++;
            const isLit = reducedMotion || idx < revealedCount;
            return (
              <span
                key={`${lineIdx}-${wIdx}`}
                style={{
                  opacity: isLit ? 1 : 0.28,
                  transition: reducedMotion
                    ? "none"
                    : "opacity 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className="inline-block mr-[0.28em]"
              >
                {word}
              </span>
            );
          })}
        </p>
      ))}
    </div>
  );
}
