import { ArrowDownToLine } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import objGifts from "@/assets/art/obj-gifts.webp";
import { ComingSoon } from "@/components/coming-soon";
import { Picture } from "@/components/picture";
import { languageAlternates, localizePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";
import { formatMoney } from "@/lib/format";
import { getPromotions, type Promotion } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    title: t("โปรโมชั่น"),
    alternates: { canonical: localizePath(locale, "/promotions"), languages: languageAlternates("/promotions") },
  };
}

const baht = (satang: number) => formatMoney(satang / 100, 0);

/** The promotions staff switched on in the back office (/promotions there), each with its deposit button. */
export default async function PromotionsPage() {
  const { locale, t, href } = await getI18n();
  const promotions = await getPromotions(locale);

  if (promotions.length === 0) {
    return <ComingSoon art={objGifts} title="ยังไม่มีโปรโมชั่นในตอนนี้" body="ติดตามโปรใหม่ได้ที่หน้านี้และแบนเนอร์หน้าแรก หรือทักแอดมินเพื่อสอบถามได้ตลอด 24 ชั่วโมง" />;
  }

  const terms = (p: Promotion) =>
    [
      p.bonusPercent > 0 ? t("โบนัส {pct}%", { pct: p.bonusPercent }) : null,
      p.bonusPercent > 0 && p.maxBonus > 0 ? t("สูงสุด ฿{amount}", { amount: baht(p.maxBonus) }) : null,
      p.minDeposit > 0 ? t("ฝากขั้นต่ำ ฿{amount}", { amount: baht(p.minDeposit) }) : null,
      p.turnoverX > 0 ? t("ทำยอดเล่น {x} เท่าก่อนถอน", { x: p.turnoverX }) : null,
      p.oncePerUser ? t("รับได้ครั้งเดียวต่อบัญชี") : null,
    ].filter((x): x is string => x !== null);

  return (
    <div className="px-4 pt-6 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="gold-type font-display text-[1.75rem] font-bold">{t("โปรโมชั่น")}</h1>
          <p className="mt-1 text-sm text-mist">{t("เลือกโปรตอนสร้างรายการฝาก โบนัสเข้าเกม pussy888 พร้อมยอดฝากเมื่ออนุมัติ")}</p>
        </div>
        <Image src={objGifts} alt="" sizes="5rem" preload className="h-auto w-20 shrink-0" />
      </div>

      <ul className="mt-5 flex flex-col gap-4">
        {promotions.map((p) => (
          <li key={p.id} className="overflow-hidden rounded-3xl border border-velvet-700 bg-velvet-900 p-4">
            {p.image ? (
              <Picture
                src={p.image}
                cdnWidth={900}
                alt=""
                width={1200}
                height={600}
                sizes="(min-width: 30rem) 28rem, 92vw"
                className="-mx-4 -mt-4 mb-4 aspect-[2/1] w-[calc(100%+2rem)] max-w-none object-cover"
              />
            ) : null}
            <h2 className="font-display text-xl font-semibold text-cream">{p.title}</h2>
            {p.summary ? <p className="mt-1 text-mist">{p.summary}</p> : null}
            {terms(p).length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {terms(p).map((term) => (
                  <li key={term} className="rounded-full border border-gold-700 px-2.5 py-1 text-xs text-gold-200">
                    {term}
                  </li>
                ))}
              </ul>
            ) : null}
            {p.details ? (
              <details className="mt-3 rounded-2xl bg-velvet-950 px-3 py-2 text-sm text-mist">
                <summary className="min-h-9 cursor-pointer py-1 font-medium text-cream">{t("เงื่อนไขโปรโมชั่น")}</summary>
                <p className="mt-1 pb-1 leading-relaxed whitespace-pre-line">{p.details}</p>
              </details>
            ) : null}
            <Link href={href(p.bonusPercent > 0 ? `/wallet?promo=${p.id}#deposit` : "/wallet#deposit")} className="btn btn-gold mt-4 min-h-11 w-full">
              <ArrowDownToLine className="size-5" aria-hidden />
              {p.bonusPercent > 0 ? t("ฝากเงินรับโปรนี้") : t("ฝากเงิน")}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
