// components/LiquidBackground.tsx
import React from "react";

export function LiquidBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f2f7f4] transition-colors duration-500 dark:bg-[#060907]">
      {/* ── Base ambient wash (very soft, full-bleed) ── */}
      <div
        className="absolute inset-0 opacity-70 dark:opacity-80"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(16,185,129,0.06) 0%, transparent 60%), radial-gradient(100% 80% at 100% 100%, rgba(20,184,166,0.05) 0%, transparent 60%)",
        }}
      />

      {/* ── Top-right emerald glow (Hero / Header refraction source) ── */}
      <div
        className="absolute -right-24 -top-28 h-80 w-80 rounded-full opacity-90 blur-[2px] transition-opacity duration-500 dark:opacity-100"
        style={{
          background:
            "radial-gradient(circle, rgba(16,185,129,0.30) 0%, rgba(16,185,129,0.10) 45%, rgba(16,185,129,0) 70%)",
        }}
      />

      {/* ── Center-left mint glow (mid-card depth) ── */}
      <div
        className="absolute -left-28 top-[38%] h-72 w-72 rounded-full opacity-80 blur-[2px] transition-opacity duration-500 dark:opacity-90"
        style={{
          background:
            "radial-gradient(circle, rgba(52,211,153,0.22) 0%, rgba(52,211,153,0.08) 45%, rgba(52,211,153,0) 70%)",
        }}
      />

      {/* ── Bottom-right teal glow (refracts through floating dock) ── */}
      <div
        className="absolute -bottom-16 right-4 h-72 w-72 rounded-full opacity-90 blur-[2px] transition-opacity duration-500 dark:opacity-100"
        style={{
          background:
            "radial-gradient(circle, rgba(20,184,166,0.26) 0%, rgba(20,184,166,0.09) 45%, rgba(20,184,166,0) 70%)",
        }}
      />

      {/* ── NEW: center ribbon — gives the carousel cards something to bend ── */}
      <div
        className="absolute left-1/2 top-[18%] h-40 w-[140%] -translate-x-1/2 rotate-[-8deg] opacity-60 dark:opacity-70"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.10) 30%, rgba(52,211,153,0.14) 50%, rgba(20,184,166,0.10) 70%, transparent 100%)",
          filter: "blur(28px)",
        }}
      />

      {/* ── NEW: lower-left cool accent so cards on the left have a rim source ── */}
      <div
        className="absolute bottom-[22%] -left-20 h-56 w-56 rounded-full opacity-70 dark:opacity-80"
        style={{
          background:
            "radial-gradient(circle, rgba(45,212,191,0.16) 0%, rgba(45,212,191,0) 70%)",
          filter: "blur(24px)",
        }}
      />

      {/* ── NEW: fine grain — kills banding and makes frost look physical ── */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay dark:opacity-[0.06]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "120px 120px",
        }}
      />

      {/* ── NEW: top vignette for header legibility ── */}
      <div
        className="absolute inset-x-0 top-0 h-32"
        style={{
          background:
            "linear-gradient(to bottom, rgba(242,247,244,0.55), transparent)",
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-32 hidden dark:block"
        style={{
          background:
            "linear-gradient(to bottom, rgba(6,9,7,0.65), transparent)",
        }}
      />
    </div>
  );
}