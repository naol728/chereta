/* eslint-disable */
// @ts-nocheck

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import {
    getAuctionItem,
    createPaymentOrder,
    getPendingPaymentOrder,
} from "@/api/auction";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import { toast } from "sonner";

import {
    ArrowLeft,
    ArrowRight,
    AlertCircle,
    ShieldCheck,
    Gavel,
    ImageOff,
    Info,
    Clock,
    TrendingUp,
    Users,
    Loader2,
    Lock,
} from "lucide-react";

import { LiquidBackground } from "@/components/LiquidBackground";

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
// HELPERS (unchanged)
// ============================================================
const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("en-ET", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(date));
};

const formatAmount = (amount: number, currency = "ETB") => {
    return (
        new Intl.NumberFormat("en-ET", { maximumFractionDigits: 2 }).format(
            amount
        ) + ` ${currency}`
    );
};

function getTimeRemaining(endTime: string) {
    const endTimestamp = new Date(endTime).getTime();
    if (!Number.isFinite(endTimestamp)) return null;
    const totalSeconds = Math.max(
        0,
        Math.ceil((endTimestamp - Date.now()) / 1000)
    );
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { total: totalSeconds * 1000, days, hours, minutes, seconds };
}

function CountdownTimer({ endsAt }: { endsAt: string }) {
    const { t } = useTranslation();
    const [timeLeft, setTimeLeft] = useState(() => getTimeRemaining(endsAt));

    useEffect(() => {
        const updateCountdown = () => setTimeLeft(getTimeRemaining(endsAt));
        updateCountdown();
        const timer = window.setInterval(updateCountdown, 1000);
        return () => window.clearInterval(timer);
    }, [endsAt]);

    if (!timeLeft) {
        return (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 py-3 text-xs font-bold text-red-600 dark:text-red-400">
                <Clock className="h-4 w-4" />
                {t("bidDetail.invalidEndDate")}
            </div>
        );
    }

    if (timeLeft.total <= 0) {
        return (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 py-3 text-xs font-bold text-red-600 dark:text-red-400">
                <Clock className="h-4 w-4" />
                {t("bidDetail.auctionEnded") || "Auction Ended"}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 py-3.5 shadow-[0_0_18px_rgba(16,185,129,0.22),inset_0_0_14px_rgba(16,185,129,0.10)]">
            <Clock className="h-4 w-4 text-emerald-700 dark:text-emerald-300" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("bidDetail.endsIn")}
            </span>
            <span className="text-xl font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {timeLeft.days > 0 && `${timeLeft.days}d `}
                {String(timeLeft.hours).padStart(2, "0")}:
                {String(timeLeft.minutes).padStart(2, "0")}:
                {String(timeLeft.seconds).padStart(2, "0")}
            </span>
        </div>
    );
}

