import type { Metadata } from "next";
import objGifts from "@/assets/art/obj-gifts.webp";
import { ComingSoon } from "@/components/coming-soon";
import { languageAlternates, localizePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    title: t("โปรโมชั่น"),
    alternates: { canonical: localizePath(locale, "/promotions"), languages: languageAlternates("/promotions") },
  };
}

export default function PromotionsPage() {
  return (
    <ComingSoon
      art={objGifts}
      title="หน้าโปรโมชั่นกำลังจะเปิด"
      body="ระหว่างนี้ดูโปรเด่นได้ที่แบนเนอร์หน้าแรก หรือทักแอดมินเพื่อสอบถามเงื่อนไขได้ตลอด 24 ชั่วโมง"
    />
  );
}
