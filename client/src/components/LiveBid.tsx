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
            <div className="flex items-center gap-1 text-[10px] font-bold text-destructive">
                <Clock className="h-3 w-3" />
                {t("liveBid.auctionEnded")}
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1 text-[10px] font-semibold text-primary">
            <Clock className="h-3 w-3" />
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
                className={`flex items-center justify-center bg-muted/60 text-muted-foreground ${className}`}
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

// Glass skeleton — matches the translucent card, not an opaque block
function ProductSkeleton() {
    return (
        <div className="glass-surface glass-rim relative w-[65vw] min-w-[65vw] snap-start overflow-hidden rounded-2xl sm:w-[260px] sm:min-w-[260px]">
            <Skeleton className="h-[130px] w-full rounded-none bg-muted/50 sm:h-[150px]" />
            <div className="space-y-2.5 p-3">
                <Skeleton className="h-4 w-3/4 bg-muted/40" />
                <Skeleton className="h-3 w-full bg-muted/35" />
                <Skeleton className="h-3 w-1/3 bg-muted/35" />
                <div className="mt-2 space-y-2 border-t border-border/40 pt-2">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <Skeleton className="h-2 w-8 bg-muted/35" />
                            <Skeleton className="h-4 w-16 bg-muted/40" />
                        </div>
                        <div className="flex flex-col items-end space-y-1">
                            <Skeleton className="h-2 w-8 bg-muted/35" />
                            <Skeleton className="h-4 w-10 bg-muted/40" />
                        </div>
                    </div>
                    <Skeleton className="h-8 w-full rounded-lg bg-muted/40" />
                </div>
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
        // Transparent section so LiquidBackground refracts through
        <section className="relative w-full px-3 pb-6 pt-4 text-foreground">
            <div className="mx-auto w-full max-w-5xl">
                {/* ── Header ── */}
                <div className="mb-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                        <div className="mb-1 flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive/60" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
                            </span>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-destructive">
                                {t("liveBid.liveAuction")}
                            </p>
                        </div>
                        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                            {t("liveBid.bidNow")}
                        </h2>
                    </div>

                    {/* Glass controls */}
                    <div className="flex shrink-0 items-center gap-1.5">
                        <div className="hidden items-center gap-1 sm:flex">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="glass-surface glass-rim relative h-7 w-7 rounded-full hover:bg-white/10"
                                onClick={() => scroll("left")}
                                aria-label={t("liveBid.previousAuctions")}
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="glass-surface glass-rim relative h-7 w-7 rounded-full hover:bg-white/10"
                                onClick={() => scroll("right")}
                                aria-label={t("liveBid.nextAuctions")}
                            >
                                <ChevronRight className="h-3.5 w-3.5" />
                            </Button>
                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="glass-surface glass-rim relative h-8 w-8 rounded-full hover:bg-white/10"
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

                {/* ── Error state (glass card) ── */}
                {isError && !isLoading && (
                    <Card className="glass-surface glass-rim relative rounded-xl border-0 bg-transparent">
                        <CardContent className="flex flex-col items-center px-4 py-6 text-center">
                            <RefreshCw className="mb-2 h-6 w-6 text-destructive" />
                            <h3 className="text-sm font-bold">
                                {t("liveBid.unableToLoad")}
                            </h3>
                            <Button
                                onClick={() => refetch()}
                                className="mt-3 h-8 rounded-lg px-4 text-xs"
                                size="sm"
                            >
                                {t("liveBid.tryAgain")}
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* ── Empty state (glass card) ── */}
                {!isLoading && !isError && auctions.length === 0 && (
                    <Card className="glass-surface glass-rim relative rounded-xl border-0 bg-transparent">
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
                                    className="glass-surface glass-rim relative w-[65vw] min-w-[65vw] snap-start gap-0 overflow-hidden rounded-2xl border-0 bg-transparent py-0 shadow-none transition-transform active:scale-[0.99] sm:w-[260px] sm:min-w-[260px]"
                                >
                                    {/* Image — sits above glass, with a tint band for contrast */}
                                    <div className="relative h-[130px] overflow-hidden sm:h-[150px]">
                                        <ProductImage
                                            item={item}
                                            className="h-full w-full object-cover"
                                        />

                                        {/* Bottom fade so the glass body blends into image */}
                                        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />

                                        {/* Live pill — glass red, not solid */}
                                        <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full border border-white/20 bg-destructive/80 px-2 py-0.5 text-[9px] font-bold text-white shadow-sm backdrop-blur-md">
                                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                                            {t("liveBid.live")}
                                        </div>

                                        {item.condition && (
                                            <div className="absolute right-2 top-2">
                                                <Badge className="rounded-full border border-white/25 bg-background/50 px-2 py-0.5 text-[9px] font-bold text-foreground backdrop-blur-md hover:bg-background/50">
                                                    {t(
                                                        `liveBid.condition.${item.condition}`
                                                    )}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>

                                    {/* Glass body */}
                                    <CardContent className="relative flex flex-col p-3">
                                        <h3 className="line-clamp-1 text-sm font-bold tracking-tight text-foreground">
                                            {item.title}
                                        </h3>
                                        <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                                            {item.description ||
                                                t("liveBid.discoverProduct")}
                                        </p>

                                        <div className="mt-1.5">
                                            <CountdownTimer
                                                endsAt={auction.ends_at}
                                            />
                                        </div>

                                        {/* Price / bids — glass divider */}
                                        <div className="mt-2 flex items-center justify-between border-t border-white/15 pt-2 dark:border-white/10">
                                            <div>
                                                <p className="text-[9px] font-medium uppercase text-muted-foreground">
                                                    {t("liveBid.bid")}
                                                </p>
                                                <p className="text-xs font-bold text-primary">
                                                    {formatAmount(
                                                        auction.starting_bid,
                                                        auction.currency
                                                    )}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[9px] font-medium uppercase text-muted-foreground">
                                                    {t("liveBid.bids")}
                                                </p>
                                                <p className="text-xs font-bold text-foreground">
                                                    {auction.total_bids}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Primary CTA — emerald lens */}
                                        <Button
                                            className="relative mt-2 h-8 w-full overflow-hidden rounded-lg text-xs font-bold shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] active:scale-[0.98]"
                                            onClick={() =>
                                                handleViewProduct(auction.id)
                                            }
                                        >
                                            <Gavel className="mr-1.5 h-3 w-3" />
                                            {t("liveBid.view")}
                                            <ArrowUpRight className="ml-auto h-3 w-3 opacity-70" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}

                {/* Mobile swipe hint */}
                {!isLoading && auctions.length > 1 && (
                    <div className="mt-1 flex items-center justify-center gap-1.5 text-[9px] text-muted-foreground sm:hidden">
                        <ChevronLeft className="h-3 w-3" />
                        <span>{t("liveBid.swipeHint")}</span>
                        <ChevronRight className="h-3 w-3" />
                    </div>
                )}
            </div>
        </section>
    );
}