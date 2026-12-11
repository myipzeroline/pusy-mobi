"use client";

import { ArrowDownToLine, ArrowUpFromLine, Headset, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { VIP_TIERS } from "@/lib/data";
import { tierIndexFor, useAppState, type Member } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { RollingNumber } from "../rolling-number";
import { TierBadge } from "../tier-badge";

const TRUST = [
  { Icon: Zap, label: "ฝาก-ถอนออโต้" },
  { Icon: ShieldCheck, label: "ข้อมูลเข้ารหัส" },
  { Icon: Headset, label: "แอดมิน 24 ชม." },
];

export function HeroActions() {
  const { member } = useAppState();
  const { openAuth } = useUI();
  const { t } = useI18n();

  if (member) return <WalletCard member={member} />;

  return (
    <div className="px-4 pt-3">
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => openAuth("register")} className="btn btn-lg btn-ruby gloss">
          {t("สมัครสมาชิก")}
        </button>
        <button type="button" onClick={() => openAuth("login")} className="btn btn-lg btn-outline">
          {t("เข้าสู่ระบบ")}
        </button>
      </div>
      {/* Items never break mid-word; longer languages wrap the row instead */}
      <ul className="mt-3 flex flex-wrap items-center justify-evenly gap-x-3 gap-y-1 text-[0.8125rem] text-mist">
        {TRUST.map(({ Icon, label }) => (
          <li key={label} className="flex items-center gap-1.5 whitespace-nowrap">
            <Icon className="size-4 text-gold-500" aria-hidden />
            {t(label)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function WalletCard({ member }: { member: Member }) {
  const tier = VIP_TIERS[tierIndexFor(member.turnover)];
  const { t, href } = useI18n();

  return (
    <section aria-label={t("กระเป๋าเงิน")} className="mx-4 mt-3 rounded-3xl border border-velvet-700 bg-[linear-gradient(160deg,var(--color-velvet-850),var(--color-velvet-900))] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-mist">{t("ยอดเงินคงเหลือ")}</p>
          <p className="mt-1.5 text-[1.875rem] leading-none font-semibold text-cream tabular-nums">
            <RollingNumber value={member.balance} prefix="฿" />
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-velvet-950 py-1 pr-3 pl-1.5 text-sm font-semibold text-gold-300 shadow-[inset_0_0_0_1px_var(--color-gold-700)]">
          <TierBadge tier={tier.id} size={20} />
          {tier.name}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link href={href("/wallet")} className="btn btn-gold">
          <ArrowDownToLine className="size-5" aria-hidden />
          {t("ฝากเงิน")}
        </Link>
        <Link href={href("/wallet")} className="btn btn-outline">
          <ArrowUpFromLine className="size-5" aria-hidden />
          {t("ถอนเงิน")}
        </Link>
      </div>
    </section>
  );
}
