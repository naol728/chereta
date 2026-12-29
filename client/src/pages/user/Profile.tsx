/* eslint-disable */
// @ts-nocheck
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/store/hook";
import { useTranslation } from "react-i18next";

import {
  User as UserIcon, Phone, CalendarDays, LogOut, Copy, Loader2, ShieldCheck,
  ChevronRight, Gift, Users, Globe, Moon, Check, Settings, Share2, Sparkles, Link2, Ticket,
  Fingerprint,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

import { ModeToggle } from "@/components/mode-toggle";
import PreviousUserBid from "./PreviosUserBid";
import { useQuery } from "@tanstack/react-query";
import { gerMyReferalstat } from "@/api/referal";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "am", label: "Amharic", native: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo", native: "Afaan Oromoo" },
];

const TARGET_INVITES = 30;

const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-ET", { day: "numeric", month: "long", year: "numeric" }).format(date);
};

export default function Profile() {
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { user, loading } = useAppSelector((state) => state.auth);

  const { data: referralData, isLoading: isReferralLoading } = useQuery({
    queryKey: ["gerMyReferalstat"],
    queryFn: gerMyReferalstat,
  });

  const telegram = window?.Telegram?.WebApp;
  const tgUser = telegram?.initDataUnsafe?.user;
  const tgPhoto = tgUser?.photo_url;
  const currentLangCode = i18n.resolvedLanguage?.split("-")[0] ?? "en";

  const stats = referralData?.data;
  const referralLink =
    stats?.referralLink?.trim() ||
    (user?.referral_id ? `https://t.me/cheretas_bot?start=ref_${user.referral_id}` : "");

  const invitedCount = stats?.totalReferrals ?? 0;
  const progressPercentage = Math.min((invitedCount / TARGET_INVITES) * 100, 100);
  const remainingInvites = Math.max(TARGET_INVITES - invitedCount, 0);

  const changeLanguage = async (langCode: string) => {
    try {
      await i18n.changeLanguage(langCode);
      localStorage.setItem("app-language", langCode);
      telegram?.HapticFeedback?.impactOccurred("light");
    } catch {
      toast.error(t("profile.unableToChangeLanguage"));
    }
  };

  const handleCopy = async (text: string) => {
    if (!text) return toast.error(t("profile.nothingToCopy"));
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("profile.copied"));
      telegram?.HapticFeedback?.notificationOccurred("success");
    } catch {
      toast.error(t("profile.unableToCopy"));
    }
  };

  const handleShareReferral = () => {
    if (!referralLink) return toast.error(t("profile.referralLinkNotAvailable"));
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(t("profile.shareMessage"))}`;
    telegram?.HapticFeedback?.impactOccurred("medium");
    if (telegram?.openTelegramLink) telegram.openTelegramLink(shareUrl);
    else window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    telegram?.HapticFeedback?.notificationOccurred("success");
    window.location.reload();
  };

  // ── Loading (transparent, spinner on backdrop) ──
  if (loading) {
    return (
      <div className="relative isolate flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    );
  }

  // ── Not logged in (glass card) ──
  if (!user) {
    return (
      <div className="relative isolate flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
        <div className="glass-surface glass-rim relative mb-4 rounded-2xl p-4">
          <UserIcon className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-base font-bold">{t("profile.notLoggedIn")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{t("profile.notLoggedInDescription")}</p>
      </div>
    );
  }

  const initials = `${user.Fname?.charAt(0) || ""}${user.Lname?.charAt(0) || ""}`.toUpperCase() || "U";

  return (
    // Transparent root + isolate
    <div className="relative isolate min-h-[100dvh] w-full px-4 pb-32 pt-5 text-foreground">
      <div className="mx-auto max-w-lg space-y-5">

        {/* ── HEADER (floats on backdrop) ── */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight">{t("profile.title")}</h1>
              <Badge
                variant="secondary"
                className="rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[9px] text-foreground/80 backdrop-blur-md hover:bg-white/10 dark:border-white/15 dark:bg-white/[0.06]"
              >
                {t("profile.account")}
              </Badge>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{t("profile.subtitle")}</p>
          </div>
        </div>

        {/* ── PROFILE CARD (glass surface) ── */}
        <Card className="glass-surface glass-rim relative overflow-hidden rounded-3xl border-0 bg-transparent shadow-none">
          {/* Internal refraction orb */}
          <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-emerald-400/25 blur-3xl dark:bg-emerald-400/20" />

          <CardContent className="relative flex flex-col items-center px-5 py-6 text-center">
            <div className="relative mb-3">
              {/* Avatar ring — glass bezel + emerald lens */}
              <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-[3px] border-white/30 bg-white/10 shadow-[0_8px_24px_rgba(16,185,129,0.25),inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-md dark:border-white/20 dark:bg-white/[0.06]">
                {tgPhoto ? (
                  <img src={tgPhoto} alt={user.Fname} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-2xl font-extrabold text-primary">{initials}</span>
                )}
              </div>
              {/* Verified shield — emerald lens */}
              <div className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-gradient-to-b from-emerald-400 to-emerald-500 text-zinc-950 shadow-[0_4px_12px_rgba(16,185,129,0.4),inset_0_1px_0_rgba(255,255,255,0.4)]">
                <ShieldCheck className="h-3.5 w-3.5" />
              </div>
            </div>

            <h2 className="text-lg font-extrabold tracking-tight">
              {[user.Fname, user.Lname].filter(Boolean).join(" ") || t("profile.cheretaUser")}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              @{user.username || t("profile.noUsername")}
            </p>

            {/* Verified chip — glass emerald */}
            <div className="mt-3 flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 backdrop-blur-md dark:border-emerald-400/30 dark:bg-emerald-400/15">
              <ShieldCheck className="h-3 w-3 text-emerald-700 dark:text-emerald-300" />
            </div>
          </CardContent>
        </Card>

        {/* ── REFERRAL (glass surface) ── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div>
              <h3 className="text-sm font-bold">{t("profile.inviteAndEarn")}</h3>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {t("profile.inviteAndEarnDescription")}
              </p>
            </div>
            <Gift className="h-5 w-5 text-primary" />
          </div>

          <Card className="glass-surface glass-rim relative overflow-hidden rounded-3xl border-0 bg-transparent shadow-none">
            <CardContent className="space-y-4 p-4">

              {/* PROGRESS SECTION — nested glass panel (glass-card depth) */}
              <div className="glass-card glass-rim relative rounded-2xl p-3">
                {isReferralLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-3/4 bg-muted/40" />
                    <Skeleton className="h-2 w-full bg-muted/35" />
                    <Skeleton className="mx-auto h-3 w-1/2 bg-muted/35" />
                  </div>
                ) : (
                  <>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="rounded-full border border-white/20 bg-white/10 p-1.5 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                          <Ticket className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold">{t("profile.freeBidTicket")}</p>
                          <p className="text-[9px] text-muted-foreground">
                            {t("profile.inviteFriendsToUnlock", { count: TARGET_INVITES })}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-primary">
                        {invitedCount}/{TARGET_INVITES}
                      </span>
                    </div>

                    {/* Progress — emerald lens fill over a glass track */}
                    <Progress
                      value={progressPercentage}
                      className="h-2 bg-white/10 backdrop-blur-md [&>div]:bg-gradient-to-r [&>div]:from-emerald-400 [&>div]:to-emerald-500 [&>div]:shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                    />

                    <p className="mt-2 text-center text-[9px] font-medium text-muted-foreground">
                      {remainingInvites > 0
                        ? t("profile.inviteMoreFriends", { count: remainingInvites })
                        : t("profile.congratulationsUnlocked")}
                    </p>

                    {/* Breakdown stats */}
                    <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2 text-[10px] text-muted-foreground dark:border-white/10">
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-foreground">{stats?.todayReferrals ?? 0}</span>
                        <span>{t("profile.today")}</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-foreground">{stats?.thisWeekReferrals ?? 0}</span>
                        <span>{t("profile.thisWeek")}</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="font-bold text-foreground">{stats?.thisMonthReferrals ?? 0}</span>
                        <span>{t("profile.thisMonth")}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* LINK BOX — nested glass chip */}
              <div className="relative flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-2.5 backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                <Link2 className="h-4 w-4 shrink-0 text-primary" />
                <p className="min-w-0 flex-1 truncate text-[11px] font-medium text-muted-foreground">
                  {referralLink || t("profile.referralLinkUnavailable")}
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={!referralLink}
                  onClick={() => handleCopy(referralLink)}
                  className="h-7 w-7 shrink-0 rounded-lg hover:bg-white/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* ACTIONS — copy = glass-card, share = emerald lens */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="ghost"
                  disabled={!referralLink}
                  onClick={() => handleCopy(referralLink)}
                  className="glass-card h-10 rounded-xl text-xs font-bold hover:bg-white/10"
                >
                  <Copy className="mr-2 h-3.5 w-3.5" /> {t("profile.copyLink")}
                </Button>
                <Button
                  disabled={!referralLink}
                  onClick={handleShareReferral}
                  className="h-10 rounded-xl text-xs font-bold shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.35)]"
                >
                  <Share2 className="mr-2 h-3.5 w-3.5" /> {t("profile.share")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ── ACCOUNT INFORMATION (glass surface, glass-divided rows) ── */}
        <section className="space-y-3">
          <div className="px-1">
            <h3 className="text-sm font-bold">{t("profile.accountInformation")}</h3>
          </div>
          <Card className="glass-surface glass-rim relative overflow-hidden rounded-2xl border-0 bg-transparent shadow-none">
            <CardContent className="divide-y divide-white/15 p-0 dark:divide-white/10">

              {/* TELEGRAM ID */}
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                  <Fingerprint className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    {t("profile.telegramId")}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold tracking-wider">
                    {user.telegram_id || t("profile.notAvailable")}
                  </p>
                </div>
                {user.telegram_id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-white/10"
                    onClick={() => handleCopy(String(user.telegram_id))}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              {/* PHONE */}
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    {t("profile.phoneNumber")}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold">
                    {user.phone || t("profile.notProvided")}
                  </p>
                </div>
              </div>

              {/* REFERRAL ID */}
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                  <Gift className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    {t("profile.referralId")}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold tracking-wider">
                    {user.referral_id || stats?.referralCode?.trim() || t("profile.notAvailable")}
                  </p>
                </div>
                {(user.referral_id || stats?.referralCode) && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-white/10"
                    onClick={() =>
                      handleCopy(user.referral_id || stats?.referralCode?.trim())
                    }
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              {/* JOINED DATE */}
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-medium text-muted-foreground">
                    {t("profile.memberSince")}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold">{formatDate(user.created_at)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ── PREVIOUS AUCTIONS ── */}
        <section className="pt-2">
          <PreviousUserBid />
        </section>

        {/* ── PREFERENCES (glass surface, glass-divided rows) ── */}
        <section className="space-y-3">
          <div className="px-1">
            <h3 className="text-sm font-bold">{t("profile.preferences")}</h3>
          </div>
          <Card className="glass-surface glass-rim relative overflow-hidden rounded-2xl border-0 bg-transparent shadow-none">
            <CardContent className="divide-y divide-white/15 p-0 dark:divide-white/10">
              {/* LANGUAGE */}
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                  <Globe className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">{t("profile.language")}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {t("profile.languageDescription")}
                  </p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="glass-card h-8 gap-1 rounded-xl px-2.5 text-xs font-bold hover:bg-white/10"
                    >
                      {currentLangCode.toUpperCase()}
                      <ChevronRight className="h-3.5 w-3.5 rotate-90 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="glass-surface glass-rim relative w-40 rounded-2xl border-0 p-1.5 backdrop-blur-2xl saturate-150"
                  >
                    {LANGUAGES.map((lang) => (
                      <DropdownMenuItem
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className="flex cursor-pointer items-center justify-between rounded-xl py-2 focus:bg-emerald-500/15 dark:focus:bg-emerald-400/15"
                      >
                        <span className="text-xs font-medium">{lang.native}</span>
                        {currentLangCode === lang.code && (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        )}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* APPEARANCE */}
              <div className="flex items-center gap-3 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                  <Moon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">{t("profile.appearance")}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {t("profile.appearanceDescription")}
                  </p>
                </div>
                <ModeToggle />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ── ACCOUNT ACTIONS ── */}
        <section className="space-y-3">
          <div className="px-1">
            <h3 className="text-sm font-bold">{t("profile.accountActions")}</h3>
          </div>

          {/* My Bids History — glass surface row */}
          <Button
            variant="ghost"
            onClick={() => navigate("/my-bids")}
            className="glass-surface glass-rim relative h-14 w-full justify-between rounded-2xl px-3.5 hover:bg-white/10"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-primary backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]">
                <Users className="h-4 w-4" />
              </span>
              <span className="text-left">
                <span className="block text-xs font-bold">
                  {t("profile.myBidsHistory")}
                </span>
                <span className="block text-[10px] font-normal text-muted-foreground">
                  {t("profile.myBidsHistoryDescription")}
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Button>

          {/* Logout — glass red chip */}
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="relative h-11 w-full rounded-2xl border border-destructive/30 bg-destructive/15 text-xs font-bold text-destructive shadow-none backdrop-blur-md hover:bg-destructive/20 hover:text-destructive dark:border-destructive/40 dark:bg-destructive/20"
          >
            <LogOut className="mr-2 h-4 w-4" /> {t("profile.logOut")}
          </Button>
        </section>

        {/* ── FOOTER (floats on backdrop) ── */}
        <div className="space-y-1 pb-4 pt-2 text-center">
          <div className="flex items-center justify-center gap-1.5">
            <Sparkles className="h-3 w-3 text-primary" />
            <p className="text-xs font-extrabold tracking-wide">CHERETA</p>
          </div>
          <p className="text-[10px] text-muted-foreground">{t("profile.footerTagline")}</p>
          <p className="pt-1 text-[9px] text-muted-foreground/60">Version 1.0.1</p>
        </div>

      </div>
    </div>
  );
}