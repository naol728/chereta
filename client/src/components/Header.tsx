/*eslint-disable*/
//@ts-nocheck
import React from "react";
import { Globe, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "./mode-toggle";

const LANGUAGES = [
    { code: "en", label: "English" },
    { code: "am", label: "አማርኛ" },
    { code: "om", label: "Afaan Oromoo" },
];

export default function Header() {
    const { i18n } = useTranslation();

    const currentLangCode = i18n.resolvedLanguage?.split("-")[0] ?? "en";

    const changeLanguage = async (langCode: string) => {
        await i18n.changeLanguage(langCode);
        localStorage.setItem("app-language", langCode);
    };

    return (
        // Transparent root — the sticky <header> in MainLayout owns the frosted bar.
        // No bg / border here so LiquidBackground refracts cleanly through.
        <div className="relative w-full text-foreground">
            <div className="flex h-13 items-center justify-between gap-2 px-4 sm:h-14">
                {/* ── Brand ── */}
                <Link
                    to="/"
                    className="group shrink-0 text-lg font-black tracking-tight transition-opacity active:opacity-80 sm:text-xl"
                >
                    <span className="text-foreground drop-shadow-[0_1px_0_rgba(255,255,255,0.35)] dark:drop-shadow-[0_1px_0_rgba(255,255,255,0.08)]">
                        CHE
                    </span>
                    <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent drop-shadow-[0_1px_0_rgba(255,255,255,0.35)] dark:from-emerald-400 dark:to-teal-300 dark:drop-shadow-[0_1px_0_rgba(255,255,255,0.08)]">
                        RETA
                    </span>
                </Link>

                {/* ── Actions ── */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                    <ModeToggle />

                    {/* ── Language selector ── */}
                    <DropdownMenu>
                        {/* asChild — our glass Button IS the trigger,
                            so glass-rim::before sits on the actual
                            rounded-full element, not a wrapper. */}
                        <DropdownMenuTrigger>
                            <Button
                                variant="glass"
                                size="sm"
                                className="glass-surface glass-rim relative h-8 gap-1.5 rounded-full px-3 text-xs font-bold uppercase tracking-wide transition-all hover:bg-[var(--lq-chip-hover)] active:scale-95 sm:h-9"
                                aria-label="Select language"
                            >
                                <Globe className="size-3.5 text-emerald-600 dark:text-emerald-400 sm:size-4" />
                                <span>{currentLangCode}</span>
                            </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                            align="end"
                            sideOffset={8}
                            className="glass-surface glass-rim relative min-w-[165px] rounded-2xl border-0 p-1.5 backdrop-blur-2xl saturate-150"
                        >
                            {LANGUAGES.map((lang) => {
                                const isSelected =
                                    currentLangCode === lang.code;

                                return (
                                    <DropdownMenuItem
                                        key={lang.code}
                                        onClick={() =>
                                            changeLanguage(lang.code)
                                        }
                                        className="cursor-pointer gap-2 rounded-xl py-2 text-xs transition-colors focus:bg-emerald-500/15 focus:text-foreground dark:focus:bg-emerald-400/15"
                                    >
                                        <span className="flex w-4 items-center justify-center">
                                            {isSelected && (
                                                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                            )}
                                        </span>

                                        <span className="font-bold uppercase">
                                            {lang.code}
                                        </span>

                                        <span className="text-[11px] text-muted-foreground">
                                            {lang.label}
                                        </span>
                                    </DropdownMenuItem>
                                );
                            })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
}