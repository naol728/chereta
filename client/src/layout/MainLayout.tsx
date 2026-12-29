import React from "react";
import { Outlet } from "react-router-dom";

import Header from "@/components/Header";
import NavBar from "@/components/NavBar";
import { LiquidBackground } from "../components/LiquidBackground";

export default function MainLayout() {
    return (
        // Removed 'bg-background' so LiquidBackground (-z-10) is visible.
        // `isolate` creates a stacking context so the -z-10 background
        // never escapes behind the page and the glass children always
        // have something to refract.
        <div className="relative isolate mx-auto flex min-h-screen max-w-md flex-col text-foreground">
            {/* Ambient emerald/teal CSS glow layer */}
            <LiquidBackground />

            {/* ── Top frosted glass header ─────────────────────────────
                Same material as the dock and LiveBid cards: tint from
                --lq-tint, blur + saturate, specular rim via inset shadows.
                The `glass-rim` utility paints the top highlight; the
                bottom inset gives the bar a subtle "thickness". */}
            <header className="glass-surface glass-rim sticky top-0 z-50 shrink-0 rounded-none border-x-0 border-t-0 backdrop-blur-2xl saturate-150">
                <Header />
            </header>

            {/* ── Main routed content ──────────────────────────────────
                Transparent so LiquidBackground shows through. `isolate`
                keeps scrolling content above the background layer. */}
            <main className="relative flex-1 overflow-y-auto pb-28 pt-2">
                <Outlet />
            </main>

            {/* ── Floating Liquid Glass Bottom Dock ────────────────────
                Now uses the shared `.glass-surface` utility instead of a
                hardcoded dark-only recipe — so it adapts to light/dark
                automatically via --lq-tint / --lq-highlight. The
                `glass-rim` adds the Liqui bezel catch-light. */}
            <footer className="glass-surface glass-rim fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-[calc(28rem-2rem)] rounded-2xl backdrop-blur-2xl saturate-150 pb-[env(safe-area-inset-bottom)]">
                <NavBar />
            </footer>
        </div>
    );
}