/* eslint-disable */
// @ts-nocheck
import React, { useMemo, useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  RefreshCw,
  Gavel,
  Package,
  ArrowUpRight,
  X,
  SlidersHorizontal,
  Clock,
} from "lucide-react";

import { getAuctionItems } from "@/api/auction";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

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
// HELPERS
// ============================================================
const PAGE_SIZE = 12;

const formatDate = (date: string) => {
  return new Intl.DateTimeFormat("en-ET", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
};

const formatAmount = (amount: number, currency = "ETB") => {
  return (
    new Intl.NumberFormat("en-ET", { maximumFractionDigits: 2 }).format(
      amount
    ) + ` ${currency}`
  );
};

// Glass-friendly condition badges — tinted glass instead of solid fills
const conditionStyles: Record<AuctionItem["condition"], string> = {
  new: "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300",
  used: "border-white/25 bg-white/10 text-foreground/80 dark:border-white/15 dark:bg-white/[0.06] dark:text-foreground/80",
  refurbished:
    "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:border-blue-400/30 dark:bg-blue-400/15 dark:text-blue-300",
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
      <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-destructive">
        <Clock className="h-3 w-3" />
        {t("bidsPage.auctionEnded")}
      </div>
    );
  }

  return (
    // Glass-tinted pill instead of solid bg-primary/5 — sits *in* the card material
    <div className="flex items-center justify-center gap-1 rounded-lg border border-primary/20 bg-primary/10 py-1 text-[10px] font-bold text-primary backdrop-blur-sm">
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
  const [failed, setFailed] = useState(false);
  const image = getImage(item);

  if (!image || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-muted/60 text-muted-foreground ${className}`}
      >
        <Package className="h-10 w-10 opacity-40" />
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
    <div className="glass-surface glass-rim relative w-full overflow-hidden rounded-2xl">
      <div className="h-[160px] w-full animate-pulse bg-muted/50 sm:h-[200px]" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted/40" />
        <div className="h-3 w-full animate-pulse rounded bg-muted/35" />
        <div className="h-10 w-full animate-pulse rounded-xl bg-muted/40" />
      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function Bids() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const topRef = useRef<HTMLDivElement>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const {
    data: response,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery<AuctionItemsResponse>({
    queryKey: ["getAuctionItems", page, search, category],
    queryFn: async () => {
      const result = await getAuctionItems({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        category: category === "All" ? undefined : category,
      });
      return result.data as AuctionItemsResponse;
    },
    staleTime: 30_000,
  });

  const auctions = response?.auctions ?? [];
  const pagination = response?.pagination;

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        auctions
          .map((auction) => auction.item?.category)
          .filter((value): value is string => Boolean(value))
      )
    );
    return ["All", ...uniqueCategories];
  }, [auctions]);

  const handleViewProduct = (auctionId: string) => {
    if (typeof window !== "undefined") {
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
    }
    navigate(`/bids/${auctionId}`);
  };

  const changeCategory = (value: string) => {
    setCategory(value);
    setPage(1);
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    // Transparent root — LiquidBackground shows through everywhere
    <div
      ref={topRef}
      className="relative isolate w-full px-4 pb-6 pt-5 text-foreground"
    >
      <div className="mx-auto w-full max-w-5xl">
        {/* ── Header ── */}
        <div className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
              </span>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-destructive">
                {t("bidsPage.liveAuction")}
              </p>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t("bidsPage.bidNow")}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {t("bidsPage.subtitle")}
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="glass-surface glass-rim relative h-9 w-9 shrink-0 rounded-full hover:bg-white/10"
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label={t("bidsPage.refreshAuctions")}
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>
        </div>

        {/* ── Sticky Search & Categories ─────────────────────────────
            This is the key glass moment: a sticky glass bar that
            refracts the cards scrolling underneath it. Uses
            glass-surface + rounded-2xl so it reads as a floating
            lens, not a flat sticky header. The `-mx-4 px-4` extends
            it to the viewport edges while keeping the inner content
            aligned. `top-0` keeps it pinned below the MainLayout
            header (which is already sticky at top-0; this bar pins
            under it via the layout's flow — if you want it to pin
            below the header, change to `top-[52px]` / `top-14`). */}
        <div className="glass-surface glass-rim sticky top-2 z-40 mb-3 rounded-2xl p-3 backdrop-blur-2xl saturate-150">
          <div className="mb-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder={t("bidsPage.searchPlaceholder")}
                className="h-11 rounded-xl border-white/20 bg-white/10 pl-9 text-foreground placeholder:text-muted-foreground backdrop-blur-md focus-visible:ring-primary/40 dark:border-white/15 dark:bg-white/[0.06]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => changeSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={t("bidsPage.clearSearch")}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="glass-card relative h-11 w-11 shrink-0 rounded-xl hover:bg-white/10"
              onClick={() => {
                setCategory("All");
                setSearch("");
                setPage(1);
              }}
              aria-label={t("bidsPage.clearFilters")}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </div>

          {/* Category pills — glass chips, selected = emerald lens */}
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => changeCategory(value)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${category === value
                  ? "border-primary/60 bg-primary/90 text-primary-foreground shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "border-white/20 bg-white/10 text-foreground/75 backdrop-blur-md hover:bg-white/20 dark:border-white/15 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
                  }`}
              >
                {value === "All" ? t("bidsPage.all") : value}
              </button>
            ))}
          </div>
        </div>

        {/* ── List heading ── */}
        <div className="mb-3 flex items-center justify-between gap-3 pt-2">
          <div>
            <h3 className="text-base font-bold">
              {t("bidsPage.liveAuctions")}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("bidsPage.auctionsAvailable", {
                count: pagination?.total ?? 0,
              })}
            </p>
          </div>
        </div>

        {/* ── Loading skeletons ── */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        )}

        {/* ── Error state (glass) ── */}
        {isError && !isLoading && (
          <Card className="glass-surface glass-rim relative rounded-2xl border-0 bg-transparent">
            <CardContent className="flex flex-col items-center px-5 py-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15 text-destructive backdrop-blur-md">
                <RefreshCw className="h-5 w-5" />
              </div>
              <h3 className="font-bold">{t("bidsPage.unableToLoad")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("bidsPage.unableToLoadDescription")}
              </p>
              <Button
                onClick={() => refetch()}
                className="mt-4 rounded-xl"
                size="sm"
              >
                {t("bidsPage.tryAgain")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Empty state (glass) ── */}
        {!isLoading && !isError && auctions.length === 0 && (
          <Card className="glass-surface glass-rim relative rounded-2xl border-0 bg-transparent">
            <CardContent className="flex flex-col items-center px-5 py-10 text-center">
              <Package className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <h3 className="font-bold">{t("bidsPage.noAuctionsFound")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("bidsPage.noAuctionsDescription")}
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="glass-card mt-4 rounded-xl"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setPage(1);
                }}
              >
                {t("bidsPage.clearFilters")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Product grid ── */}
        {!isLoading && !isError && auctions.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            {auctions.map((auction) => {
              const item = auction.item;
              if (!item) return null;

              return (
                <Card
                  key={auction.id}
                  className="glass-surface glass-rim group relative flex flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-transparent py-0 shadow-none transition-transform hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  {/* Image area */}
                  <div className="relative h-[180px] overflow-hidden sm:h-[200px]">
                    <ProductImage
                      item={item}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Bottom fade for badge legibility */}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />

                    {/* Category badge — glass chip */}
                    {item.category && (
                      <Badge className="absolute left-3 top-3 rounded-full border border-white/25 bg-background/40 px-3 py-1 text-[10px] font-semibold text-foreground shadow-sm backdrop-blur-md hover:bg-background/40">
                        {item.category}
                      </Badge>
                    )}

                    {/* Condition badge — glass chip, tinted by condition */}
                    <Badge
                      variant="outline"
                      className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[10px] font-semibold shadow-sm backdrop-blur-md ${conditionStyles[item.condition]
                        }`}
                    >
                      {t(`bidsPage.condition.${item.condition}`)}
                    </Badge>

                    {/* Live pill — glass red */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-destructive/80 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg backdrop-blur-md">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                      {t("bidsPage.live")}
                    </div>
                  </div>

                  {/* Card body — sits on the glass surface */}
                  <CardContent className="relative flex flex-1 flex-col p-4">
                    <h3 className="truncate text-base font-bold tracking-tight text-foreground">
                      {item.title}
                    </h3>

                    <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-relaxed text-muted-foreground">
                      {item.description || t("bidsPage.discoverProduct")}
                    </p>

                    {/* Price / bids — glass divider */}
                    <div className="my-3 flex items-center justify-between border-y border-white/15 py-2.5 dark:border-white/10">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          {t("bidsPage.startingBid")}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-primary">
                          {formatAmount(
                            auction.starting_bid,
                            auction.currency
                          )}
                        </p>
                      </div>

                      <div className="h-8 w-px bg-white/15 dark:bg-white/10" />

                      <div className="min-w-0 text-right">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          {t("bidsPage.totalBids")}
                        </p>
                        <p className="mt-0.5 text-sm font-bold text-foreground">
                          {auction.total_bids.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* End date + countdown */}
                    <div className="mb-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-muted-foreground">
                          {t("bidsPage.auctionEnds")}
                        </span>
                        <span className="font-semibold text-foreground">
                          {formatDate(auction.ends_at)}
                        </span>
                      </div>
                      <CountdownTimer endsAt={auction.ends_at} />
                    </div>

                    {/* CTA — emerald lens */}
                    <div className="mt-auto pt-1">
                      <Button
                        className="h-10 w-full rounded-xl text-sm font-bold shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] active:scale-[0.98]"
                        onClick={() => handleViewProduct(auction.id)}
                      >
                        <Gavel className="mr-2 h-4 w-4" />
                        {t("bidsPage.viewAuction")}
                        <ArrowUpRight className="ml-auto h-4 w-4 opacity-70" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* ── Pagination ── */}
        {!isLoading && !isError && pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 dark:border-white/10">
            <Button
              variant="ghost"
              size="sm"
              className="glass-card rounded-xl"
              disabled={!pagination.hasPreviousPage || isFetching}
              onClick={() => {
                setPage((previous) => Math.max(1, previous - 1));
                scrollToTop();
              }}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              {t("bidsPage.previous")}
            </Button>

            <span className="text-xs font-medium text-muted-foreground">
              {t("bidsPage.pageOf", {
                page: pagination.page,
                totalPages: pagination.totalPages,
              })}
            </span>

            <Button
              variant="ghost"
              size="sm"
              className="glass-card rounded-xl"
              disabled={!pagination.hasNextPage || isFetching}
              onClick={() => {
                setPage((previous) => previous + 1);
                scrollToTop();
              }}
            >
              {t("bidsPage.next")}
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}