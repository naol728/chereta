/* eslint-disable */
// @ts-nocheck
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import {
    getPendingPaymentOrder,
    submitPaymentTransaction,
    deletePaymentOrder,
} from "@/api/auction";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert";

import {
    ArrowLeft,
    Clock,
    Users,
    Copy,
    CheckCircle2,
    Loader2,
    ShieldCheck,
    AlertCircle,
    Trash2,
    Timer,
    Hourglass,
    Ticket,
    CreditCard,
    Gift,
} from "lucide-react";

import { LiquidBackground } from "@/components/LiquidBackground";

// ============================================================
// TYPES
// ============================================================
type PaymentOption = "telebirr" | "ticket";

// ============================================================
// HELPERS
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

// Glass-tinted status badges
const getStatusColor = (status: string) => {
    switch (status) {
        case "awaiting_payment":
            return "border-amber-500/30 bg-amber-500/15 text-amber-700 backdrop-blur-md dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300";
        case "verifying":
        case "submitted":
            return "border-blue-500/30 bg-blue-500/15 text-blue-700 backdrop-blur-md dark:border-blue-400/30 dark:bg-blue-400/15 dark:text-blue-300";
        case "paid":
            return "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300";
        default:
            return "glass-chip text-foreground/75";
    }
};

const formatStatusLabel = (status: string) => {
    return status.replace(/_/g, " ").toUpperCase();
};

