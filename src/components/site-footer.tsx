"use client";

import { ChevronRight, Headset, Landmark, LockKeyhole, Zap, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, type ReactNode } from "react";
import sceneSkyline from "@/assets/art/scene-skyline.webp";
import { BankLogo } from "@/components/bank-logo";
import { cx } from "@/lib/format";
import { useI18n } from "@/i18n/client";
import { setUserReducedMotion, useUserReducedMotion } from "@/lib/motion";
import { SITE } from "@/lib/site";
import { useSiteInfo } from "@/lib/site-info";
import { useAppState } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { showWalletTab, type WalletTab } from "@/lib/wallet-tabs";
import { BANKS, BANK_NAMES } from "@/server/rules/banks";
import { LanguageRow } from "./language-switcher";
import { BrandMark } from "./brand-mark";

function Heading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="font-display text-base font-semibold text-cream">
      {children}
    </h2>
  );
}

/** One thing the site really does to keep members safe (no badges it cannot back). */
function Assurance({ Icon, title, detail }: { Icon: LucideIcon; title: string; detail: string }) {
  return (
    <li className="flex items-center gap-2.5 rounded-2xl border border-velvet-700 bg-velvet-950/60 p-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-velvet-800 text-gold-400">
        <Icon className="size-[1.125rem]" aria-hidden />
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[0.8125rem] font-semibold text-balance text-cream">{title}</span>
        <span className="mt-0.5 block text-xs text-balance text-dust">{detail}</span>
      </span>
    </li>
  );
}

const linkClass = "inline-flex min-h-9 items-center text-mist transition-colors hover:text-cream";

