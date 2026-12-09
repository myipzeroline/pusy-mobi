import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "ฝาก-ถอน" };

export default function WalletPage() {
  return (
    <ComingSoon
      emoji="bank"
      title="ระบบฝาก-ถอนกำลังจะเปิด"
      body="ตอนนี้ทักแอดมินทาง LINE เพื่อฝากหรือถอนได้ตลอด 24 ชั่วโมง ยอดเงินจะอัปเดตในกระเป๋าของคุณทันทีที่ทำรายการเสร็จ"
    />
  );
}
