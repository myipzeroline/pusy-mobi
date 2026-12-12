"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useI18n } from "@/i18n/client";
import { formatMoney } from "@/lib/format";
import { refreshMember, useAppState } from "@/lib/store";

const baht = (satang: number) => formatMoney(satang / 100, satang % 100 === 0 ? 0 : 2);

/**
 * Tells the member once when staff decide a deposit or withdrawal (or a gateway pays it), on whatever
 * page they are: what this browser has already shown is remembered. While something waits for staff,
 * the member's state is asked for again every 20 seconds, so the news arrives without a reload.
 */
export function ReviewNotices() {
  const { member } = useAppState();
  const { t } = useI18n();

  useEffect(() => {
    if (!member) return;
    const key = `pm-reviews-${member.id}`;
    const seen = Number(window.localStorage.getItem(key) ?? 0);
    const latest = member.recentReviews.reduce((m, r) => Math.max(m, r.at), seen);
    if (!seen) {
      // First visit from this browser: nothing old is replayed.
      window.localStorage.setItem(key, String(latest || Date.now()));
      return;
    }
    for (const r of member.recentReviews.filter((x) => x.at > seen).reverse()) {
      const amount = baht(r.amount);
      const why = r.note ? { description: r.note } : undefined;
      if (r.kind === "withdraw" && r.status === "approved") toast.success(t("ถอนเงิน ฿{amount} สำเร็จ โอนเข้าบัญชีของคุณแล้ว", { amount }));
      else if (r.kind === "withdraw") toast.error(t("รายการถอน ฿{amount} ไม่ผ่าน คืนเครดิตเข้าเกมให้แล้ว", { amount }), why);
      else if (r.status === "approved") toast.success(t("ฝากเงิน ฿{amount} ผ่านการตรวจแล้ว เครดิตเข้าเกมเรียบร้อย", { amount }));
      else toast.error(t("รายการฝาก ฿{amount} ไม่ผ่านการตรวจ", { amount }), why);
    }
    if (latest > seen) window.localStorage.setItem(key, String(latest));
  }, [member, t]);

  const waiting = !!member && (member.withdrawalsPending > 0 || member.pendingDeposit?.status === "pending");
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refreshMember();
    }, 20_000);
    return () => clearInterval(timer);
  }, [waiting]);

  return null;
}