export function SiteFooter() {
  const { openContact, openAuth } = useUI();
  const { member } = useAppState();
  const reduced = useUserReducedMotion();
  const motionLabelId = useId();
  const payId = useId();
  const safeId = useId();
  const { t, href } = useI18n();
  const site = useSiteInfo();
  const lineId = site?.lineId || SITE.lineId;
  const brandName = site?.brand.name ?? SITE.name;
  const banks = site?.banks ?? BANKS.map((b) => b.code);
  const gateways = site?.gateways ?? [];

  // A wallet tab from the footer: on the wallet page itself the hash alone would not switch it.
  const walletLink = (tab: WalletTab, label: string) => (
    <Link href={href(`/wallet#${tab}`)} onClick={() => showWalletTab(tab)} className={linkClass}>
      {label}
    </Link>
  );

  return (
    <footer className="mt-12 bg-[linear-gradient(180deg,var(--color-velvet-950),var(--color-velvet-900)_5.5rem)] px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] text-sm text-mist">
      {/* The lobby closes on its night skyline: palaces under the moon, city lights glowing down into the footer */}
      <div className="footer-skyline" aria-hidden>
        <Image src={sceneSkyline} alt="" fill sizes="(min-width: 30rem) 34rem, 140vw" placeholder="blur" draggable={false} className="object-cover" />
      </div>
      <p className="wordmark text-[1.375rem]">
        <BrandMark logoClassName="h-20" />
      </p>
      <p className="mt-2 max-w-[36ch]">
        {site?.brand.tagline ?? t("เว็บเกม pussy888 สมัครด้วยเบอร์มือถือ ฝาก-ถอนอัตโนมัติ มีแอดมินดูแลตลอด 24 ชั่วโมง")}
      </p>

      {/* How members pay: the gateway members deposit through, and every bank they can link */}
      <section aria-labelledby={payId} className="mt-7">
        <Heading id={payId}>{t("วิธีการชำระเงิน")}</Heading>
        {gateways.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {gateways.map((g) => (
              <li key={g.label} className="flex items-center gap-2.5 rounded-2xl border border-gold-700/60 bg-velvet-950/60 py-2 pr-3.5 pl-2">
                {g.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={g.logo} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 shrink-0 object-contain" />
                ) : null}
                <span className="leading-tight">
                  <span className="block text-[0.8125rem] font-semibold text-cream">{g.label}</span>
                  <span className="block text-xs text-dust">{t("ฝาก QR เข้าอัตโนมัติ")}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <ul aria-label={t("ธนาคารที่รองรับ")} className="mt-3 grid grid-cols-7 gap-x-1.5 gap-y-2">
          {banks.map((code) => (
            <li key={code} className="grid place-items-center" title={t(BANK_NAMES[code] ?? code)}>
              <BankLogo code={code} size={38} className="drop-shadow-[0_2px_4px_oklch(0.05_0.02_18/0.5)]" />
              <span className="sr-only">{t(BANK_NAMES[code] ?? code)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* What the site really does to keep money and data safe */}
      <section aria-labelledby={safeId} className="mt-7">
        <Heading id={safeId}>{t("ความปลอดภัย")}</Heading>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          <Assurance Icon={LockKeyhole} title={t("SSL ปลอดภัย")} detail={t("เชื่อมต่อแบบเข้ารหัส HTTPS")} />
          {gateways.length > 0 ? <Assurance Icon={Zap} title={t("ฝาก QR อัตโนมัติ")} detail={t("เครดิตเข้าเกมทันที 24 ชม.")} /> : null}
          <Assurance Icon={Landmark} title={t("ถอนเข้าบัญชีของคุณ")} detail={t("โอนเข้าบัญชีที่ผูกไว้เท่านั้น")} />
          <Assurance Icon={Headset} title={t("แอดมินดูแล 24 ชม.")} detail={`LINE ${lineId}`} />
        </ul>
      </section>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-velvet-700 p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-coral text-sm font-bold text-coral">
          18+
        </span>
        <p>
          {t(
            "สำหรับผู้มีอายุ 18 ปีขึ้นไปเท่านั้น เล่นอย่างมีสติ กำหนดงบก่อนเล่นทุกครั้ง และหยุดพักเมื่อรู้สึกว่าเล่นมากเกินไป",
          )}
        </p>
      </div>

      {/* Where everything is, in three short columns */}
      <nav aria-label={t("ลิงก์ในเว็บ")} className="mt-7 grid grid-cols-3 gap-3 border-t border-velvet-800 pt-5">
        <div>
          <Heading>{t("ฝาก-ถอน")}</Heading>
          <ul className="mt-1.5">
            <li>{walletLink("deposit", t("ฝากเงิน"))}</li>
            <li>{walletLink("withdraw", t("ถอนเงิน"))}</li>
            <li>{walletLink("history", t("ประวัติ"))}</li>
          </ul>
        </div>
        <div>
          <Heading>{t("กิจกรรม")}</Heading>
          <ul className="mt-1.5">
            <li>
              <Link href={href("/promotions")} className={linkClass}>
                {t("โปรโมชั่น")}
              </Link>
            </li>
            <li>
              <Link href={href("/#wheel")} className={linkClass}>
                {t("วงล้อนำโชค")}
              </Link>
            </li>
            <li>
              <Link href={href("/#referral")} className={linkClass}>
                {t("ชวนเพื่อน")}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <Heading>{t("บัญชี")}</Heading>
          <ul className="mt-1.5">
            {member ? (
              <li>{walletLink("account", t("บัญชีของฉัน"))}</li>
            ) : (
              <>
                <li>
                  <button type="button" onClick={() => openAuth("register")} className={linkClass}>
                    {t("สมัครสมาชิก")}
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openAuth("login")} className={linkClass}>
                    {t("เข้าสู่ระบบ")}
                  </button>
                </li>
              </>
            )}
            <li>
              <button type="button" onClick={openContact} className={linkClass}>
                {t("ติดต่อแอดมิน")}
              </button>
            </li>
          </ul>
        </div>
      </nav>

      <div className="mt-4 divide-y divide-velvet-800 border-t border-velvet-800">
        <LanguageRow />

        <button
          type="button"
          onClick={openContact}
          className="flex min-h-12 w-full items-center justify-between gap-3 text-left transition-colors hover:text-cream"
        >
          <span>{t("ติดต่อแอดมิน")}</span>
          <span className="flex items-center gap-1 text-cream">
            LINE {lineId}
            <ChevronRight className="size-4 text-dust" aria-hidden />
          </span>
        </button>

        <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3">
          <span id={motionLabelId}>{t("ลดภาพเคลื่อนไหว")}</span>
          <button
            type="button"
            role="switch"
            aria-checked={reduced}
            aria-labelledby={motionLabelId}
            onClick={() => setUserReducedMotion(!reduced)}
            className={cx(
              "relative h-7 w-12 shrink-0 rounded-full transition-colors",
              reduced ? "bg-gold-500" : "bg-velvet-700",
            )}
          >
            <span
              className={cx(
                "absolute top-0.5 left-0.5 size-6 rounded-full bg-cream shadow-[0_1px_3px_oklch(0.05_0.02_18/0.5)] transition-transform duration-200",
                reduced && "translate-x-5",
              )}
            />
          </button>
        </label>
      </div>

      <p className="mt-6 text-xs text-dust">
        © 2026 {brandName} · {t("สงวนลิขสิทธิ์")}
      </p>
    </footer>
  );
}
