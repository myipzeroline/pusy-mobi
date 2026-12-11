"use client";

import { Check, Lock } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import objCalendar from "@/assets/art/obj-calendar.webp";
import { useI18n } from "@/i18n/client";
import { burst, originOf } from "@/lib/confetti";
import { CHECKIN_REWARDS } from "@/lib/data";
import { cx } from "@/lib/format";
import { useReducedMotion } from "@/lib/motion";
import { appActions, checkinView, useAppState } from "@/lib/store";
import { useToday, useYesterday } from "@/lib/time";
import { useUI } from "@/lib/ui";
import { Emoji } from "../emoji";
import { SectionHeading } from "../section-heading";

type TileState = "claimed" | "today" | "locked";

const STATE_LABEL: Record<TileState, string> = {
  claimed: "รับแล้ว",
  today: "รับได้วันนี้",
  locked: "ยังไม่ถึงวัน",
};

export function DailyCheckin() {
  const titleId = useId();
  const { member } = useAppState();
  const { openAuth } = useUI();
  const today = useToday();
  const yesterday = useYesterday();
  const reduced = useReducedMotion();
  const { t, rich } = useI18n();
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [popped, setPopped] = useState<number | null>(null);

  const cycle = CHECKIN_REWARDS.length;
  const view = checkinView(member?.checkin ?? null, today, yesterday, cycle);

  function claim(index: number) {
    if (!member) {
      openAuth("register");
      return;
    }
    if (!today || !yesterday || view.claimedToday || index !== view.todayIndex) return;
    const reward = CHECKIN_REWARDS[index];
    appActions.claimCheckin(today, yesterday, reward);
    setPopped(index);
    const tile = tileRefs.current[index];
    if (tile && !reduced) {
      void burst(originOf(tile, 0.4), { particleCount: 36, spread: 60, startVelocity: 20, scalar: 0.7 });
    }
    toast.success(t("รับเครดิต ฿{amount} แล้ว", { amount: reward }), {
      description: index === cycle - 1 ? t("ครบ 7 วัน พรุ่งนี้เริ่มรอบใหม่") : t("เช็คอินต่อเนื่องครบ 7 วันรับกล่องสุ่ม ฿100"),
    });
  }

  const streakNow = member ? view.claimedCount : 0;

  return (
    <section id="checkin" aria-labelledby={titleId} className="scroll-mt-32 px-4 pt-10">
      <SectionHeading
        id={titleId}
        emoji="spiral-calendar"
        art={objCalendar}
        aside={
          <span className="text-sm text-mist">
            {member
              ? rich("ต่อเนื่อง {days} วัน", {
                  days: <strong className="font-semibold text-gold-300 tabular-nums">{streakNow}</strong>,
                })
              : t("สมาชิกรับเครดิตฟรีทุกวัน")}
          </span>
        }
      >
        {t("เช็คอินรายวัน")}
      </SectionHeading>

      <ol className="mt-4 grid grid-cols-4 gap-2">
        {CHECKIN_REWARDS.map((reward, i) => {
          const claimed = member !== null && i < view.claimedCount;
          const isToday = !claimed && i === view.todayIndex && !(member && view.claimedToday);
          const state: TileState = claimed ? "claimed" : isToday ? "today" : "locked";
          const finalDay = i === cycle - 1;

          return (
            <li key={i} className={cx(finalDay && "col-span-2")}>
              <button
                ref={(el) => {
                  tileRefs.current[i] = el;
                }}
                type="button"
                disabled={state !== "today"}
                onClick={() => claim(i)}
                aria-label={t("วันที่ {day} เครดิต {amount} บาท {state}", { day: i + 1, amount: reward, state: t(STATE_LABEL[state]) })}
                className={cx(
                  "relative flex h-full min-h-[6.5rem] w-full flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center transition-colors",
                  state === "today" && "ring-pulse border-gold-400 bg-ruby-800 hover:bg-ruby-700",
                  state === "claimed" && "border-velvet-700 bg-velvet-850",
                  state === "locked" && "border-velvet-800 bg-velvet-900",
                )}
              >
                <span className={cx("text-xs", state === "today" ? "text-gold-200" : "text-mist")}>
                  {state === "today" ? t("วันนี้") : t("วันที่ {day}", { day: i + 1 })}
                </span>
                <Emoji
                  name={finalDay ? "wrapped-gift" : "coin"}
                  size={finalDay ? 48 : 32}
                  className={cx(
                    finalDay ? "w-12" : "w-8",
                    state === "claimed" && "opacity-45 grayscale-[40%]",
                    popped === i && "coin-pop",
                  )}
                />
                <span
                  className={cx(
                    "text-sm font-semibold tabular-nums",
                    state === "locked" ? "text-mist" : "text-gold-300",
                  )}
                >
                  ฿{reward}
                  {finalDay ? <span className="font-normal text-mist"> {t("กล่องสุ่ม")}</span> : null}
                </span>
                {state === "today" ? (
                  <span className="rounded-full bg-gold-400 px-2 text-[0.6875rem] font-semibold text-gold-ink">{t("กดรับ")}</span>
                ) : null}
                {state === "claimed" ? (
                  <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-jade text-velvet-950">
                    <Check className="size-3.5" strokeWidth={3} aria-hidden />
                  </span>
                ) : null}
                {state === "locked" ? (
                  <Lock className="absolute top-2 right-2 size-3.5 text-dust" aria-hidden />
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
