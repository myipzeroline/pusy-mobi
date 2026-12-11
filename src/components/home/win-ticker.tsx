"use client";

import { Megaphone, Pause, Play } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/i18n/client";
import { formatMoney } from "@/lib/format";
import { useReducedMotion } from "@/lib/motion";
import type { Win } from "@/server/public";

function TickerEntry({ item }: { item: Win }) {
  const { rich } = useI18n();
  const amount = <strong className="font-semibold text-gold-400 tabular-nums">฿{formatMoney(item.amount / 100, 0)}</strong>;
  return (
    <li className="flex shrink-0 items-center gap-1.5 px-4 text-sm whitespace-nowrap text-mist">
      <span className="size-1.5 rounded-full bg-gold-500" aria-hidden />
      <span className="text-cream tabular-nums">{item.phone}</span>
      <span>{item.kind === "win" ? rich("ได้ {amount} จาก pussy888", { amount }) : rich("ถอน {amount} สำเร็จ", { amount })}</span>
    </li>
  );
}

/** Real approved withdrawals (masked phones), newest first. Hidden until there are some. */
export function WinTicker({ items }: { items: Win[] }) {
  const reduced = useReducedMotion();
  const { t } = useI18n();
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;

  return (
    <section
      aria-label={t("ความเคลื่อนไหวล่าสุด")}
      data-paused={paused}
      className="ticker flex h-11 items-center gap-1 border-b border-velvet-800 bg-velvet-900 pl-3"
    >
      <Megaphone className="size-4 shrink-0 text-gold-400" aria-hidden />
      {reduced ? (
        <ul className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto">
          {items.map((item) => (
            <TickerEntry key={item.id} item={item} />
          ))}
        </ul>
      ) : (
        <>
          <div className="fade-edges min-w-0 flex-1 overflow-hidden">
            <div className="ticker-track">
              <ul className="flex">
                {items.map((item) => (
                  <TickerEntry key={item.id} item={item} />
                ))}
              </ul>
              <ul className="flex" aria-hidden>
                {items.map((item) => (
                  <TickerEntry key={item.id} item={item} />
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={t("หยุดแถบข่าวชั่วคราว")}
            className="grid size-11 shrink-0 place-items-center text-mist transition-colors hover:text-cream"
          >
            {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
          </button>
        </>
      )}
    </section>
  );
}
