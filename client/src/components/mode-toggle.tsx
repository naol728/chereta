import { Moon, Sun, Monitor, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function ModeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger >
        <Button
          variant="glass"
          size="sm"
          className="relative size-8 rounded-full border border-black/10 bg-white/75 text-zinc-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-all hover:bg-white/90 active:scale-95 dark:border-white/15 dark:bg-white/[0.08] dark:text-zinc-100 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] dark:hover:bg-white/[0.14] sm:size-9"
          aria-label="Toggle theme"
        >
          <Sun className="size-4 scale-100 rotate-0 text-amber-500 transition-all duration-300 dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute size-4 scale-0 rotate-90 text-emerald-400 transition-all duration-300 dark:scale-100 dark:rotate-0" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="min-w-[140px] rounded-2xl border border-black/10 !bg-white/85 p-1.5 text-zinc-900 shadow-[0_12px_32px_rgba(10,28,18,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl saturate-150 dark:border-white/15 dark:!bg-[#101613]/85 dark:text-zinc-100 dark:shadow-[0_16px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)]"
      >
        {THEMES.map(({ value, label, icon: Icon }) => {
          const isSelected = theme === value;

          return (
            <DropdownMenuItem
              key={value}
              onClick={() => setTheme(value)}
              className="cursor-pointer justify-between rounded-xl py-2 text-xs text-zinc-800 transition-colors focus:bg-emerald-500/15 focus:text-zinc-950 dark:text-zinc-200 dark:focus:bg-emerald-400/15 dark:focus:text-white"
            >
              <span className="flex items-center gap-2">
                <Icon className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className={isSelected ? "font-bold" : "font-medium"}>
                  {label}
                </span>
              </span>

              {isSelected && (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
