import type { Metadata } from "next";
import objChest from "@/assets/art/obj-chest.webp";
import { ComingSoon } from "@/components/coming-soon";
import { languageAlternates, localizePath } from "@/i18n/config";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return {
    title: t("ฝาก-ถอน"),
    alternates: { canonical: localizePath(locale, "/wallet"), languages: languageAlternates("/wallet") },
  };
}

export default function WalletPage() {
  return (
    <ComingSoon
      art={objChest}
      title="ระบบฝาก-ถอนกำลังจะเปิด"
      body="ตอนนี้ทักแอดมินทาง LINE เพื่อฝากหรือถอนได้ตลอด 24 ชั่วโมง ยอดเงินจะอัปเดตในกระเป๋าของคุณทันทีที่ทำรายการเสร็จ"
    />
  );
}
