// components/LiquidBackground.tsx
import React from "react";

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function LiquidBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f6f8f7] transition-colors duration-500 dark:bg-[#010201]"
    >
      {/* Top light: one soft source behind the header and hero */}
      <div className="absolute inset-0 bg-[radial-gradient(90%_55%_at_50%_-10%,rgba(16,185,129,0.14),transparent_70%)] dark:bg-[radial-gradient(90%_50%_at_50%_-10%,rgba(16,185,129,0.11),transparent_70%)]" />

      {/* Fine dot grid, fading out towards the bottom */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(15,23,42,0.07)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_65%)] dark:bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)]" />

      {/* Top-right emerald glow */}
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.20),transparent_70%)] dark:bg-[radial-gradient(circle,rgba(16,185,129,0.13),transparent_70%)]" />

      {/* Mid-left mint glow, gives the cards some depth */}
      <div className="absolute -left-40 top-[36%] h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.13),transparent_70%)] dark:bg-[radial-gradient(circle,rgba(52,211,153,0.07),transparent_70%)]" />

      {/* Bottom-right teal glow, shows through the floating dock */}
      <div className="absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.18),transparent_70%)] dark:bg-[radial-gradient(circle,rgba(20,184,166,0.10),transparent_70%)]" />

      {/* Film grain to reduce gradient banding */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-multiply dark:opacity-[0.025] dark:mix-blend-screen"
        style={{ backgroundImage: NOISE, backgroundSize: "120px 120px" }}
      />
    </div>
  );
}