// ============================================================
// SKELETON (glass)
// ============================================================
function PaymentPageSkeleton() {
    return (
        <div className="relative isolate w-full pb-24">
            {/* Local LiquidBackground so the skeleton has the same
                dark/light backdrop as the real page. */}
            <LiquidBackground />

            <div className="mx-auto max-w-lg">
                {/* Sticky header skeleton */}
                <header className="glass-surface glass-rim sticky top-2 z-20 mx-4 flex flex-col rounded-2xl">
                    <div className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-muted/40" />
                            <div className="space-y-1.5">
                                <Skeleton className="h-3.5 w-28 bg-muted/40" />
                                <Skeleton className="h-2.5 w-16 bg-muted/35" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-5 w-20 rounded-full bg-muted/40" />
                            <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-muted/40" />
                        </div>
                    </div>
                    <Skeleton className="h-6 w-full rounded-none bg-muted/35" />
                </header>

                <main className="space-y-4 p-4">
                    {/* Auction summary skeleton */}
                    <Card className="glass-surface glass-rim relative overflow-hidden rounded-2xl border-0 bg-transparent shadow-none">
                        <div className="glass-divider h-px w-full" />
                        <div className="flex items-center gap-3 p-3">
                            <Skeleton className="h-16 w-16 shrink-0 rounded-xl bg-muted/40" />
                            <div className="flex flex-1 flex-col gap-2">
                                <Skeleton className="h-3.5 w-3/4 bg-muted/40" />
                                <Skeleton className="h-2.5 w-1/2 bg-muted/35" />
                                <Skeleton className="h-3.5 w-2/5 bg-muted/40" />
                            </div>
                        </div>
                        <div className="glass-divider h-px w-full" />
                        <div className="flex items-center justify-between p-3">
                            <Skeleton className="h-3 w-24 bg-muted/35" />
                            <Skeleton className="h-3 w-24 bg-muted/35" />
                        </div>
                    </Card>

                    {/* Method selector skeleton */}
                    <div className="space-y-3">
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-40 bg-muted/40" />
                            <Skeleton className="h-3 w-56 bg-muted/35" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <Skeleton className="h-28 rounded-xl bg-muted/40" />
                            <Skeleton className="h-28 rounded-xl bg-muted/40" />
                        </div>
                    </div>

                    <div className="glass-divider h-px w-full" />

                    {/* Telebirr section skeleton */}
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-36 bg-muted/40 px-1" />
                        <Card className="glass-surface glass-rim relative rounded-2xl border-0 bg-transparent shadow-none">
                            <CardContent className="space-y-4 p-4">
                                <div className="flex items-center justify-between">
                                    <Skeleton className="h-5 w-20 rounded-full bg-muted/40" />
                                    <Skeleton className="h-3 w-28 bg-muted/35" />
                                </div>
                                <Skeleton className="h-16 w-full rounded-xl bg-muted/40" />
                                <div className="space-y-3">
                                    <div className="glass-divider h-px w-full" />
                                    <div className="flex items-center justify-between pb-2">
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-2.5 w-20 bg-muted/35" />
                                            <Skeleton className="h-3 w-32 bg-muted/40" />
                                        </div>
                                    </div>
                                    <div className="glass-divider h-px w-full" />
                                    <div className="flex items-center justify-between pb-2">
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-2.5 w-24 bg-muted/35" />
                                            <Skeleton className="h-4 w-36 bg-muted/40" />
                                        </div>
                                        <Skeleton className="h-8 w-8 rounded-full bg-muted/40" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <Skeleton className="h-4 w-44 bg-muted/40" />
                                <Skeleton className="h-3 w-52 bg-muted/35" />
                            </div>
                            <Skeleton className="h-12 w-full rounded-md bg-muted/40" />
                        </div>

                        <div className="flex items-center justify-center gap-1.5 pt-2">
                            <Skeleton className="h-3.5 w-3.5 rounded-full bg-muted/40" />
                            <Skeleton className="h-2.5 w-44 bg-muted/35" />
                        </div>
                    </div>
                </main>

                {/* Sticky submit skeleton */}
                <div className="fixed inset-x-0 bottom-0 z-30 p-3">
                    <div className="mx-auto max-w-lg">
                        <Skeleton className="glass-surface glass-rim h-11 w-full rounded-2xl bg-muted/40" />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function PaymentPage() {
    const { t } = useTranslation();
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();

    const [paymentOption, setPaymentOption] =
        useState<PaymentOption>("telebirr");
    const [transactionId, setTransactionId] = useState("");
    const [ticketCode, setTicketCode] = useState("");
    const [timeLeft, setTimeLeft] = useState<number>(0);
    const [minLoadingDone, setMinLoadingDone] = useState(false);

    // ── FETCH ──
    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["pending-payment-order", orderId],
        queryFn: () => getPendingPaymentOrder({ id: orderId }),
        enabled: Boolean(orderId),
        refetchInterval: 30000,
    });

    const order = data?.data;
    const auction = order?.auction;
    const item = auction?.item;
    const paymentMethod = order?.payment_method;
    const amountToPay = auction?.participation_fee || order?.bid_amount;
    const currency = order?.currency || "ETB";
    const isPaymentExpired =
        timeLeft <= 0 && order?.status === "awaiting_payment";

    // ── min loading gate ──
    useEffect(() => {
        const timer = setTimeout(() => setMinLoadingDone(true), 2000);
        return () => clearTimeout(timer);
    }, []);

    // ── countdown ──
    useEffect(() => {
        if (!order?.expires_at) return;
        const calculateTimeLeft = () => {
            const difference =
                new Date(order.expires_at).getTime() - Date.now();
            return Math.max(0, Math.floor(difference / 1000));
        };
        setTimeLeft(calculateTimeLeft());
        const timer = setInterval(() => {
            const remaining = calculateTimeLeft();
            setTimeLeft(remaining);
            if (remaining <= 0) clearInterval(timer);
        }, 1000);
        return () => clearInterval(timer);
    }, [order?.expires_at]);

    const formatCountdown = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, "0")}:${s
            .toString()
            .padStart(2, "0")}`;
    };

    // ── mutations ──
    const submitMutation = useMutation({
        mutationFn: () => {
            if (paymentOption === "ticket") {
                return submitPaymentTransaction({
                    id: orderId,
                    ticket_code: ticketCode.trim().toUpperCase(),
                    bid_amount: Number(order?.bid_amount),
                });
            }
            return submitPaymentTransaction({
                id: orderId,
                transaction_reference: transactionId.trim().toUpperCase(),
            });
        },
        onSuccess: (response) => {
            toast.success(
                response?.message ||
                (paymentOption === "ticket"
                    ? t("payment.ticketBidSuccess")
                    : t("payment.paymentBidSuccess"))
            );
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
                "success"
            );
            setTimeout(() => navigate("/my-bids"), 2000);
        },
        onError: (error: any) => {
            const message =
                error?.response?.data?.message ||
                error?.message ||
                t("payment.failedToSubmit");
            toast.error(message);
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
                "error"
            );
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => deletePaymentOrder({ id: orderId }),
        onSuccess: () => {
            toast.success(t("payment.orderDeletedSuccess"));
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
                "success"
            );
            refetch();
            navigate(-1);
        },
        onError: (error: any) => {
            toast.error(
                error?.response?.data?.message || t("payment.failedToDelete")
            );
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred(
                "error"
            );
        },
    });

    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            toast.success(t("payment.copiedToClipboard"));
        } catch {
            toast.error(t("payment.unableToCopy"));
        }
    };

    const handleSubmit = () => {
        if (paymentOption === "telebirr") {
            if (isPaymentExpired) {
                toast.error(t("payment.expiredError"));
                return;
            }
            if (!/^[A-Z0-9]{8,20}$/.test(transactionId.trim().toUpperCase())) {
                toast.error(t("payment.invalidTransactionId"));
                return;
            }
        }
        if (paymentOption === "ticket") {
            const normalizedTicket = ticketCode.trim().toUpperCase();
            if (!/^(CH|EB)-[A-Z0-9]{8}$/.test(normalizedTicket)) {
                toast.error(t("payment.invalidTicketCode"));
                return;
            }
            if (
                !Number.isFinite(Number(order?.bid_amount)) ||
                Number(order?.bid_amount) < 1
            ) {
                toast.error(t("payment.invalidBidAmount"));
                return;
            }
        }
        submitMutation.mutate();
    };

    const handleDelete = () => {
        if (window.confirm(t("payment.confirmDelete"))) {
            deleteMutation.mutate();
        }
    };

    // ── loading ──
    if (!minLoadingDone || isLoading) {
        return <PaymentPageSkeleton />;
    }

    // ── error ──
    if (isError || !order || !item || !auction) {
        return (
            <div className="relative isolate flex w-full flex-col items-center px-4 py-12 text-center">
                <LiquidBackground />
                <AlertCircle className="mb-3 h-10 w-10 text-destructive" />
                <h2 className="text-lg font-bold">
                    {t("payment.invalidPaymentOrder")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("payment.invalidPaymentOrderDescription")}
                </p>
                <Button
                    variant="ghost"
                    className="glass-card mt-6 rounded-xl"
                    onClick={() => navigate(-1)}
                >
                    {t("payment.goBack")}
                </Button>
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
                behind the glass surfaces on this route too. */}
            <LiquidBackground />

            <div className="mx-auto max-w-lg">
                {/* ── STICKY HEADER ── */}
                <header className="glass-surface glass-rim sticky top-2 z-20 mx-4 flex flex-col rounded-2xl">
                    <div className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0 rounded-full hover:bg-[var(--lq-chip-hover)]"
                                onClick={() => navigate(-1)}
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Button>

                            <div className="min-w-0 flex-1">
                                <h1 className="text-sm font-bold">
                                    {t("payment.completePayment")}
                                </h1>
                                <p className="text-[10px] text-muted-foreground">
                                    {t("payment.stepOf", { step: 2, total: 2 })}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Status badge — glass tinted */}
                            <Badge
                                variant="outline"
                                className={`px-2 py-0.5 text-[9px] font-bold ${getStatusColor(
                                    order.status
                                )}`}
                            >
                                {formatStatusLabel(order.status)}
                            </Badge>

                            {/* Delete — glass red chip */}
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 shrink-0 rounded-full border border-destructive/30 bg-destructive/15 text-destructive backdrop-blur-md hover:bg-destructive/25 hover:text-destructive dark:border-destructive/40 dark:bg-destructive/20"
                                onClick={handleDelete}
                                disabled={
                                    deleteMutation.isPending ||
                                    submitMutation.isPending
                                }
                                aria-label="Delete order"
                            >
                                {deleteMutation.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Trash2 className="h-4 w-4" />
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Countdown ribbon — glass tinted */}
                    {paymentOption === "telebirr" && (
                        <>
                            {!isPaymentExpired ? (
                                <div className="flex items-center justify-center gap-2 rounded-b-2xl border-t border-[var(--lq-divider)] bg-emerald-500/15 px-4 py-1.5 text-[11px] font-semibold text-emerald-700 backdrop-blur-md dark:text-emerald-300">
                                    <Timer className="h-3.5 w-3.5" />
                                    <span>{t("payment.timeRemainingToPay")}</span>
                                    <span className="text-xs font-bold tabular-nums tracking-wider">
                                        {formatCountdown(timeLeft)}
                                    </span>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2 rounded-b-2xl border-t border-[var(--lq-divider)] bg-destructive/15 px-4 py-1.5 text-[11px] font-semibold text-destructive backdrop-blur-md">
                                    <Hourglass className="h-3.5 w-3.5" />
                                    <span>{t("payment.orderExpired")}</span>
                                </div>
                            )}
                        </>
                    )}

                    {paymentOption === "ticket" && (
                        <div className="flex items-center justify-center gap-2 rounded-b-2xl border-t border-[var(--lq-divider)] bg-emerald-500/15 px-4 py-1.5 text-[11px] font-semibold text-emerald-700 backdrop-blur-md dark:text-emerald-300">
                            <Gift className="h-3.5 w-3.5" />
                            <span>{t("payment.ticketFreeBidMessage")}</span>
                        </div>
                    )}
                </header>

                <main className="space-y-4 p-4">
                    {/* ── EXPIRED ALERT ── */}
                    {paymentOption === "telebirr" && isPaymentExpired && (
                        <Alert
                            variant="destructive"
                            className="glass-surface glass-rim relative rounded-xl border-0 bg-transparent"
                        >
                            <AlertCircle className="h-4 w-4 text-destructive" />
                            <AlertTitle className="text-sm font-bold">
                                {t("payment.paymentExpired")}
                            </AlertTitle>
                            <AlertDescription className="text-xs">
                                {t("payment.paymentExpiredMessage")}
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* ── AUCTION SUMMARY ── */}
                    <Card className="glass-surface glass-rim relative overflow-hidden rounded-2xl border-0 bg-transparent shadow-none">
                        <div className="flex items-center gap-3 p-3">
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--lq-chip-border)] bg-muted/60 backdrop-blur-md">
                                <img
                                    src={item.image_url || item.images?.[0]}
                                    alt={item.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                            <div className="flex min-w-0 flex-col">
                                <h2 className="truncate text-sm font-bold">
                                    {item.title}
                                </h2>
                                <p className="text-[11px] capitalize text-muted-foreground">
                                    {item.category} • {item.condition}
                                </p>
                                <p className="mt-1 text-sm font-extrabold text-primary">
                                    {t("payment.yourBid")}{" "}
                                    {formatAmount(order.bid_amount, currency)}
                                </p>
                            </div>
                        </div>

                        <div className="glass-divider h-px w-full" />

                        <div className="flex items-center justify-between p-3 text-[11px] text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <Users className="h-3.5 w-3.5" />
                                <span>
                                    {t("payment.totalBidsCount", {
                                        count: auction.total_bids,
                                    })}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5" />
                                <span>
                                    {t("payment.endsLabel", {
                                        date: formatDate(auction.ends_at),
                                    })}
                                </span>
                            </div>
                        </div>
                    </Card>

                    {/* ── PAYMENT METHOD SELECTOR ── */}
                    <div className="space-y-3">
                        <div>
                            <h3 className="text-sm font-bold">
                                {t("payment.choosePaymentMethod")}
                            </h3>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                {t("payment.choosePaymentMethodDescription")}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            {/* TELEBIRR OPTION */}
                            <button
                                type="button"
                                onClick={() => setPaymentOption("telebirr")}
                                disabled={submitMutation.isPending}
                                className={`relative rounded-2xl border p-3 text-left transition-all ${paymentOption === "telebirr"
                                        ? "glass-surface glass-rim border-0 ring-1 ring-primary/60"
                                        : "glass-card glass-rim border-0 hover:bg-[var(--lq-chip-hover)]"
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <CreditCard
                                        className={`h-5 w-5 ${paymentOption === "telebirr"
                                                ? "text-primary"
                                                : "text-muted-foreground"
                                            }`}
                                    />
                                    {paymentOption === "telebirr" && (
                                        <CheckCircle2 className="h-4 w-4 text-primary" />
                                    )}
                                </div>
                                <p className="mt-3 text-xs font-bold">
                                    {t("payment.payWithTelebirr")}
                                </p>
                                <p className="mt-1 text-[10px] text-muted-foreground">
                                    {t("payment.verifyTransaction")}
                                </p>
                            </button>

                            {/* TICKET OPTION */}
                            <button
                                type="button"
                                onClick={() => setPaymentOption("ticket")}
                                disabled={submitMutation.isPending}
                                className={`relative rounded-2xl border p-3 text-left transition-all ${paymentOption === "ticket"
                                        ? "glass-surface glass-rim border-0 ring-1 ring-emerald-500/60"
                                        : "glass-card glass-rim border-0 hover:bg-[var(--lq-chip-hover)]"
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <Ticket
                                        className={`h-5 w-5 ${paymentOption === "ticket"
                                                ? "text-emerald-600 dark:text-emerald-400"
                                                : "text-muted-foreground"
                                            }`}
                                    />
                                    {paymentOption === "ticket" && (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    )}
                                </div>
                                <p className="mt-3 text-xs font-bold">
                                    {t("payment.haveTicket")}
                                </p>
                                <p className="mt-1 text-[10px] text-muted-foreground">
                                    {t("payment.placeOneFreeBid")}
                                </p>
                            </button>
                        </div>
                    </div>

                    <div className="glass-divider h-px w-full" />

                    {/* ── TELEBIRR SECTION ── */}
                    {paymentOption === "telebirr" && (
                        <div className="space-y-4">
                            {/* PAYMENT INSTRUCTIONS */}
                            <div className="space-y-2">
                                <h3 className="px-1 text-sm font-bold">
                                    {t("payment.paymentInstructions")}
                                </h3>

                                <Card className="glass-card glass-rim relative rounded-2xl border-0 bg-transparent shadow-none">
                                    <CardContent className="space-y-4 p-4">
                                        <div className="flex items-center justify-between">
                                            <Badge
                                                variant="outline"
                                                className="border-emerald-500/30 bg-emerald-500/15 capitalize text-emerald-700 backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300"
                                            >
                                                {paymentMethod?.provider}
                                            </Badge>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                                {t("payment.transferExactly")}
                                            </span>
                                        </div>

                                        {/* Amount box — glass chip */}
                                        <div className="glass-chip flex items-center justify-between rounded-xl p-3">
                                            <div>
                                                <p className="mb-0.5 text-[10px] text-muted-foreground">
                                                    {t("payment.amountToPay")}
                                                </p>
                                                <p className="text-lg font-extrabold text-foreground">
                                                    {formatAmount(
                                                        amountToPay,
                                                        currency
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-3 pt-1">
                                            <div className="flex items-center justify-between pb-2">
                                                <div>
                                                    <p className="mb-0.5 text-[10px] text-muted-foreground">
                                                        {t("payment.accountName")}
                                                    </p>
                                                    <p className="text-xs font-semibold">
                                                        {paymentMethod?.account_name}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="glass-divider h-px w-full" />

                                            <div className="flex items-center justify-between pb-2">
                                                <div>
                                                    <p className="mb-0.5 text-[10px] text-muted-foreground">
                                                        {t("payment.accountNumber")}
                                                    </p>
                                                    <p className="text-sm font-bold tracking-wider">
                                                        {paymentMethod?.account_number}
                                                    </p>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-lg text-primary hover:bg-[var(--lq-chip-hover)]"
                                                    onClick={() =>
                                                        handleCopy(
                                                            paymentMethod?.account_number
                                                        )
                                                    }
                                                >
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        {paymentMethod?.instructions && (
                                            <p className="glass-chip rounded-lg p-2 text-[10px] leading-relaxed text-muted-foreground">
                                                <span className="font-bold text-foreground">
                                                    {t("payment.note")}
                                                </span>{" "}
                                                {paymentMethod.instructions}
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* TRANSACTION ID INPUT */}
                            <div className="space-y-3">
                                <div>
                                    <h3 className="text-sm font-bold">
                                        {t("payment.enterTransactionId")}
                                    </h3>
                                    <p className="text-[11px] text-muted-foreground">
                                        {t("payment.transactionIdDescription", {
                                            provider: paymentMethod?.provider,
                                        })}
                                    </p>
                                </div>

                                <Input
                                    placeholder={t(
                                        "payment.transactionIdPlaceholder"
                                    )}
                                    value={transactionId}
                                    onChange={(e) =>
                                        setTransactionId(e.target.value)
                                    }
                                    className="glass-input h-12 rounded-xl text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:ring-primary/40"
                                    disabled={
                                        paymentOption !== "telebirr" ||
                                        isPaymentExpired ||
                                        submitMutation.isPending
                                    }
                                />
                            </div>

                            <div className="flex items-center justify-center gap-1.5 pt-2 text-[10px] text-muted-foreground">
                                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                                {t("payment.paymentVerifiedAutomatically")}
                            </div>
                        </div>
                    )}

                    {/* ── TICKET SECTION ── */}
                    {paymentOption === "ticket" && (
                        <div className="space-y-4">
                            <Card className="glass-card glass-rim relative rounded-2xl border-0 bg-transparent shadow-none">
                                <CardContent className="space-y-3 p-4">
                                    <div className="flex items-center gap-2">
                                        <div className="rounded-full border border-emerald-500/30 bg-emerald-500/15 p-2 backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/15">
                                            <Ticket className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold">
                                                {t("payment.useReferralTicket")}
                                            </h3>
                                            <p className="text-[10px] text-muted-foreground">
                                                {t(
                                                    "payment.ticketOneBidDescription"
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="glass-divider h-px w-full" />

                                    {/* Fee comparison — glass emerald chip */}
                                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 backdrop-blur-md dark:border-emerald-400/25 dark:bg-emerald-400/10">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-muted-foreground">
                                                {t("payment.participationFee")}
                                            </span>
                                            <span className="text-xs text-muted-foreground line-through">
                                                {formatAmount(
                                                    amountToPay,
                                                    currency
                                                )}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between">
                                            <span className="text-xs font-semibold">
                                                {t("payment.amountToPayFree")}
                                            </span>
                                            <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
                                                {t("payment.free")}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-semibold">
                                            {t("payment.enterTicketCode")}
                                        </label>

                                        <Input
                                            placeholder={t(
                                                "payment.ticketCodePlaceholder"
                                            )}
                                            value={ticketCode}
                                            onChange={(e) =>
                                                setTicketCode(
                                                    e.target.value.toUpperCase()
                                                )
                                            }
                                            maxLength={16}
                                            className="glass-input h-12 rounded-xl text-sm font-bold uppercase tracking-wider placeholder:text-muted-foreground focus-visible:ring-emerald-500/40"
                                            disabled={
                                                paymentOption !== "ticket" ||
                                                submitMutation.isPending
                                            }
                                        />
                                        <p className="text-[10px] text-muted-foreground">
                                            {t("payment.ticketCodeDescription")}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Alert className="glass-card glass-rim relative rounded-xl border-0 bg-transparent">
                                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                <AlertTitle className="text-xs font-bold">
                                    {t("payment.secureTicketValidation")}
                                </AlertTitle>
                                <AlertDescription className="text-[11px]">
                                    {t(
                                        "payment.secureTicketValidationDescription"
                                    )}
                                </AlertDescription>
                            </Alert>
                        </div>
                    )}
                </main>

                {/* ── STICKY SUBMIT ── */}
                <div className="fixed inset-x-0 bottom-0 z-30 p-3">
                    <div className="glass-surface glass-rim relative mx-auto max-w-lg rounded-2xl p-3 backdrop-blur-2xl saturate-150">
                        <Button
                            className="h-11 w-full rounded-xl text-sm font-bold shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] active:scale-[0.98]"
                            disabled={
                                submitMutation.isPending ||
                                deleteMutation.isPending ||
                                (paymentOption === "telebirr" &&
                                    (!transactionId.trim() ||
                                        isPaymentExpired)) ||
                                (paymentOption === "ticket" &&
                                    !ticketCode.trim())
                            }
                            onClick={handleSubmit}
                        >
                            {submitMutation.isPending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {paymentOption === "ticket"
                                        ? t("payment.validatingTicket")
                                        : t("payment.verifying")}
                                </>
                            ) : paymentOption === "ticket" ? (
                                <>
                                    {t("payment.useTicketAndPlaceBid")}
                                    <Ticket className="ml-2 h-4 w-4" />
                                </>
                            ) : isPaymentExpired ? (
                                t("payment.paymentExpired")
                            ) : (
                                <>
                                    {t("payment.submitTransaction")}
                                    <CheckCircle2 className="ml-2 h-4 w-4" />
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}