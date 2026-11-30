"use client";

import React, { useEffect, useRef, useState } from "react";

// ─── Exact Gelato Lab assets & colours from the specification ────────────────
const BOWL_URLS = [
  // 1: BERRY / ROSE
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062631_ec34a231-9141-457a-afd9-637effe7ec03.png&w=1400&q=90",
  // 2: PISTACHIO / CREAM
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062744_ac87ceec-2040-4078-80fd-6b6bf016f675.png&w=1400&q=90",
  // 3: MANGO / PASSION
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062753_b99d867d-9f15-4cde-a4b0-08e68fe96931.png&w=1400&q=90",
  // 4: DARK CHOC / HAZELNUT
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062803_7758f16c-7b82-4eb3-9c3e-aca45f2feda3.png&w=1400&q=90",
  // 5: BLUEBERRY / LAVENDER
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_062812_b00d1221-9fcc-425e-9c6e-a51ed94ea059.png&w=1400&q=90",
];

const RING_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261123_061250_28696685-24a2-408e-8365-47c9b892d5cc.png&w=1024&q=90";

const FLAVOURS = [
  { name: "BERRY / ROSE", bg: "#9C8FD0", ink: "#34284A", badge: "ZERO WASTE ARTISAN" },
  { name: "PISTACHIO / CREAM", bg: "#E8A0B4", ink: "#4A1F33", badge: "FRESHEST PICKS" },
  { name: "MANGO / PASSION", bg: "#F5D4BA", ink: "#5A3216", badge: "EAT NOW PRIORITY" },
  { name: "DARK CHOC / HAZELNUT", bg: "#C49A9A", ink: "#3B2222", badge: "EXPIRY RADAR" },
  { name: "BLUEBERRY / LAVENDER", bg: "#EBD98A", ink: "#2D2F63", badge: "USE FIRST SMART" },
];

// Fallback high-res imagery if higgs.ai has any CORS/network block
const FALLBACK_BOWL_URLS = [
  "https://images.unsplash.com/photo-1546094096-0df4bcaad337?w=1000&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1000&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1553279768-865429fa0078?w=1000&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=1000&q=90&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=1000&q=90&auto=format&fit=crop",
];

// ─── Exact cubic bezier solver (Figma smart animate ease-in-and-out) ───────────
function makeCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  return function ease(t: number): number {
    let u = t;
    for (let i = 0; i < 8; i++) {
      const xu =
        3 * (1 - u) * (1 - u) * u * x1 +
        3 * (1 - u) * u * u * x2 +
        u * u * u -
        t;
      const dxu =
        3 * (1 - u) * (1 - u) * x1 +
        6 * (1 - u) * u * (x2 - x1) +
        3 * u * u * (1 - x2);
      u -= xu / (dxu || 1e-6);
    }
    return (
      3 * (1 - u) * (1 - u) * u * y1 +
      3 * (1 - u) * u * u * y2 +
      u * u * u
    );
  };
}

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}
function lerpRgb(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number },
  t: number
) {
  return `rgb(${Math.round(a.r + (b.r - a.r) * t)},${Math.round(
    a.g + (b.g - a.g) * t
  )},${Math.round(a.b + (b.b - a.b) * t)})`;
}

// Exact timeline from Gelato Lab reference: Hold 1400ms, then turn 500ms (1.9s per step)
const HOLD = 1400;
const TURN = 500;
const EASE = makeCubicBezier(0.42, 0, 0.58, 1);
const N = FLAVOURS.length;
const STEP = (2 * Math.PI) / N; // 72 degrees

interface FreshTrackHeroProps {
  children?: React.ReactNode;
}

