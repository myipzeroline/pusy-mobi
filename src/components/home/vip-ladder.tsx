"use client";

import { useId } from "react";
import objCrown from "@/assets/art/obj-crown.webp";
import { useI18n } from "@/i18n/client";
import { VIP_TIERS } from "@/lib/data";
import { cx, formatMoney } from "@/lib/format";
import { tierIndexFor, useAppState } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { SectionHeading } from "../section-heading";
import { TierBadge } from "../tier-badge";

export function VipLadder() {
  const titleId = useId();
  const { member } = useAppState();
  const { openAuth } = useUI();
  const { t, rich } = useI18n();

  const index = member ? tierIndexFor(member.turnover) : 0;
  const tier = VIP_TIERS[index];
  const next = VIP_TIERS[index + 1] ?? null;
  const progress = member && next ? (member.turnover - tier.min) / (next.min - tier.min) : 0;
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <section id="vip" aria-labelledby={titleId} className="scroll-mt-32 px-4 pt-10">
      <SectionHeading id={titleId} emoji="crown" art={objCrown}>
        {t("ระดับ VIP")}
      </SectionHeading>

      <div className="mt-4 rounded-3xl border border-velvet-700 bg-[linear-gradient(160deg,var(--color-velvet-850),var(--color-velvet-900)_60%)] p-4">
        <div className="flex items-center gap-3">
          <TierBadge tier={tier.id} size={52} />
          <div className="min-w-0">
            <p className="text-sm text-mist">{member ? t("ระดับของคุณ") : t("เริ่มต้นทันทีที่สมัคร")}</p>
            <p className="gold-type font-display text-[1.375rem] leading-tight font-bold">{tier.name}</p>
          </div>
        </div>

        {member && next ? (
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="text-mist">{t("ยอดเล่นสะสม")}</span>
              <span className="text-cream tabular-nums">
                ฿{formatMoney(member.turnover, 0)} <span className="text-dust">/ ฿{formatMoney(next.min, 0)}</span>
              </span>
            </div>
            <div
              className="meter mt-2"
              role="progressbar"
              aria-label={t("ความคืบหน้าสู่ระดับ {tier}", { tier: next.name })}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="meter-fill" style={{ width: `${Math.max(4, percent)}%` }} />
            </div>
            <p className="mt-2 text-sm text-mist">
              {rich("อีก {amount} เลื่อนเป็น {tier} รับโบนัส ฿{bonus}", {
                amount: (
                  <strong className="font-semibold text-gold-300 tabular-nums">
                    ฿{formatMoney(next.min - member.turnover, 0)}
                  </strong>
                ),
                tier: next.name,
                bonus: formatMoney(next.levelBonus, 0),
              })}
            </p>
          </div>
        ) : null}

        <ol aria-label={t("ลำดับระดับ VIP")} className="mt-5 grid grid-cols-5 gap-1">
          {VIP_TIERS.map((t, i) => (
            <li
              key={t.id}
              aria-current={i === index ? "step" : undefined}
              className="flex flex-col items-center gap-1 text-center"
            >
              <span
                className={cx(
                  "grid size-11 place-items-center rounded-full",
                  i === index ? "bg-velvet-700 shadow-[inset_0_0_0_2px_var(--color-gold-400)]" : "bg-velvet-950",
                )}
              >
                <TierBadge tier={t.id} size={28} muted={i > index} />
              </span>
              <span
                className={cx(
                  "text-[0.6875rem]",
                  i === index ? "font-semibold text-gold-300" : i < index ? "text-mist" : "text-dust",
                )}
              >
                {t.name}
              </span>
            </li>
          ))}
        </ol>

        {/* Values sit on one baseline even when a label wraps to two lines */}
        <dl className="mt-5 grid grid-cols-3 border-t border-velvet-700 pt-4 text-center">
          <div className="flex flex-col px-1">
            <dt className="text-xs text-dust">{t("คืนยอดเสีย")}</dt>
            <dd className="mt-auto pt-0.5 font-semibold text-cream tabular-nums">{tier.cashback}%</dd>
          </div>
          <div className="flex flex-col border-x border-velvet-700 px-1">
            <dt className="text-xs text-dust">{t("ถอนสูงสุด/วัน")}</dt>
            <dd className="mt-auto pt-0.5 font-semibold text-cream tabular-nums">
              {tier.withdrawLimit ? `฿${formatMoney(tier.withdrawLimit, 0)}` : t("ไม่จำกัด")}
            </dd>
          </div>
          <div className="flex flex-col px-1">
            <dt className="text-xs text-dust">{t("เลื่อนระดับถัดไป")}</dt>
            <dd className="mt-auto pt-0.5 font-semibold text-gold-300 tabular-nums">
              {next ? `+฿${formatMoney(next.levelBonus, 0)}` : t("สูงสุดแล้ว")}
            </dd>
          </div>
        </dl>

        {!member ? (
          <button type="button" onClick={() => openAuth("register")} className="btn btn-outline mt-5 w-full">
            {t("สมัครเพื่อเริ่มสะสมยอด")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
