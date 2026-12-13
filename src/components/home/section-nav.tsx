"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { cx } from "@/lib/format";
import { useReducedMotion } from "@/lib/motion";
import { useSiteInfo } from "@/lib/site-info";
import { GameIcon, type GameIconName } from "../game-icon";

export const SECTION_LINKS = [
  { id: "games", label: "เกม", icon: "slot-machine" },
  { id: "wheel", label: "กงล้อ", icon: "wheel" },
  { id: "checkin", label: "เช็คอิน", icon: "calendar" },
  { id: "missions", label: "ภารกิจ", icon: "fire" },
  { id: "shop", label: "แลกแต้ม", icon: "gift" },
  { id: "vip", label: "VIP", icon: "crown" },
  { id: "tournament", label: "ทัวร์นาเมนต์", icon: "sparkle" },
  { id: "referral", label: "ชวนเพื่อน", icon: "handshake" },
  { id: "winners", label: "ผู้ชนะ", icon: "trophy" },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: GameIconName }>;

type SectionId = (typeof SECTION_LINKS)[number]["id"];

export function SectionNav({ hasWinners = true }: { hasWinners?: boolean }) {
  const [active, setActive] = useState<SectionId>("games");
  const listRef = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const { t } = useI18n();
  const site = useSiteInfo();
  // The point shop is on the page only while staff have it switched on (with packages to offer).
  const hasShop = !!site?.shop.enabled && site.shop.items.length > 0;
  const hasVip = !!site?.levels;
  const hasMissions = (site?.missions.length ?? 0) > 0;
  const hasTournament = !!site?.tournament;

  // Highlight the section sitting just under the sticky bars.
  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        const first = SECTION_LINKS.find((link) => visible.get(link.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-132px 0px -55% 0px" },
    );
    for (const link of SECTION_LINKS) {
      const element = document.getElementById(link.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  // Keep the active chip in view without moving the page.
  useEffect(() => {
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>(`[data-section="${active}"]`);
    if (!list || !chip) return;
    list.scrollTo({
      left: chip.offsetLeft - (list.clientWidth - chip.offsetWidth) / 2,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [active, reduced]);

  return (
    <nav
      aria-label={t("ทางลัดในหน้านี้")}
      className="sticky top-16 z-(--z-sticky) mt-5 border-b border-velvet-800 bg-velvet-950"
    >
      <ul ref={listRef} className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-2">
        {SECTION_LINKS.filter(
          (link) => (hasWinners || link.id !== "winners") && (hasShop || link.id !== "shop") && (hasVip || link.id !== "vip") && (hasMissions || link.id !== "missions") && (hasTournament || link.id !== "tournament"),
        ).map((link) => {
          const current = active === link.id;
          return (
            <li key={link.id} className="shrink-0">
              <a
                href={`#${link.id}`}
                data-section={link.id}
                aria-current={current ? "location" : undefined}
                onClick={() => setActive(link.id)}
                className={cx(
                  "flex min-h-11 items-center gap-1.5 rounded-full border py-1 pr-4 pl-1.5 text-sm font-semibold transition-colors",
                  current
                    ? "border-gold-600 bg-ruby-800 text-gold-300"
                    : "border-velvet-700 bg-velvet-900 text-mist hover:text-cream",
                )}
              >
                <GameIcon name={link.icon} size={28} className={cx("size-7", current && "float-soft")} />
                {t(link.label)}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
