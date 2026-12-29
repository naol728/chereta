/*eslint-disable*/
//@ts-nocheck
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Eye } from 'lucide-react';

export interface ItemType {
    id: string;
    title: string;
    slug: string;
    description: string;
    image_url: string;
    images: string[];
    category: string;
    condition: string;
    status: 'draft' | 'published' | 'archived';
    created_at: string;
    updated_at: string;
}

// ---------- LIQUID GLASS STATUS STYLES (LIGHT & DARK) ----------
const statusStyles: Record<ItemType['status'], string> = {
    published:
        'border-emerald-400/40 bg-emerald-500/80 text-white shadow-[0_4px_14px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-md dark:border-emerald-400/35 dark:bg-emerald-500/35 dark:text-emerald-200',
    draft:
        'border-amber-400/45 bg-amber-500/80 text-white shadow-[0_4px_14px_rgba(245,158,11,0.35),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-md dark:border-amber-400/35 dark:bg-amber-500/35 dark:text-amber-200',
    archived:
        'border-white/25 bg-zinc-900/65 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md dark:border-white/15 dark:bg-black/55 dark:text-zinc-300',
};

// Offline-safe inline SVG fallback (avoids broken external placeholder URLs)
const FALLBACK_IMAGE =
    "data:image/svg+xml,%3Csvg xmlns='http://w3.org' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23101814'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='16' font-weight='600' fill='%236ee7b7' fill-opacity='0.5'%3ENo Image%3C/text%3E%3C/svg%3E";

interface ItemProps {
    item: ItemType;
    onDelete?: (item: ItemType) => void;
}

export default function Item({ item }: ItemProps) {
    const navigate = useNavigate();

    const handleView = () => navigate(`/admin/items/${item.id}`);

    return (
        <Card className="liquid-glass group flex flex-col overflow-hidden rounded-3xl p-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(16,185,129,0.14)] active:scale-[0.99]">
            {/* ---- Clickable image ---- */}
            <button
                type="button"
                onClick={handleView}
                className="relative h-44 w-full overflow-hidden bg-black/5 text-left dark:bg-white/[0.04]"
            >
                <img
                    src={item.image_url || FALLBACK_IMAGE}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (target.src !== FALLBACK_IMAGE) {
                            target.src = FALLBACK_IMAGE;
                        }
                    }}
                />

                {/* Subtle bottom image vignette so glass card edge blends seamlessly */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/25 to-transparent" />

                {/* Frosted Category Pill over photo */}
                <Badge className="absolute left-3 top-3 rounded-full border border-white/30 bg-white/75 px-3 py-1 text-[11px] font-semibold text-zinc-900 shadow-[0_4px_12px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-md hover:bg-white/85 dark:border-white/20 dark:bg-black/50 dark:text-zinc-100 dark:shadow-[0_4px_12px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.2)]">
                    {item.category}
                </Badge>

                {/* Frosted Status Pill over photo */}
                <Badge
                    variant="outline"
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${statusStyles[item.status]}`}
                >
                    {item.status}
                </Badge>

                {/* Glass Hover / Tap Overlay */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/25 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-zinc-900 shadow-lg backdrop-blur-xl dark:border-white/20 dark:bg-zinc-950/75 dark:text-white">
                        <Eye className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        View details
                    </span>
                </div>
            </button>

            {/* ---- Body ---- */}
            <CardContent className="flex flex-1 flex-col gap-3 p-5 text-[var(--lq-text)]">
                <div className="space-y-1">
                    <h3 className="line-clamp-2 text-base font-bold leading-snug text-zinc-900 dark:text-zinc-50">
                        {item.title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300/80">
                        {item.description || 'No description'}
                    </p>
                </div>

                {/* Footer metadata row */}
                <div className="mt-auto flex items-center justify-between border-t border-black/[0.08] pt-3 text-xs dark:border-white/[0.1]">
                    <span className="rounded-full border border-black/[0.08] bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium capitalize text-zinc-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-300">
                        {item.condition}
                    </span>
                    <span className="font-medium text-zinc-500 dark:text-zinc-400">
                        {new Date(item.created_at).toLocaleDateString()}
                    </span>
                </div>
            </CardContent>
        </Card>
    );
}
