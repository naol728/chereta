/* eslint-disable */
// @ts-nocheck
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { getPreviousSetteldAuctions } from "@/api/auction";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
    Gavel,
    Trophy,
    Package,
    RefreshCw,
    History,
    ImageOff,
    User as UserIcon,
} from "lucide-react";

// ============================================================
// TYPES (unchanged)
// ============================================================
type AuctionItem = {
    id: string;
    title: string;
    images: string[];
    image_url: string | null;
};

type Auction = {
    id: string;
    item: AuctionItem | null;
    currency: string;
};

type WinningBid = {
    id: string;
    bid_amount: number;
};

type Winner = {
    id: string;
    winning_amount: number;
    winner: {
        Fname: string;
        Lname: string;
        username: string;
    };
    winning_bid: WinningBid;
    auction: Auction;
};

type PreviousSettledAuctionsResponse = {
    status: "success";
    pagination: {
        total: number;
    };
    data: {
        winners: Winner[];
    };
};

// ============================================================
// HELPERS (unchanged)
// ============================================================
const formatAmount = (amount: number, currency = "ETB") => {
    return `${Number(amount).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })} ${currency}`;
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function PreviousBid() {
    const { t } = useTranslation();

    const {
        data,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useQuery<PreviousSettledAuctionsResponse>({
        queryKey: ["getPreviousSetteldAuctions"],
        queryFn: () => getPreviousSetteldAuctions({ limit: 10, page: 1 }),
        staleTime: 30_000,
    });

    const winners = data?.data?.winners ?? [];
    const pagination = data?.pagination;

    return (
        // Transparent root — LiquidBackground shows through
        <section className="relative isolate w-full pb-4 text-foreground">
            {/* ── Header ──────────────────────────────────────────────
                Floats on the backdrop (not on glass) — Liqui rule. */}
            <div className="flex items-center justify-between px-4 pb-3 pt-4">
                <div>
                    <div className="flex items-center gap-1.5">
                        <History className="h-4 w-4 text-primary" />
                        <h1 className="text-base font-extrabold tracking-tight">
                            {t("previousBid.title")}
                        </h1>
                    </div>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    className="glass-surface glass-rim relative h-7 w-7 rounded-full hover:bg-white/10"
                    onClick={() => refetch()}
                    disabled={isFetching}
                >
                    <RefreshCw
                        className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""
                            }`}
                    />
                </Button>
            </div>

            {/* ── Loading skeletons (glass) ── */}
            {isLoading && (
                <div className="space-y-2 px-4">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <div
                            key={index}
                            className="glass-surface glass-rim relative flex animate-pulse gap-2.5 rounded-xl p-2.5"
                        >
                            <div className="h-[56px] w-[56px] shrink-0 rounded-lg bg-muted/40" />
                            <div className="flex flex-1 flex-col justify-center gap-2">
                                <div className="h-3 w-3/4 rounded bg-muted/40" />
                                <div className="h-2.5 w-1/2 rounded bg-muted/35" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Error (glass) ── */}
            {isError && !isLoading && (
                <div className="glass-surface glass-rim relative mx-4 flex flex-col items-center rounded-xl px-4 py-6 text-center">
                    <Package className="mb-2 h-6 w-6 text-muted-foreground" />
                    <h3 className="text-xs font-bold">
                        {t("previousBid.unableToLoad")}
                    </h3>
                    <Button
                        onClick={() => refetch()}
                        className="mt-3 h-7 text-xs"
                        size="sm"
                    >
                        {t("previousBid.tryAgain")}
                    </Button>
                </div>
            )}

            {/* ── Empty (glass) ── */}
            {!isLoading && !isError && winners.length === 0 && (
                <div className="glass-surface glass-rim relative mx-4 flex flex-col items-center rounded-xl px-4 py-8 text-center">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-md dark:bg-white/[0.06]">
                        <Gavel className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <h3 className="text-xs font-bold">
                        {t("previousBid.noPreviousAuctions")}
                    </h3>
                    <p className="mt-1 max-w-[200px] text-[10px] text-muted-foreground">
                        {t("previousBid.noPreviousAuctionsDescription")}
                    </p>
                </div>
            )}

            {/* ── Auction list ── */}
            {!isLoading && !isError && winners.length > 0 && (
                <div className="space-y-2 px-4">
                    {winners.map((winnerRecord) => {
                        const auction = winnerRecord.auction;
                        const item = auction?.item;
                        const image =
                            item?.image_url || item?.images?.[0] || null;
                        const winnerUser = winnerRecord.winner;

                        const fullName =
                            [winnerUser?.Fname, winnerUser?.Lname]
                                .filter(Boolean)
                                .join(" ") || t("previousBid.unknownUser");

                        return (
                            <div
                                key={winnerRecord.id}
                                className="glass-surface glass-rim relative flex w-full items-start gap-2.5 rounded-xl p-2.5 transition-transform active:scale-[0.99]"
                            >
                                {/* Product image */}
                                <div className="relative h-[56px] w-[56px] shrink-0 overflow-hidden rounded-lg border border-white/20 bg-muted/60 backdrop-blur-md dark:border-white/10">
                                    {image ? (
                                        <img
                                            src={image}
                                            alt={
                                                item?.title ||
                                                t("previousBid.auctionItem")
                                            }
                                            loading="lazy"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center">
                                            <ImageOff className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    {/* Title */}
                                    <h2 className="truncate text-xs font-bold">
                                        {item?.title ||
                                            t("previousBid.auctionItem")}
                                    </h2>

                                    {/* Winner info */}
                                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                        <UserIcon className="h-2.5 w-2.5 shrink-0 text-primary" />
                                        <span className="max-w-[100px] truncate font-medium text-foreground">
                                            {fullName}
                                        </span>
                                        {winnerUser?.username && (
                                            <>
                                                <span className="text-[8px]">
                                                    •
                                                </span>
                                                <span className="max-w-[80px] truncate">
                                                    @{winnerUser.username}
                                                </span>
                                            </>
                                        )}
                                    </div>

                                    {/* Result badge + amount */}
                                    <div className="mt-0.5 flex items-center justify-between gap-2">
                                        {/* Glass-tinted emerald chip, not
                                            a flat bg-emerald-500/10 */}
                                        <Badge className="gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-1.5 py-0 text-[9px] text-emerald-700 backdrop-blur-md hover:bg-emerald-500/15 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300">
                                            <Trophy className="h-2 w-2" />
                                            {t("previousBid.won")}
                                        </Badge>

                                        <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                            {formatAmount(
                                                winnerRecord.winning_amount,
                                                auction?.currency
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* ── Showing count ── */}
            {!isLoading && !isError && winners.length > 0 && (
                <p className="mt-3 text-center text-[10px] text-muted-foreground">
                    {t("previousBid.showing", {
                        shown: winners.length,
                        total: pagination?.total ?? winners.length,
                    })}
                </p>
            )}
        </section>
    );
}