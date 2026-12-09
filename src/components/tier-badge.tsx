"use client";

import { useId } from "react";
import type { VipTier } from "@/lib/data";

/* [base, shadow, highlight] per tier */
const TIER_COLORS: Record<VipTier["id"], [string, string, string]> = {
  bronze: ["oklch(0.7 0.1 55)", "oklch(0.46 0.09 45)", "oklch(0.86 0.07 70)"],
  silver: ["oklch(0.86 0.012 260)", "oklch(0.58 0.015 260)", "oklch(0.97 0.005 260)"],
  gold: ["oklch(0.84 0.135 86)", "oklch(0.6 0.12 70)", "oklch(0.95 0.06 95)"],
  platinum: ["oklch(0.84 0.045 205)", "oklch(0.54 0.05 220)", "oklch(0.96 0.02 200)"],
  diamond: ["oklch(0.78 0.11 300)", "oklch(0.48 0.15 290)", "oklch(0.95 0.04 300)"],
};

function starPoints(cx: number, cy: number, outer: number, inner: number) {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(" ");
}

const STAR = starPoints(16, 16.5, 6.2, 2.6);

type TierBadgeProps = {
  tier: VipTier["id"];
  size?: number;
  muted?: boolean;
  className?: string;
};

export function TierBadge({ tier, size = 32, muted = false, className }: TierBadgeProps) {
  const gradientId = `tier-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [base, shadow, highlight] = TIER_COLORS[tier];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden
      className={className}
      style={muted ? { opacity: 0.45, filter: "saturate(0.4)" } : undefined}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={highlight} />
          <stop offset="0.45" stopColor={base} />
          <stop offset="1" stopColor={shadow} />
        </linearGradient>
      </defs>
      <path
        d="M16 2 L28 6.5 V15 C28 22.5 22.8 27.8 16 30 C9.2 27.8 4 22.5 4 15 V6.5 Z"
        fill={`url(#${gradientId})`}
        stroke={shadow}
        strokeWidth="1"
      />
      <polygon points={STAR} fill={highlight} stroke={shadow} strokeWidth="0.6" />
    </svg>
  );
}
