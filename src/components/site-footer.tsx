"use client";

import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import sceneSkyline from "@/assets/art/scene-skyline.webp";
import { cx } from "@/lib/format";
import { useI18n } from "@/i18n/client";
import { setUserReducedMotion, useUserReducedMotion } from "@/lib/motion";
import { SITE } from "@/lib/site";
import { useSiteInfo } from "@/lib/site-info";
import { useUI } from "@/lib/ui";
import { LanguageRow } from "./language-switcher";
import { BrandMark } from "./brand-mark";

export function SiteFooter() {
  const { openContact } = useUI();
  const reduced = useUserReducedMotion();
  const motionLabelId = useId();
  const { t } = useI18n();
  const site = useSiteInfo();
  const lineId = site?.lineId || SITE.lineId;
  const brandName = site?.brand.name ?? SITE.name;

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

      <div className="mt-4 divide-y divide-velvet-800">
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

      <p className="mt-6 text-xs text-dust">© 2026 {brandName}</p>
    </footer>
  );
}
