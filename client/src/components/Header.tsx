/*eslint-disable*/
//@ts-nocheck
import React from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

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
        // Transparent root: the sticky <header> in MainLayout owns the bar.
        <div className="relative w-full text-foreground">
            <div className="flex h-14 items-center justify-between gap-3 px-4">
                {/* ── Brand ── */}
                <Link
                    to="/"
                    className="shrink-0 rounded-md text-lg font-extrabold tracking-tight outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-emerald-500/60 active:opacity-70 sm:text-xl"
                >
                    <span className="text-neutral-900 dark:text-white">CHE</span>
                    <span className="text-emerald-600 dark:text-emerald-400">RETA</span>
                </Link>

                {/* ── Actions ── */}
                <div className="flex items-center gap-2">
                    <ModeToggle />

                    {/* ── Language selector ── */}
                    <DropdownMenu>
                        {/* The trigger is the button itself, so no button is nested in another */}
                        <DropdownMenuTrigger
                            aria-label="Select language"
                            className="flex h-9 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/70 px-3 text-xs font-semibold uppercase tracking-wide outline-none backdrop-blur-xl transition hover:bg-white focus-visible:ring-2 focus-visible:ring-emerald-500/60 active:scale-95 dark:border-white/[0.08] dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                        >
                            <Globe className="size-4 text-emerald-600 dark:text-emerald-400" />
                            <span>{currentLangCode}</span>
                            <ChevronDown className="size-3 text-muted-foreground" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                            align="end"
                            sideOffset={8}
                            className="min-w-[180px] rounded-xl border border-black/[0.08] bg-white p-1 shadow-xl shadow-black/10 dark:border-white/[0.08] dark:bg-[#0a0a0a] dark:shadow-black/60"
                        >
                            {LANGUAGES.map((lang) => {
                                const isSelected = currentLangCode === lang.code;

                                return (
                                    <DropdownMenuItem
                                        key={lang.code}
                                        onClick={() => changeLanguage(lang.code)}
                                        className="cursor-pointer justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus:bg-black/[0.05] focus:text-foreground dark:focus:bg-white/[0.07]"
                                    >
                                        <span className={isSelected ? "font-semibold" : "font-medium"}>
                                            {lang.label}
                                        </span>

                                        {isSelected && (
                                            <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                                        )}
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