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
      <div className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[11px] font-semibold backdrop-blur-md text-red-400">
        <Clock className="h-3 w-3" />
        {t("bidsPage.auctionEnded")}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[11px] font-semibold backdrop-blur-md text-white">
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
  const [failed, setFailed] = useState(false);
  const image = getImage(item);

  if (!image || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-neutral-100 text-muted-foreground dark:bg-[#111] ${className}`}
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

function ProductSkeleton() {
  return (
    <div className={`${SURFACE} w-full overflow-hidden rounded-2xl`}>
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
    // Transparent root so LiquidBackground shows through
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
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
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
            className={`shrink-0 ${ICON_BUTTON}`}
            onClick={() => refetch()}
            disabled={isFetching}
            aria-label={t("bidsPage.refreshAuctions")}
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />
          </Button>
        </div>

        {/* ── Sticky search and categories ── */}
        <div className="sticky top-2 z-40 mb-3 rounded-2xl border border-black/[0.07] bg-white/85 p-3 shadow-lg shadow-black/5 backdrop-blur-2xl dark:border-white/[0.08] dark:bg-black/75 dark:shadow-black/50">
          <div className="mb-3 flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder={t("bidsPage.searchPlaceholder")}
                className="h-11 rounded-xl border-black/[0.08] bg-black/[0.03] pl-9 focus-visible:ring-emerald-500/50 dark:border-white/[0.08] dark:bg-white/[0.04]"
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
              className={`h-11 w-11 shrink-0 ${ICON_BUTTON} !rounded-xl`}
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
                  ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 shadow-[0_0_14px_rgba(16,185,129,0.35),inset_0_0_10px_rgba(16,185,129,0.15)] dark:border-emerald-400/60 dark:text-emerald-300"
                  : "border-black/[0.08] text-foreground/70 hover:bg-black/[0.04] dark:border-white/[0.08] dark:hover:bg-white/[0.06]"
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

        {/* ── Error state ── */}
        {isError && !isLoading && (
          <Card className={`${SURFACE} rounded-2xl ring-0`}>
            <CardContent className="flex flex-col items-center px-5 py-8 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                <RefreshCw className="h-5 w-5" />
              </div>
              <h3 className="font-bold">{t("bidsPage.unableToLoad")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("bidsPage.unableToLoadDescription")}
              </p>
              <Button
                onClick={() => refetch()}
                className={`mt-4 ${PRIMARY_BUTTON}`}
                size="sm"
              >
                {t("bidsPage.tryAgain")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Empty state ── */}
        {!isLoading && !isError && auctions.length === 0 && (
          <Card className={`${SURFACE} rounded-2xl ring-0`}>
            <CardContent className="flex flex-col items-center px-5 py-10 text-center">
              <Package className="mb-3 h-10 w-10 text-muted-foreground/50" />
              <h3 className="font-bold">{t("bidsPage.noAuctionsFound")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("bidsPage.noAuctionsDescription")}
              </p>
              <Button
                variant="ghost"
                size="sm"
                className={`mt-4 ${PRIMARY_BUTTON}`}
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
                  className={`${SURFACE} group flex flex-col gap-0 overflow-hidden rounded-2xl py-0 ring-0 transition duration-300 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_0_24px_rgba(16,185,129,0.18)] active:scale-[0.99] dark:hover:border-emerald-400/30`}
                >
                  <div className="relative h-[180px] overflow-hidden sm:h-[200px]">
                    <ProductImage
                      item={item}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase text-white">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                      {t("bidsPage.live")}
                    </div>

                    <Badge className="absolute right-3 top-3 rounded-full border-0 bg-black/70 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md hover:bg-black/70">
                      {t(`bidsPage.condition.${item.condition}`)}
                    </Badge>

                    <div className="absolute bottom-3 left-3">
                      <CountdownTimer endsAt={auction.ends_at} />
                    </div>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-4">
                    {item.category && (
                      <p className="mb-1 truncate text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {item.category}
                      </p>
                    )}
                    <h3 className="truncate text-base font-bold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 min-h-9 text-xs leading-relaxed text-muted-foreground">
                      {item.description || t("bidsPage.discoverProduct")}
                    </p>

                    <div className="mt-3 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                          {t("bidsPage.startingBid")}
                        </p>
                        <p className="text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-400">
                          {formatAmount(auction.starting_bid, auction.currency)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                          {t("bidsPage.totalBids")}
                        </p>
                        <p className="text-sm font-bold tabular-nums">
                          {auction.total_bids.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-black/[0.07] pt-3 text-[11px] dark:border-white/[0.08]">
                      <span className="text-muted-foreground">
                        {t("bidsPage.auctionEnds")}
                      </span>
                      <span className="font-semibold">
                        {formatDate(auction.ends_at)}
                      </span>
                    </div>

                    <Button
                      className={`mt-3 h-10 w-full gap-2 ${PRIMARY_BUTTON}`}
                      onClick={() => handleViewProduct(auction.id)}
                    >
                      <Gavel className="h-4 w-4" />
                      {t("bidsPage.viewAuction")}
                      <ArrowUpRight className="h-4 w-4 opacity-70" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* ── Pagination ── */}
        {!isLoading && !isError && pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between border-t border-black/[0.07] pt-4 dark:border-white/[0.08]">
            <Button
              variant="ghost"
              size="sm"
              className={`${PRIMARY_BUTTON} disabled:shadow-none`}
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
              className={`${PRIMARY_BUTTON} disabled:shadow-none`}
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