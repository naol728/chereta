/* eslint-disable */
// @ts-nocheck
import React from "react";
import { useTranslation } from "react-i18next";

export default function BidStep() {
    const { t } = useTranslation();

    const steps = [
        {
            id: "01",
            titleKey: "bidStep.steps.chooseNumber.title",
            descriptionKey: "bidStep.steps.chooseNumber.description",
            active: true,
        },
        {
            id: "02",
            titleKey: "bidStep.steps.payEntryFee.title",
            descriptionKey: "bidStep.steps.payEntryFee.description",
            active: false,
        },
        {
            id: "03",
            titleKey: "bidStep.steps.stayUnique.title",
            descriptionKey: "bidStep.steps.stayUnique.description",
            active: false,
        },
    ];

    return (
        // Transparent section — LiquidBackground shows through
        <section className="relative isolate w-full px-4 py-5 text-foreground">
            {/* ── Header ──────────────────────────────────────────────
                Labels float on the backdrop, not on glass. This is the
                Liqui rule that keeps the hierarchy readable: section
                titles live on the wallpaper, surfaces carry content. */}
            <div className="mb-4">
                <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                    {t("bidStep.simpleStrategy")}
                </p>
                <h2 className="text-xl font-extrabold leading-tight tracking-tight">
                    {t("bidStep.threeStepsToWin")}
                </h2>
            </div>

            {/* ── Glass panel wrapping the steps ──────────────────────
                Uses `glass-card` (the lighter --lq-tint-deep variant)
                so this content block sits *inside* the page hierarchy
                rather than competing with LiveBid's full glass cards. */}
            <div className="glass-card glass-rim relative rounded-2xl p-4 backdrop-blur-xl saturate-150">
                {/* Internal refraction orb — soft emerald glow in the
                    corner so the glass has something to bend */}
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-400/20 blur-2xl" />

                <div className="relative z-10 flex flex-col">
                    {steps.map((step, index) => {
                        const isLast = index === steps.length - 1;

                        return (
                            <div key={step.id} className="flex gap-3">
                                {/* ── Left column: number + line ── */}
                                <div className="flex flex-col items-center">
                                    {step.active ? (
                                        // Active step: emerald lens (matches CTAs)
                                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-500 text-sm font-bold text-zinc-950 shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.4)]">
                                            {step.id}
                                        </div>
                                    ) : (
                                        // Inactive step: glass chip
                                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 text-sm font-bold text-foreground/75 backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                                            {step.id}
                                        </div>
                                    )}

                                    {/* Connecting line — glass rim, not
                                        a flat border. The gradient fades
                                        toward the bottom so the line
                                        feels like light travelling
                                        through the panel, not a rule. */}
                                    {!isLast && (
                                        <div className="my-1.5 w-[1px] flex-1 bg-gradient-to-b from-white/25 via-white/15 to-transparent dark:from-white/15 dark:via-white/10" />
                                    )}
                                </div>

                                {/* ── Right column: text ── */}
                                <div
                                    className={`min-w-0 pt-1.5 ${isLast ? "pb-0" : "pb-6"
                                        }`}
                                >
                                    <h3 className="mb-1 text-[15px] font-bold leading-snug text-foreground">
                                        {t(step.titleKey)}
                                    </h3>
                                    <p className="text-[13px] leading-relaxed text-muted-foreground">
                                        {t(step.descriptionKey)}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}