/*eslint-disable*/
//@ts-nocheck
import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Banner() {
    const { t } = useTranslation();

    return (
        <div className="w-full px-4 py-4 font-sans">
            {/* ── Hero glass surface ─────────────────────────────────
                Uses the shared `.glass-surface` + `.glass-rim` so it
                matches LiveBid cards, Header controls, and the dock.
                The emerald tint is layered on top as a gradient *inside*
                the glass, not as a replacement for the token. */}
            <div className="glass-surface glass-rim relative flex w-full flex-col justify-between overflow-hidden rounded-3xl p-5 transition-colors duration-300">
                {/* Emerald wash — sits between the tint and the rim so
                    the surface still reads as glass, just tinted toward
                    the brand color (hero emphasis). */}
                <div
                    className="pointer-events-none absolute inset-0 rounded-3xl opacity-90"
                    style={{
                        background:
                            "linear-gradient(135deg, transparent 0%, rgba(16,185,129,0.08) 55%, rgba(20,184,166,0.14) 100%)",
                    }}
                />

                {/* Internal refraction orbs — these are what make the
                    glass *bend* the light, Liqui-style. Keep them soft
                    and behind the content (z-0), content is z-10. */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-400/25 blur-3xl dark:bg-emerald-400/20" />
                <div className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-teal-400/20 blur-2xl dark:bg-teal-400/10" />

                {/* ── Top pill (glass badge) ── */}
                <div className="relative z-10 mb-4 flex">
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-500/15 px-3.5 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-md dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                        </span>
                        <span className="text-[11px] font-semibold tracking-wide text-emerald-900 dark:text-emerald-200">
                            8 የቀጣይ ጨረታዎች
                        </span>
                    </div>
                </div>

                {/* ── Main typography ── */}
                <div className="relative z-10 mb-6">
                    <h1 className="bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-700 bg-clip-text text-2xl font-extrabold leading-tight tracking-tight text-transparent dark:from-white dark:via-white dark:to-zinc-300">
                        {t("app.banner")}
                    </h1>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                        {t("app.bannerdescription")}
                    </p>
                </div>

                {/* ── Bottom action (glossy emerald lens) ── */}
                <div className="relative z-10 flex justify-end">
                    <Link
                        to="/bids"
                        className="group relative inline-flex h-11 items-center justify-center gap-1.5 overflow-hidden rounded-full border border-emerald-400/50 bg-gradient-to-b from-emerald-400 to-emerald-500 px-5 text-sm font-bold text-zinc-950 shadow-[0_6px_20px_rgba(16,185,129,0.3),inset_0_1.5px_1px_rgba(255,255,255,0.7)] transition-all duration-200 hover:brightness-105 active:scale-95 dark:border-emerald-300/40 dark:shadow-[0_6px_24px_rgba(52,211,153,0.4),inset_0_1.5px_1px_rgba(255,255,255,0.65)]"
                    >
                        {t("app.bannerbutton")}
                        <ArrowUpRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            strokeWidth={2.6}
                        />
                    </Link>
                </div>
            </div>
        </div>
    );
}