/* eslint-disable */
// @ts-nocheck
import React, { useRef, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    ChevronLeft,
    ChevronRight,
    RefreshCw,
    Gavel,
    Package,
    ArrowUpRight,
    Clock,
} from "lucide-react";

import { getAuctionItems } from "@/api/auction";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

// ============================================================
// TYPES (unchanged)
// ============================================================
type AuctionItem = {
    id: string;
    title: string;
    slug: string | null;
    description: string | null;
    image_url: string | null;
    images: string[];
    category: string | null;
    condition: "new" | "used" | "refurbished";
};

type Auction = {
    id: string;
    item_id: string;
    starting_bid: number;
    currency: string;
    starts_at: string;
    ends_at: string;
    status: "live";
    total_bids: number;
    total_revenue: number;
    created_at: string;
    item: AuctionItem | null;
};

type AuctionItemsResponse = {
    auctions: Auction[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
};

// ============================================================
// HELPERS (unchanged)
// ============================================================
const formatAmount = (amount: number, currency = "ETB") => {
    return (
        new Intl.NumberFormat("en-ET", { maximumFractionDigits: 0 }).format(
            amount
        ) + ` ${currency}`
    );
};

function getImage(item: AuctionItem) {
    return item.image_url || item.images?.[0] || "";
}

function getTimeRemaining(endTime: string) {
    const total = Date.parse(endTime) - Date.parse(new Date().toString());
    const seconds = Math.floor((total / 1000) % 60);
    const minutes = Math.floor((total / 1000 / 60) % 60);
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    return {
        total,
        days: days > 0 ? days : 0,
        hours: hours > 0 ? hours : 0,
        minutes: minutes > 0 ? minutes : 0,
        seconds: seconds > 0 ? seconds : 0,
    };
}

// ============================================================
// SHARED STYLES
// ============================================================
const SURFACE =
    "border border-black/[0.07] bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#0a0a0a] dark:shadow-none";
const CARD_WIDTH = "w-[72vw] min-w-[72vw] sm:w-[264px] sm:min-w-[264px]";
const ICON_BUTTON =
    "h-9 w-9 rounded-full border border-black/[0.08] bg-white/70 backdrop-blur-xl hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]";
const PRIMARY_BUTTON =
    "rounded-xl border border-emerald-500/50 bg-emerald-500/10 text-xs font-bold text-emerald-700 backdrop-blur-md transition-all duration-300 shadow-[0_0_14px_rgba(16,185,129,0.30),inset_0_0_12px_rgba(16,185,129,0.12)] hover:bg-emerald-500/20 hover:shadow-[0_0_22px_rgba(16,185,129,0.50),inset_0_0_14px_rgba(16,185,129,0.20)] active:scale-[0.97] active:bg-emerald-500/25 dark:border-emerald-400/50 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/20";

// ============================================================
// SUB-COMPONENTS
// ============================================================
function CountdownTimer({ endsAt }: { endsAt: string }) {
    const { t } = useTranslation();
    const [timeLeft, setTimeLeft] = useState(getTimeRemaining(endsAt));

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(getTimeRemaining(endsAt));
        }, 1000);
        return () => clearInterval(timer);
    }, [endsAt]);

    if (timeLeft.total <= 0) {
        return (
            <div className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[11px] font-semibold text-red-400 backdrop-blur-md">
                <Clock className="h-3 w-3" />
                {t("liveBid.auctionEnded")}
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <Clock className="h-3 w-3 text-emerald-400" />
            <span className="tabular-nums">
                {timeLeft.days > 0 && `${timeLeft.days}d `}
                {String(timeLeft.hours).padStart(2, "0")}:
                {String(timeLeft.minutes).padStart(2, "0")}:
                {String(timeLeft.seconds).padStart(2, "0")}
            </span>
        </div>
    );
}

function ProductImage({
    item,
    className = "",
}: {
    item: AuctionItem;
    className?: string;
}) {
    const [failed, setFailed] = React.useState(false);
    const image = getImage(item);

    if (!image || failed) {
        return (
            <div
                className={`flex items-center justify-center bg-neutral-100 text-muted-foreground dark:bg-[#111] ${className}`}
            >
                <Package className="h-8 w-8 opacity-40" />
            </div>
        );
    }

    return (
        <img
            src={image}
            alt={item.title}
            loading="lazy"
            onError={() => setFailed(true)}
            className={className}
        />
    );
}