// ============================================================
// COMPONENT
// ============================================================
export default function Bid() {
    const { t } = useTranslation();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [bidAmount, setBidAmount] = useState("");
    const [selectedImage, setSelectedImage] = useState(0);

    // ── FETCH AUCTION ──
    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ["auctionItem", id],
        queryFn: () => getAuctionItem({ id }),
        enabled: Boolean(id),
        staleTime: 30_000,
        retry: 1,
    });

    const auction = data?.data?.auction;
    const item = auction?.item;

    const isAuctionEnded = auction?.ends_at
        ? new Date(auction.ends_at).getTime() < Date.now()
        : false;

    // ── FETCH PENDING ORDER ──
    const { data: pendingOrderResponse, isLoading: checkingPayment } =
        useQuery({
            queryKey: ["pending-payment-order", id],
            queryFn: () => getPendingPaymentOrder({ id }),
            enabled: Boolean(id) && Boolean(auction),
            staleTime: 0,
            retry: 1,
        });

    const pendingOrder = pendingOrderResponse?.data ?? null;

    const hasPendingOrder =
        pendingOrder &&
        ["awaiting_payment", "submitted", "verifying"].includes(
            pendingOrder.status
        ) &&
        new Date(pendingOrder.expires_at).getTime() > Date.now();

    useEffect(() => {
        if (!checkingPayment && hasPendingOrder && pendingOrder?.id) {
            navigate(`/payment/${pendingOrder.auction_id}`, { replace: true });
        }
    }, [checkingPayment, hasPendingOrder, pendingOrder, navigate]);

    // ── VALIDATION ──
    const amount = Number(bidAmount);
    const isValidAmount =
        bidAmount.trim() !== "" && Number.isFinite(amount) && amount >= 1;

    // ── IMAGES ──
    const images = item?.images?.length
        ? item.images
        : item?.image_url
            ? [item.image_url]
            : [];
    const currentImage = images[selectedImage] ?? images[0];

    // ── CREATE PAYMENT ORDER ──
    const paymentMutation = useMutation({
        mutationFn: () => createPaymentOrder({ id: auction.id }, amount),
        onSuccess: (response) => {
            const auction_id = response?.data?.auction_id;
            if (!auction_id) {
                toast.error(t("bidDetail.paymentOrderIdMissing"));
                return;
            }
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
                "success"
            );
            navigate(`/payment/${auction_id}`, { replace: true });
        },
        onError: (error: any) => {
            toast.error(
                error?.response?.data?.message ||
                t("bidDetail.failedToCreatePayment")
            );
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
                "error"
            );
        },
    });

    const handleContinue = () => {
        if (
            !auction ||
            !isValidAmount ||
            paymentMutation.isPending ||
            isAuctionEnded
        )
            return;
        window.Telegram?.WebApp?.HapticFeedback?.impactOccurred("light");
        paymentMutation.mutate();
    };

    // ── LOADING ──
    if (isLoading) {
        return (
            <div className="relative isolate w-full p-4">
                {/* Local LiquidBackground so the page has its own
                    dark/light backdrop even without MainLayout. */}
                <LiquidBackground />
                <div className="mx-auto max-w-lg space-y-4">
                    <div className="h-8 w-32 animate-pulse rounded-2xl bg-muted" />
                    <div className="aspect-square animate-pulse rounded-2xl bg-muted" />
                    <div className="h-6 w-3/4 animate-pulse rounded bg-muted/40" />
                    <div className="h-20 animate-pulse rounded-2xl bg-muted" />
                    <div className="h-12 animate-pulse rounded-2xl bg-muted" />
                </div>
            </div>
        );
    }

    // ── ERROR ──
    if (!id || isError || !auction || !item) {
        return (
            <div className="relative isolate w-full px-4 py-12">
                <LiquidBackground />
                <div className="mx-auto flex max-w-sm flex-col items-center text-center">
                    <div className={`${SURFACE} mb-4 flex h-16 w-16 items-center justify-center rounded-full`}>
                        <AlertCircle className="h-8 w-8 text-destructive" />
                    </div>
                    <h2 className="text-xl font-bold">
                        {id
                            ? t("bidDetail.auctionNotFound")
                            : t("bidDetail.invalidAuction")}
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {id
                            ? t("bidDetail.auctionNotFoundDescription")
                            : t("bidDetail.missingAuctionId")}
                    </p>
                    {isError && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            {error instanceof Error
                                ? error.message
                                : t("bidDetail.somethingWentWrong")}
                        </p>
                    )}
                    <div className="mt-6 flex w-full gap-2">
                        <Button
                            variant="ghost"
                            className="flex-1 rounded-xl border border-black/[0.08] dark:border-white/[0.08]"
                            onClick={() => navigate(-1)}
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t("bidDetail.goBack")}
                        </Button>
                        {id && (
                            <Button
                                className={`flex-1 ${PRIMARY_BUTTON}`}
                                onClick={() => refetch()}
                            >
                                {t("bidDetail.tryAgain")}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ============================================================
    // MAIN UI
    // ============================================================
    return (
        <div className="relative isolate w-full overscroll-y-contain pb-24">
            {/* Local LiquidBackground — same component as MainLayout,
                so the dark/light backdrop + emerald/teal glows render
                behind the glass surfaces. `isolate` traps the -z-10
                layer inside this page. */}
            <LiquidBackground />

            <div className="mx-auto max-w-lg">
                {/* ── STICKY HEADER ── */}
                <header className="sticky top-2 z-20 mx-4 flex items-center gap-3 rounded-2xl border border-black/[0.07] bg-white/85 px-3 py-2.5 backdrop-blur-2xl dark:border-white/[0.08] dark:bg-black/75">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={`shrink-0 ${ICON_BUTTON}`}
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-sm font-bold">
                            {isAuctionEnded
                                ? "Auction Ended"
                                : t("bidDetail.placeYourBid")}
                        </h1>
                        <p className="text-[10px] text-muted-foreground">
                            {isAuctionEnded
                                ? "This auction is no longer accepting bids."
                                : t("bidDetail.lowestUniqueWins")}
                        </p>
                    </div>
                    <Badge className="rounded-full border border-emerald-500/30 bg-emerald-500/10 text-[10px] font-bold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300">
                        {auction.currency}
                    </Badge>
                </header>

                <main className="space-y-4 p-4">
                    {/* ── IMAGE GALLERY ── */}
                    <div className="space-y-3">
                        <div className={`${SURFACE} relative aspect-square overflow-hidden rounded-3xl`}>
                            {currentImage ? (
                                <img
                                    src={currentImage}
                                    alt={item.title}
                                    className={`h-full w-full object-cover ${isAuctionEnded
                                        ? "opacity-70 grayscale"
                                        : ""
                                        }`}
                                />
                            ) : (
                                <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                                    <ImageOff className="h-10 w-10" />
                                    <span className="text-sm">
                                        {t("bidDetail.noImageAvailable")}
                                    </span>
                                </div>
                            )}

                            {/* Category badge — glass chip (flips) */}
                            <Badge className="absolute left-3 top-3 rounded-full border-0 bg-black/70 text-[10px] font-semibold text-white backdrop-blur-md hover:bg-black/70">
                                {item.category || t("bidDetail.general")}
                            </Badge>

                            {/* Live / Closed pill */}
                            {isAuctionEnded ? (
                                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                                    <Lock className="h-3 w-3" />
                                    CLOSED
                                </div>
                            ) : (
                                <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase text-white">
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                                    {t("bidDetail.live")}
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {images.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                {images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        onClick={() => setSelectedImage(index)}
                                        className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${selectedImage === index
                                            ? "border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.55)]"
                                            : "border-black/[0.08] opacity-60 hover:opacity-100 dark:border-white/[0.08]"
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${item.title} ${index + 1}`}
                                            className="h-full w-full object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ── STAT GRID  ── */}
                    <div className="grid grid-cols-3 gap-2">
                        <div className={`${SURFACE} flex flex-col items-center justify-center rounded-2xl px-2 py-3 text-center`}>
                            <TrendingUp className="mb-1 h-4 w-4 text-emerald-500" />
                            <span className="text-[10px] text-muted-foreground">
                                {t("bidDetail.startBid")}
                            </span>
                            <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                                {formatAmount(
                                    auction.starting_bid,
                                    auction.currency
                                )}
                            </span>
                        </div>

                        <div className={`${SURFACE} flex flex-col items-center justify-center rounded-2xl px-2 py-3 text-center`}>
                            <Users className="mb-1 h-4 w-4 text-blue-500 dark:text-blue-400" />
                            <span className="text-[10px] text-muted-foreground">
                                {t("bidDetail.totalBids")}
                            </span>
                            <span className="text-xs font-bold">
                                {auction.total_bids}
                            </span>
                        </div>

                        <div className={`${SURFACE} flex flex-col items-center justify-center rounded-2xl px-2 py-3 text-center`}>
                            <Clock className="mb-1 h-4 w-4 text-destructive" />
                            <span className="text-[10px] text-muted-foreground">
                                {t("bidDetail.endsAt")}
                            </span>
                            <span className="text-[11px] font-bold">
                                {formatDate(auction.ends_at).split(",")[0]}
                            </span>
                        </div>
                    </div>

                    {/* ── LIVE COUNTDOWN ── */}
                    <CountdownTimer endsAt={auction.ends_at} />

                    {/* ── PRODUCT DETAILS ── */}
                    <section className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                            <h2 className="text-xl font-extrabold leading-tight tracking-tight">
                                {item.title}
                            </h2>
                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-full border-emerald-500/30 bg-emerald-500/15 text-[10px] capitalize text-emerald-700 backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300"
                            >
                                {t(`bidDetail.condition.${item.condition}`)}
                            </Badge>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            {item.description || t("bidDetail.noDescription")}
                        </p>
                    </section>

                    <div className="h-px w-full bg-black/[0.07] dark:bg-white/[0.08]" />

                    {/* ── HOW IT WORKS ── */}
                    <Card className={`${SURFACE} rounded-2xl py-0 ring-0`}>
                        <CardContent className="flex items-start gap-3 p-3">
                            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                                <Gavel className="h-4 w-4" />
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold">
                                    {t("bidDetail.howBiddingWorks")}
                                </h3>
                                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                                    {t("bidDetail.howBiddingWorksDescription")}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* ── ENDED / REDIRECTING / ACTIVE ── */}
                    {isAuctionEnded ? (
                        <Card className={`${SURFACE} rounded-2xl ring-0`}>
                            <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-500">
                                    <Lock className="h-6 w-6" />
                                </div>
                                <h3 className="text-base font-bold text-foreground">
                                    This Auction Has Ended
                                </h3>
                                <p className="mt-1 max-w-[250px] text-xs text-muted-foreground">
                                    Bidding is closed for this item. The winner
                                    will be determined based on the lowest
                                    unique bid.
                                </p>
                            </CardContent>
                        </Card>
                    ) : checkingPayment || hasPendingOrder ? (
                        <div className="flex flex-col items-center justify-center space-y-3 py-10">
                            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                            <p className="text-center text-sm text-muted-foreground">
                                {t("bidDetail.unfinishedBid")}
                                <br />
                                {t("bidDetail.redirectingToPayment")}
                            </p>
                        </div>
                    ) : (
                        <>
                            <section className="space-y-3">
                                <div>
                                    <h3 className="text-sm font-bold">
                                        {t("bidDetail.enterBidAmount")}
                                    </h3>
                                </div>

                                <div className="relative">
                                    <Input
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        inputMode="decimal"
                                        placeholder={t(
                                            "bidDetail.enterAmount"
                                        )}
                                        value={bidAmount}
                                        onChange={(e) =>
                                            setBidAmount(e.target.value)
                                        }
                                        className="h-14 rounded-2xl border-black/[0.08] bg-white pr-14 text-xl font-bold focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30 focus-visible:shadow-[0_0_18px_rgba(16,185,129,0.30)] dark:border-white/[0.10] dark:bg-[#0a0a0a]"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                                        {auction.currency}
                                    </span>
                                </div>

                                {bidAmount && !isValidAmount && (
                                    <p className="flex items-center gap-1 text-xs text-destructive">
                                        <AlertCircle className="h-3.5 w-3.5" />
                                        {t("bidDetail.invalidAmount")}
                                    </p>
                                )}

                                {/* Info note */}
                                <div className="flex items-start gap-2 rounded-xl border border-black/[0.07] bg-black/[0.02] p-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                                        {t("bidDetail.sameBidOnce")}
                                    </p>
                                </div>
                            </section>

                            {isValidAmount && (
                                <Card className={`${SURFACE} rounded-2xl py-0 ring-0`}>
                                    <CardContent className="space-y-2 p-3">
                                        <h3 className="text-sm font-semibold">
                                            {t("bidDetail.bidSummary")}
                                        </h3>
                                        <div className="flex justify-between text-xs">
                                            <span className="text-muted-foreground">
                                                {t("bidDetail.item")}
                                            </span>
                                            <span className="max-w-[60%] truncate font-medium">
                                                {item.title}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-xs">
                                            <span className="text-muted-foreground">
                                                {t("bidDetail.yourBid")}
                                            </span>
                                            <span className="font-bold">
                                                {formatAmount(
                                                    amount,
                                                    auction.currency
                                                )}
                                            </span>
                                        </div>
                                        <div className="my-1 h-px w-full bg-black/[0.07] dark:bg-white/[0.08]" />
                                        <div className="flex justify-between">
                                            <span className="text-xs font-semibold">
                                                {t("bidDetail.paymentAmount")}
                                            </span>
                                            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                                                {formatAmount(
                                                    auction.participation_fee ||
                                                    0,
                                                    auction.currency
                                                )}
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </>
                    )}

                    <div className="flex items-center justify-center gap-1.5 pb-4 text-[10px] text-muted-foreground">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                        {t("bidDetail.securePayment")}
                    </div>
                </main>

                {/* ── STICKY SUBMIT ── */}
                {!checkingPayment && !hasPendingOrder && !isAuctionEnded && (
                    <div className="fixed inset-x-0 bottom-0 z-30 p-3">
                        <div className="mx-auto max-w-lg rounded-2xl border border-black/[0.07] bg-white/85 p-3 backdrop-blur-2xl dark:border-white/[0.08] dark:bg-black/80">
                            <Button
                                className={`h-12 w-full text-sm ${PRIMARY_BUTTON} disabled:shadow-none`}
                                disabled={
                                    !isValidAmount ||
                                    paymentMutation.isPending
                                }
                                onClick={handleContinue}
                            >
                                {paymentMutation.isPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {t(
                                            "bidDetail.creatingPaymentOrder"
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {t("bidDetail.continueToPayment")}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}