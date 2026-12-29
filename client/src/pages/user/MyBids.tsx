/*eslint-disable*/
// @ts-nocheck
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyAuction } from "@/api/auction";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    ArrowUpRight,
    X,
    Copy,
    Trophy,
    Package,
    RefreshCw,
    CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// ============================================================
// HELPERS (unchanged)
// ============================================================
const formatAmount = (amount: number, currency = "ETB") => {
    return (
        new Intl.NumberFormat("en-ET", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount) + ` ${currency}`
    );
};

// ============================================================
// SKELETONS (glass)
// ============================================================
function SummarySkeleton() {
    return (
        <div className="glass-surface glass-rim relative mb-4 flex w-full items-center justify-between rounded-2xl px-4 py-3">
            <div className="flex flex-col items-center gap-1.5">
                <Skeleton className="h-4 w-6 bg-muted/40" />
                <Skeleton className="h-2 w-8 bg-muted/35" />
            </div>
            <div className="h-8 w-px bg-white/15 dark:bg-white/10" />
            <div className="flex flex-col items-center gap-1.5">
                <Skeleton className="h-4 w-6 bg-muted/40" />
                <Skeleton className="h-2 w-8 bg-muted/35" />
            </div>
            <div className="h-8 w-px bg-white/15 dark:bg-white/10" />
            <div className="flex flex-col items-center gap-1.5">
                <Skeleton className="h-4 w-6 bg-muted/40" />
                <Skeleton className="h-2 w-8 bg-muted/35" />
            </div>
        </div>
    );
}

