"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { VIP_TIERS } from "@/lib/data";
import { tierIndexFor, useAppState } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Emoji } from "./emoji";
import { LanguageButton } from "./language-switcher";
import { TierBadge } from "./tier-badge";

export function AppHeader() {
  const { member } = useAppState();
  const { openAuth, openAccount } = useUI();
  const { t, href } = useI18n();
  const tier = member ? VIP_TIERS[tierIndexFor(member.turnover)] : null;

  return (
    <header className="sticky top-0 z-(--z-header) flex h-14 items-center justify-between gap-3 border-b border-gold-700 bg-[linear-gradient(180deg,var(--color-ruby-700),var(--color-ruby-800))] px-4">
      <Link href={href("/")} className="wordmark -my-2 py-2" aria-label={t("pussykh หน้าแรก")}>
        pussy<span className="kh">kh</span>
      </Link>

      <div className="flex items-center gap-2">
        <LanguageButton />
        {member && tier ? (
          <button
            type="button"
            onClick={openAccount}
            className="flex min-h-11 items-center gap-2 rounded-full bg-ruby-900 py-1 pr-3 pl-1 text-sm text-gold-300 shadow-[inset_0_0_0_1px_var(--color-gold-700)] transition-colors hover:bg-velvet-850"
            aria-label={t("บัญชีของฉัน ระดับ {tier}", { tier: tier.name })}
          >
            <span className="grid size-9 place-items-center rounded-full bg-velvet-800 shadow-[inset_0_0_0_2px_var(--color-gold-500)]">
              <Emoji name="cat-face" size={24} className="w-6" />
            </span>
            <TierBadge tier={tier.id} size={18} />
            <span className="font-semibold">{tier.name}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openAuth("login")}
            className="btn min-h-11 rounded-full px-4 text-[0.9375rem] text-cream shadow-[inset_0_0_0_1px_var(--color-gold-600)] hover:bg-ruby-900"
          >
            {t("เข้าสู่ระบบ")}
          </button>
        )}
      </div>
    </header>
  );
}
