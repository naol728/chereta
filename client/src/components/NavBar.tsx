import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, LayoutGrid, Ticket, User } from "lucide-react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

export default function NavBar() {
    const { t } = useTranslation();
    const { pathname } = useLocation();

    const navItems = [
        { id: "home", href: "/", label: t("app.home"), icon: Home },
        { id: "bids", href: "/bids", label: t("app.bids"), icon: LayoutGrid },
        { id: "mybids", href: "/my-bids", label: t("app.mybids"), icon: Ticket },
        { id: "profile", href: "/profile", label: t("app.profile"), icon: User },
    ];

    return (
        <nav className="w-full px-2 py-1.5">
            <div className="flex h-14 items-center justify-around gap-1">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.id}
                            to={item.href}
                            className={cn(
                                "group relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-300",
                                isActive
                                    ? "text-emerald-400"
                                    : "text-zinc-400 hover:text-zinc-200 active:scale-95"
                            )}
                            aria-current={isActive ? "page" : undefined}
                        >
                            {/* Liquid Glass Active Pill */}
                            <div
                                className={cn(
                                    "flex h-8 w-14 items-center justify-center rounded-full transition-all duration-300",
                                    isActive
                                        ? "bg-gradient-to-b from-emerald-400/25 to-emerald-500/10 border border-emerald-400/35 shadow-[0_0_16px_rgba(52,211,153,0.28),inset_0_1px_0_rgba(255,255,255,0.3)]"
                                        : "bg-transparent group-hover:bg-white/[0.06]"
                                )}
                            >
                                <Icon
                                    className={cn(
                                        "size-[19px] transition-transform duration-300",
                                        isActive
                                            ? "scale-110 drop-shadow-[0_0_6px_rgba(52,211,153,0.6)]"
                                            : "scale-100"
                                    )}
                                    strokeWidth={isActive ? 2.4 : 1.9}
                                />
                            </div>

                            <span
                                className={cn(
                                    "text-[10px] tracking-tight whitespace-nowrap transition-all",
                                    isActive
                                        ? "font-semibold text-emerald-300"
                                        : "font-medium text-zinc-400"
                                )}
                            >
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
