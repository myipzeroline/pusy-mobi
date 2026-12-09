import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "โปรโมชั่น" };

export default function PromotionsPage() {
  return (
    <ComingSoon
      emoji="wrapped-gift"
      title="หน้าโปรโมชั่นกำลังจะเปิด"
      body="ระหว่างนี้ดูโปรเด่นได้ที่แบนเนอร์หน้าแรก หรือทักแอดมินเพื่อสอบถามเงื่อนไขได้ตลอด 24 ชั่วโมง"
    />
  );
}