function BidCardSkeleton() {
    return (
        <Card className="glass-surface glass-rim relative overflow-hidden rounded-2xl border-0 bg-transparent shadow-none">
            <CardContent className="p-3.5">
                <div className="flex items-start justify-between gap-2.5">
                    <div className="flex gap-2.5">
                        <Skeleton className="h-14 w-14 shrink-0 rounded-lg bg-muted/40" />
                        <div className="space-y-2">
                            <Skeleton className="h-3 w-32 bg-muted/40" />
                            <Skeleton className="h-3 w-24 bg-muted/35" />
                            <Skeleton className="h-4 w-16 rounded-full bg-muted/40" />
                        </div>
                    </div>
                    <Skeleton className="h-4 w-4 rounded-full bg-muted/35" />
                </div>

                <div className="my-3 h-px w-full bg-white/15 dark:bg-white/10" />

                <div className="flex items-end justify-between gap-2">
                    <div className="space-y-1.5">
                        <Skeleton className="h-2 w-16 bg-muted/35" />
                        <Skeleton className="h-4 w-24 bg-muted/40" />
                    </div>
                    <Skeleton className="h-2.5 w-20 bg-muted/35" />
                </div>

                <div className="mt-3 space-y-1.5">
                    <Skeleton className="h-2 w-20 bg-muted/35" />
                    <Skeleton className="h-5 w-28 bg-muted/40" />
                </div>
            </CardContent>
        </Card>
    );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function MyBids() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState("all");

    const { data, error, isLoading, refetch } = useQuery({
        queryKey: ["getMyAuction"],
        queryFn: getMyAuction,
    });

    const bids = Array.isArray(data?.data) ? data.data : [];

    const totalBids = bids.length;
    const uniqueBids = bids.filter((b) => b?.is_unique === true).length;
    const lostBids = bids.filter((b) => b?.is_unique === false).length;

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success(t("myBids.copied"));
    };

    const filteredBids = bids.filter((bid) => {
        if (activeFilter === "unique") return bid?.is_unique === true;
        if (activeFilter === "lost") return bid?.is_unique === false;
        return true;
    });

    // ============================================================
    // ERROR STATE (glass)
    // ============================================================
    if (error) {
        return (
            <div className="relative isolate flex min-h-[50vh] flex-col items-center justify-center p-6 text-center">
                <Package className="mb-2 h-8 w-8 text-muted-foreground" />
                <h3 className="text-sm font-bold text-foreground">
                    {t("myBids.failedToLoad")}
                </h3>
                <Button
                    variant="ghost"
                    size="sm"
                    className="glass-card mt-3 rounded-xl"
                    onClick={() => refetch()}
                >
                    <RefreshCw className="mr-2 h-3.5 w-3.5" />{" "}
                    {t("myBids.tryAgain")}
                </Button>
            </div>
        );
    }

    // ============================================================
    // LOADING SKELETON STATE (glass)
    // ============================================================
    if (isLoading) {
        return (
            <div className="relative isolate min-h-[100dvh] w-full p-3 pb-24 font-sans text-foreground">
                <div className="mb-3 space-y-2">
                    <Skeleton className="h-2.5 w-24 bg-muted/40" />
                    <Skeleton className="h-5 w-48 bg-muted/40" />
                </div>

                <SummarySkeleton />

                <div className="mb-4 flex gap-1.5 overflow-hidden">
                    <Skeleton className="h-7 w-16 shrink-0 rounded-full bg-muted/40" />
                    <Skeleton className="h-7 w-14 shrink-0 rounded-full bg-muted/40" />
                    <Skeleton className="h-7 w-24 shrink-0 rounded-full bg-muted/40" />
                    <Skeleton className="h-7 w-20 shrink-0 rounded-full bg-muted/40" />
                </div>

                <div className="flex flex-col gap-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <BidCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        );
    }

    // ============================================================
    // MAIN UI
    // ============================================================
    return (
        <div className="relative isolate min-h-[100dvh] w-full p-3 pb-24 font-sans text-foreground">
            {/* ── Header ──────────────────────────────────────────────
                Floats on backdrop — Liqui rule. */}
            <div className="mb-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    {t("myBids.registerTitle")}
                </p>
                <h1 className="mt-0.5 text-xl font-extrabold leading-tight tracking-tight text-foreground">
                    {t("myBids.registerSubtitle")}
                </h1>
            </div>

            {/* ── Summary strip (glass surface) ───────────────────────
                Primary stat surface — full tint, rim bezel. The three
                stat cells are separated by glass rim lines, not flat
                bg-border. */}
            <div className="glass-surface glass-rim relative mb-4 flex w-full items-center justify-between rounded-2xl px-4 py-3">
                <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-foreground">
                        {totalBids}
                    </span>
                    <span className="mt-0.5 text-[9px] font-medium text-muted-foreground">
                        {t("myBids.active")}
                    </span>
                </div>
                <div className="h-8 w-px bg-white/15 dark:bg-white/10" />
                <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-primary">
                        {uniqueBids}
                    </span>
                    <span className="mt-0.5 text-[9px] font-medium text-muted-foreground">
                        {t("myBids.unique")}
                    </span>
                </div>
                <div className="h-8 w-px bg-white/15 dark:bg-white/10" />
                <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-destructive">
                        {lostBids}
                    </span>
                    <span className="mt-0.5 text-[9px] font-medium text-muted-foreground">
                        {t("myBids.lost")}
                    </span>
                </div>
            </div>

            {/* ── Filter pills (glass chips) ──────────────────────────
                Unselected = glass chip; selected = emerald lens. */}
            <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {[
                    { id: "all", labelKey: "myBids.filters.all" },
                    { id: "unique", labelKey: "myBids.filters.unique" },
                    { id: "pending", labelKey: "myBids.filters.pending" },
                    { id: "lost", labelKey: "myBids.filters.lost" },
                ].map((filter) => (
                    <button
                        key={filter.id}
                        onClick={() => setActiveFilter(filter.id)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all ${activeFilter === filter.id
                            ? "border border-primary/60 bg-primary/90 text-primary-foreground shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]"
                            : "border border-white/20 bg-white/10 text-foreground/75 backdrop-blur-md hover:bg-white/20 dark:border-white/15 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                            }`}
                    >
                        {t(filter.labelKey)}
                    </button>
                ))}
            </div>

            {/* ── Bids list ── */}
            <div className="flex flex-col gap-3">
                {filteredBids.length === 0 ? (
                    // Empty state — glass surface, no dashed border
                    <div className="glass-surface glass-rim relative flex flex-col items-center justify-center rounded-2xl py-10">
                        <Package className="mb-2 h-6 w-6 text-muted-foreground/50" />
                        <p className="text-xs font-medium text-muted-foreground">
                            {t("myBids.noBidsFound")}
                        </p>
                    </div>
                ) : (
                    filteredBids.map((bid) => {
                        const item = bid?.auction?.item;
                        if (!item) return null;

                        const canNavigate = bid.is_unique === false;

                        return (
                            <Card
                                key={bid.id}
                                onClick={() => {
                                    if (canNavigate)
                                        navigate(`/bids/${bid.auction_id}`);
                                }}
                                className={`glass-surface glass-rim relative overflow-hidden rounded-2xl border-0 bg-transparent shadow-none transition-all ${canNavigate
                                    ? "cursor-pointer active:scale-[0.98] hover:-translate-y-0.5"
                                    : "cursor-default"
                                    }`}
                            >
                                <CardContent className="p-3.5">
                                    {/* Top: image + title + status */}
                                    <div className="flex items-start justify-between gap-2.5">
                                        <div className="flex gap-2.5">
                                            {/* Thumbnail — glass bezel */}
                                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-white/20 bg-muted/60 backdrop-blur-md dark:border-white/10">
                                                <img
                                                    src={
                                                        item.image_url ||
                                                        item.images?.[0]
                                                    }
                                                    alt={item.title}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <h3 className="line-clamp-2 text-xs font-bold leading-tight text-foreground">
                                                    {item.title}
                                                </h3>

                                                {/* Status badge — glass chip,
                                                    emerald for won, red for lost */}
                                                <div
                                                    className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold backdrop-blur-md ${bid.is_unique
                                                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300"
                                                        : "border-destructive/30 bg-destructive/15 text-destructive dark:border-destructive/40 dark:bg-destructive/20"
                                                        }`}
                                                >
                                                    {bid.is_unique ? (
                                                        <Trophy className="h-2.5 w-2.5" />
                                                    ) : (
                                                        <X className="h-2.5 w-2.5" />
                                                    )}
                                                    {bid.is_unique
                                                        ? t("myBids.statusWon")
                                                        : t(
                                                            "myBids.statusLost"
                                                        )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action icon */}
                                        <div className="shrink-0 pt-1 text-muted-foreground">
                                            {canNavigate ? (
                                                <ArrowUpRight className="h-4 w-4" />
                                            ) : (
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                            )}
                                        </div>
                                    </div>

                                    {/* Glass divider */}
                                    <div className="my-3 h-px w-full bg-white/15 dark:bg-white/10" />

                                    {/* Middle: bid amount + code */}
                                    <div className="flex items-end justify-between gap-2">
                                        <div>
                                            <p className="text-[9px] font-bold text-muted-foreground">
                                                {t("myBids.yourBid")}
                                            </p>
                                            <p className="mt-0.5 text-sm font-extrabold text-foreground">
                                                {formatAmount(
                                                    bid.bid_amount,
                                                    bid.auction?.currency
                                                )}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center justify-end gap-1 text-[9px] text-muted-foreground">
                                                <span>
                                                    bid-
                                                    {bid.id
                                                        .split("-")[0]
                                                        .toUpperCase()}
                                                </span>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleCopy(bid.id);
                                                    }}
                                                    className="rounded p-0.5 transition-colors hover:bg-white/10 hover:text-foreground"
                                                >
                                                    <Copy className="h-2.5 w-2.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
}