function ProductSkeleton() {
    return (
        <div className={`${SURFACE} ${CARD_WIDTH} overflow-hidden rounded-2xl`}>
            <Skeleton className="h-[150px] w-full rounded-none sm:h-[160px]" />
            <div className="space-y-3 p-3.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-9 w-full rounded-xl" />
            </div>
        </div>
    );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function LiveBid() {
    const { t } = useTranslation();
    const sliderRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const {
        data: response,
        isLoading,
        isError,
        refetch,
        isFetching,
    } = useQuery<AuctionItemsResponse>({
        queryKey: ["getAuctionItems"],
        queryFn: async () => {
            const result = await getAuctionItems({ page: 1, limit: 15 });
            return result.data as AuctionItemsResponse;
        },
        staleTime: 30_000,
    });

    const auctions = response?.auctions ?? [];

    const scroll = (direction: "left" | "right") => {
        sliderRef.current?.scrollBy({
            left: direction === "right" ? 280 : -280,
            behavior: "smooth",
        });
    };

    const handleViewProduct = (auctionId: string) => {
        if (typeof window !== "undefined") {
            window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
        }
        navigate(`/bids/${auctionId}`);
    };

    return (
        // Transparent section so LiquidBackground shows through
        <section className="relative w-full px-4 pb-6 pt-5 text-foreground">
            <div className="mx-auto w-full max-w-5xl">
                {/* ── Header ── */}
                <div className="mb-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                        <div className="mb-1 flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500/60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                            </span>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                                {t("liveBid.liveAuction")}
                            </p>
                        </div>
                        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                            {t("liveBid.bidNow")}
                        </h2>
                    </div>

                    {/* Controls */}
                    <div className="flex shrink-0 items-center gap-1.5">
                        <div className="hidden items-center gap-1 sm:flex">
                            <Button
                                variant="ghost"
                                size="icon"
                                className={ICON_BUTTON}
                                onClick={() => scroll("left")}
                                aria-label={t("liveBid.previousAuctions")}
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className={ICON_BUTTON}
                                onClick={() => scroll("right")}
                                aria-label={t("liveBid.nextAuctions")}
                            >
                                <ChevronRight className="h-3.5 w-3.5" />
                            </Button>
                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            className={ICON_BUTTON}
                            onClick={() => refetch()}
                            disabled={isFetching}
                            aria-label={t("liveBid.refreshAuctions")}
                        >
                            <RefreshCw
                                className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""
                                    }`}
                            />
                        </Button>
                    </div>
                </div>

                {/* ── Loading skeletons ── */}
                {isLoading && (
                    <div className="flex snap-x gap-3 overflow-hidden">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <ProductSkeleton key={i} />
                        ))}
                    </div>
                )}

                {/* ── Error state  ── */}
                {isError && !isLoading && (
                    <Card className={`${SURFACE} rounded-2xl ring-0`}>
                        <CardContent className="flex flex-col items-center px-4 py-6 text-center">
                            <RefreshCw className="mb-2 h-6 w-6 text-destructive" />
                            <h3 className="text-sm font-bold">
                                {t("liveBid.unableToLoad")}
                            </h3>
                            <Button
                                onClick={() => refetch()}
                                className={`mt-3 h-9 px-5 ${PRIMARY_BUTTON}`}
                                size="sm"
                            >
                                {t("liveBid.tryAgain")}
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* ── Empty state  ── */}
                {!isLoading && !isError && auctions.length === 0 && (
                    <Card className={`${SURFACE} rounded-2xl ring-0`}>
                        <CardContent className="flex flex-col items-center px-4 py-8 text-center">
                            <Package className="mb-2 h-6 w-6 text-muted-foreground opacity-50" />
                            <h3 className="text-sm font-bold">
                                {t("liveBid.noLiveAuctions")}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t("liveBid.checkBackLater")}
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* ── Carousel ── */}
                {!isLoading && !isError && auctions.length > 0 && (
                    <div
                        ref={sliderRef}
                        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-4 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                        {auctions.map((auction) => {
                            const item = auction.item;
                            if (!item) return null;

                            return (
                                <Card
                                    key={auction.id}
                                    className={`${SURFACE} ${CARD_WIDTH} snap-start gap-0 overflow-hidden rounded-2xl py-0 ring-0 transition active:scale-[0.99]`}
                                >
                                    <div className="relative h-[150px] overflow-hidden sm:h-[160px]">
                                        <ProductImage
                                            item={item}
                                            className="h-full w-full object-cover"
                                        />

                                        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                                            {t("liveBid.live")}
                                        </div>

                                        {item.condition && (
                                            <Badge className="absolute right-2.5 top-2.5 rounded-full border-0 bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md hover:bg-black/70">
                                                {t(`liveBid.condition.${item.condition}`)}
                                            </Badge>
                                        )}

                                        <div className="absolute bottom-2.5 left-2.5">
                                            <CountdownTimer endsAt={auction.ends_at} />
                                        </div>
                                    </div>

                                    <CardContent className="flex flex-col p-3.5">
                                        <h3 className="line-clamp-1 text-[15px] font-bold tracking-tight">
                                            {item.title}
                                        </h3>
                                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                                            {item.description || t("liveBid.discoverProduct")}
                                        </p>

                                        <div className="mt-3 flex items-end justify-between gap-2">
                                            <div>
                                                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                                    {t("liveBid.bid")}
                                                </p>
                                                <p className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                                                    {formatAmount(auction.starting_bid, auction.currency)}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                                    {t("liveBid.bids")}
                                                </p>
                                                <p className="text-sm font-bold tabular-nums">
                                                    {auction.total_bids}
                                                </p>
                                            </div>
                                        </div>

                                        <Button
                                            className={`mt-3 h-9 w-full gap-1.5 ${PRIMARY_BUTTON}`}
                                            onClick={() => handleViewProduct(auction.id)}
                                        >
                                            <Gavel className="h-3.5 w-3.5" />
                                            {t("liveBid.view")}
                                            <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* Mobile swipe hint */}
                {!isLoading && auctions.length > 1 && (
                    <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground sm:hidden">
                        <ChevronLeft className="h-3 w-3" />
                        <span>{t("liveBid.swipeHint")}</span>
                        <ChevronRight className="h-3 w-3" />
                    </div>
                )}
            </div>
        </section>
    );
}