export default function FreshTrackHero({ children }: FreshTrackHeroProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const [activeFlavourIndex, setActiveFlavourIndex] = useState(0);
  const [activeFlavourName, setActiveFlavourName] = useState(FLAVOURS[0].name);
  const [activeBadge, setActiveBadge] = useState(FLAVOURS[0].badge);
  const [inkColor, setInkColor] = useState(FLAVOURS[0].ink);

  const stateRef = useRef({
    step: 0,
    phaseStart: 0,
    prevNow: 0,
    started: false,
  });

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    const ctx = canvas.getContext("2d")!;

    // Load marble ring
    const ringImg = new Image();
    ringImg.crossOrigin = "anonymous";
    ringImg.src = RING_URL;

    // Load bowl images with fallback
    const bowlImgs = BOWL_URLS.map((url, i) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = url;
      img.onerror = () => {
        // Fallback to beautiful photographic bowl if higgs endpoint is unavailable
        img.src = FALLBACK_BOWL_URLS[i];
      };
      return img;
    });

    function resize() {
      if (!hero || !canvas) return;
      const W = hero.clientWidth;
      const H = hero.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    resize();
    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(hero);

    function render(now: number) {
      const st = stateRef.current;
      if (!st.started) {
        st.phaseStart = now;
        st.prevNow = now;
        st.started = true;
      }

      // Background tab gap protection
      const delta = now - st.prevNow;
      st.prevNow = now;
      if (delta > 250) st.phaseStart += delta;

      const W = hero!.clientWidth;
      const H = hero!.clientHeight;

      if (!W || !H || W <= 20 || H <= 20) {
        rafRef.current = requestAnimationFrame(render);
        return;
      }

      const e = now - st.phaseStart;
      let p: number;
      if (e < HOLD) {
        p = st.step;
      } else if (e < HOLD + TURN) {
        p = st.step + EASE((e - HOLD) / TURN);
      } else {
        st.step = (st.step + 1) % N;
        st.phaseStart = now;
        p = st.step;
      }

      const t = p - Math.floor(p);
      const cur = Math.floor(p) % N;
      const nxt = (cur + 1) % N;

      // Update React state for flavour badges
      if (cur !== activeFlavourIndex) {
        setActiveFlavourIndex(cur);
        setActiveFlavourName(t < 0.5 ? FLAVOURS[cur].name : FLAVOURS[nxt].name);
        setActiveBadge(t < 0.5 ? FLAVOURS[cur].badge : FLAVOURS[nxt].badge);
        setInkColor(t < 0.5 ? FLAVOURS[cur].ink : FLAVOURS[nxt].ink);
      }

      // Background colour crossfade
      const bgA = hexToRgb(FLAVOURS[cur].bg);
      const bgB = hexToRgb(FLAVOURS[nxt].bg);
      const bgColor = lerpRgb(bgA, bgB, t);

      // Ink colour interpolation
      const inkA = hexToRgb(FLAVOURS[cur].ink);
      const inkB = hexToRgb(FLAVOURS[nxt].ink);
      const curInk = lerpRgb(inkA, inkB, t);

      ctx.clearRect(0, 0, W, H);

      // ── 1. Page Background ──────────────────────────────────────────────────
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // ── 2. Wavy Lines Pattern (from Gelato Lab spec) ────────────────────────
      ctx.strokeStyle = "rgba(30, 20, 50, 0.08)";
      ctx.lineWidth = 1.2;
      const ww = 120;
      const wh = 28;
      for (let wy = -wh; wy < H + wh; wy += wh) {
        for (let wx = -ww; wx < W + ww; wx += ww) {
          ctx.beginPath();
          ctx.moveTo(wx, wy + wh / 2);
          ctx.bezierCurveTo(
            wx + 15,
            wy + 4,
            wx + 30,
            wy + 4,
            wx + 45,
            wy + 14
          );
          ctx.bezierCurveTo(
            wx + 75,
            wy + 24,
            wx + 90,
            wy + 14,
            wx + 120,
            wy + 14
          );
          ctx.stroke();
        }
      }

      // ── 3. Lazy-Susan Ring Geometry ─────────────────────────────────────────
      // Desktop / Tablet layout: carousel positioned grandly at the right/center
      const isMobile = W < 768;
      const isShort = H < 560;

      // In enlarged mode, lazy-susan ring radius:
      const R = isMobile
        ? Math.min(W * 0.36, 170)
        : Math.min(W * 0.28, Math.min(H * 0.44, 270));
      const bigD = isMobile ? R * 1.15 : R * 1.12; // front bowl diameter
      const smallD = bigD * 0.62;                  // side bowl diameter

      // Ring center: on desktop positioned on the right half, or centered
      const cx = isMobile ? W * 0.5 : W * 0.68;
      const cy = isMobile ? H * 0.36 : H * 0.50;

      const ringD = (2 * R) / 0.8827;
      const outerR = ringD / 2;
      const innerR = outerR * (354 / 462.5);
      const ringAngle = p * STEP;

      // ── 4. Ring Drop Shadow ─────────────────────────────────────────────────
      const shadowY = cy + 16;
      const gradR0 = Math.max(0.1, innerR - 10);
      const gradR1 = Math.max(gradR0 + 1, outerR + 22);
      const ringShadowGrad = ctx.createRadialGradient(
        cx,
        shadowY,
        gradR0,
        cx,
        shadowY,
        gradR1
      );
      ringShadowGrad.addColorStop(0, "rgba(25, 12, 45, 0)");
      ringShadowGrad.addColorStop(0.5, "rgba(25, 12, 45, 0.18)");
      ringShadowGrad.addColorStop(1, "rgba(25, 12, 45, 0)");
      ctx.fillStyle = ringShadowGrad;
      ctx.beginPath();
      ctx.arc(cx, shadowY, outerR + 24, 0, Math.PI * 2);
      ctx.fill();

      // ── 5. Marble Ring ──────────────────────────────────────────────────────
      ctx.save();
      ctx.translate(cx, cy);

      if (ringImg.complete && ringImg.naturalWidth > 0) {
        // Draw real pale marble ring masked between innerR and outerR
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        ctx.rotate(ringAngle);
        const k = ringD / (2 * 462.5);
        const imgW = 1024 * k;
        const imgH = 1024 * k;
        ctx.drawImage(
          ringImg,
          -imgW / 2,
          -imgH / 2,
          imgW,
          imgH
        );
        ctx.restore();
      } else {
        // High fidelity procedural cream marble annulus
        const segs = 72;
        for (let seg = 0; seg < segs; seg++) {
          const a0 = (seg / segs) * Math.PI * 2 + ringAngle;
          const a1 = ((seg + 1) / segs) * Math.PI * 2 + ringAngle;
          const lightness = 0.92 + 0.06 * Math.cos(a0 * 3 + 0.8);
          const vein = 0.025 * Math.sin(a0 * 9);
          const cr = Math.round(255 * (lightness + vein));
          const cg = Math.round(250 * (lightness + vein * 0.6));
          const cb = Math.round(242 * lightness);
          ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
          ctx.beginPath();
          ctx.moveTo(innerR * Math.cos(a0), innerR * Math.sin(a0));
          ctx.arc(0, 0, outerR, a0, a1);
          ctx.arc(0, 0, innerR, a1, a0, true);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Elegant gold rim on inner & outer ring edges
      ctx.strokeStyle = "rgba(212, 175, 55, 0.75)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, innerR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // ── 6. Five Bowls with Exact Lazy-Susan Geometry (§6.2) ──────────────────
      type Bowl = {
        idx: number;
        x: number;
        y: number;
        scale: number;
        ad: number;
        rotation: number;
        zIndex: number;
      };
      const bowls: Bowl[] = [];

      for (let i = 0; i < N; i++) {
        let diff = ((i - p) % N + N) % N;
        if (diff >= N / 2) diff -= N; // -2.5 ... 2.5
        // Screen angle, 90 deg = straight below the ring centre
        const angle = Math.PI / 2 - diff * STEP;
        const bx = cx + R * Math.cos(angle);
        const by = cy + R * Math.sin(angle);
        const ad = Math.abs(diff);

        // Scale curve from specification:
        let scale =
          ad <= 1
            ? 1 + (smallD / bigD - 1) * ad
            : smallD / bigD - (ad - 1) * 0.08;
        scale = Math.max(0.25, scale);

        const rotation = (p - i) * STEP;
        const zIndex = 4 + Math.round(100 - ad * 20);
        bowls.push({ idx: i, x: bx, y: by, scale, ad, rotation, zIndex });
      }

      // Draw furthest bowls first so front bowl draws on top
      bowls.sort((a, b) => b.ad - a.ad);

      for (const bowl of bowls) {
        const { idx, x, y, scale, ad, rotation } = bowl;
        const d = (bigD / 0.985) * scale;
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(d) || d <= 0) continue;
        const img = bowlImgs[idx];

        // Bowl Drop Shadow
        ctx.save();
        const bShadow = ctx.createRadialGradient(
          x,
          y + d * 0.06,
          0,
          x,
          y + d * 0.06,
          d * 0.56
        );
        bShadow.addColorStop(0, `rgba(25, 12, 45, ${0.35 * scale})`);
        bShadow.addColorStop(0.48, `rgba(25, 12, 45, ${0.16 * scale})`);
        bShadow.addColorStop(0.7, "rgba(25, 12, 45, 0)");
        ctx.fillStyle = bShadow;
        ctx.beginPath();
        ctx.arc(x, y + d * 0.06, d * 0.56, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw Ceramic Gelato Bowl
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, -d / 2, -d / 2, d, d);
        } else {
          // Photorealistic ceramic bowl fallback
          ctx.beginPath();
          ctx.arc(0, 0, d * 0.48, 0, Math.PI * 2);
          ctx.clip();

          // Ceramic bowl body
          const ceramic = ctx.createRadialGradient(
            -d * 0.15,
            -d * 0.15,
            0,
            0,
            0,
            d * 0.48
          );
          ceramic.addColorStop(0, "#ffffff");
          ceramic.addColorStop(0.65, "#f3ede6");
          ceramic.addColorStop(1, "#cfc6b8");
          ctx.fillStyle = ceramic;
          ctx.fillRect(-d / 2, -d / 2, d, d);

          // Food scoops
          const scoopGrad = ctx.createRadialGradient(
            0,
            0,
            0,
            0,
            0,
            d * 0.42
          );
          const c = hexToRgb(FLAVOURS[idx].bg);
          scoopGrad.addColorStop(
            0,
            `rgb(${Math.min(255, c.r + 40)},${Math.min(255, c.g + 40)},${Math.min(255, c.b + 40)})`
          );
          scoopGrad.addColorStop(1, `rgb(${c.r},${c.g},${c.b})`);
          ctx.fillStyle = scoopGrad;
          ctx.beginPath();
          ctx.arc(0, 0, d * 0.4, 0, Math.PI * 2);
          ctx.fill();

          // Gold rim
          ctx.strokeStyle = "rgba(212, 175, 55, 0.9)";
          ctx.lineWidth = Math.max(2, d * 0.025);
          ctx.beginPath();
          ctx.arc(0, 0, d * 0.47, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        // Flavour Pill on Front Bowl
        if (ad < 0.2) {
          const rawOp = t < 0.5 ? 1 - t * 2 : (t - 0.5) * 2;
          const badgeOp = Math.min(1, Math.max(0, rawOp));
          ctx.save();
          ctx.globalAlpha = badgeOp;

          const lx = x;
          const ly = y + d * 0.5 + 16;
          const fontSize = Math.max(9, Math.min(13, d * 0.065));
          ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          const badgeText = FLAVOURS[idx].badge;
          const tw = ctx.measureText(badgeText).width;
          const pw = tw + fontSize * 1.8;
          const ph = fontSize * 2;

          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 3;
          ctx.beginPath();
          ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, ph / 2);
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.fillStyle = curInk;
          ctx.letterSpacing = "0.14em";
          ctx.fillText(badgeText, lx, ly);
          ctx.restore();
        }
      }

      // ── 7. Vignette Layer ───────────────────────────────────────────────────
      const vign = ctx.createRadialGradient(
        W * 0.5,
        H * 0.48,
        Math.min(W, H) * 0.15,
        W * 0.5,
        H * 0.48,
        Math.max(W, H) * 0.75
      );
      vign.addColorStop(0, "rgba(20, 10, 40, 0)");
      vign.addColorStop(0.55, "rgba(20, 10, 40, 0.04)");
      vign.addColorStop(1, "rgba(20, 10, 40, 0.24)");
      ctx.fillStyle = vign;
      ctx.fillRect(0, 0, W, H);

      rafRef.current = requestAnimationFrame(render);
    }

    rafRef.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [activeFlavourIndex]);

  return (
    <div
      ref={heroRef}
      className="relative w-full rounded-3xl overflow-hidden shadow-2xl transition-all"
      style={{
        minHeight: "560px",
        height: "clamp(560px, 72vh, 680px)",
      }}
    >
      {/* ── Background Canvas ─────────────────────────────────────────────── */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
        aria-hidden="true"
      />

      {/* ── Active Flavour Ticker Badge (Top Right) ────────────────────────── */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-2">
        <div
          className="px-4 py-1.5 rounded-full backdrop-blur-md border text-xs font-bold tracking-widest uppercase transition-all shadow-md"
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.85)",
            borderColor: "rgba(255, 255, 255, 0.9)",
            color: inkColor,
          }}
        >
          <span className="inline-block w-2 h-2 rounded-full mr-2 bg-[#E41D2D] animate-ping" />
          {activeFlavourName}
        </div>
      </div>

      {/* ── Layered Editorial Content AHEAD of the animation ───────────────── */}
      <div className="relative z-10 w-full h-full flex flex-col justify-between p-6 sm:p-10 lg:p-14 pointer-events-none">
        {/* Children content (Headlines, Buttons, Search, Floating stats) */}
        {children}
      </div>
    </div>
  );
}
