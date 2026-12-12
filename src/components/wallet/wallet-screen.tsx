"use client";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  Copy,
  Gift,
  History,
  ImageUp,
  KeyRound,
  Landmark,
  LoaderCircle,
  Ticket,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { GameAccountCard } from "@/components/game-account";
import { Emoji } from "@/components/emoji";
import { useI18n } from "@/i18n/client";
import { cx, formatCountdown, formatMoney } from "@/lib/format";
import { useTier } from "@/lib/levels";
import { useSiteInfo } from "@/lib/site-info";
import { refreshMember, setMember, totalBalance, useAppState, type Member } from "@/lib/store";
import { useClockSeconds } from "@/lib/time";
import { useUI } from "@/lib/ui";
import { WALLET_TABS, isWalletTab, onWalletTab, type WalletTab } from "@/lib/wallet-tabs";
import {
  cancelDepositAction,
  changePasswordAction,
  claimAction,
  confirmDepositAction,
  createDepositAction,
  historyAction,
  setBankAction,
  uploadSlipAction,
  voucherAction,
  withdrawAction,
  type Result,
} from "@/server/actions";
import type { HistoryRow } from "@/server/member";
import type { Promotion } from "@/server/public";
import { BANKS, BANK_NAMES } from "@/server/rules/banks";

const baht = (satang: number, decimals: 0 | 2 = 2) => formatMoney(satang / 100, decimals);

/** Run an action, toast what it says, and take the member state it returns. */
function useRun() {
  const { t } = useI18n();
  const { openAuth } = useUI();
  const [busy, setBusy] = useState<string | null>(null);
  async function run<T>(key: string, action: () => Promise<Result<T>>, onDone?: (r: Extract<Result<T>, { ok: true }>) => void) {
    setBusy(key);
    try {
      const r = await action();
      if (!r.ok) {
        toast.error(t(r.message, r.vars));
        if (r.login) {
          setMember(null);
          openAuth("login");
        } else {
          // The server may have moved on (a deposit expired, staff already reviewed it): show what it has now.
          void refreshMember();
        }
        return;
      }
      if (r.member !== undefined) setMember(r.member);
      if (r.message) toast.success(t(r.message, r.vars));
      onDone?.(r as Extract<Result<T>, { ok: true }>);
    } catch {
      toast.error(t("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้ง"));
    } finally {
      setBusy(null);
    }
  }
  return { busy, run };
}

function Card({ id, icon, title, children, className }: { id?: string; icon: ReactNode; title: string; children: ReactNode; className?: string }) {
  const headingId = useId();
  return (
    <section id={id} aria-labelledby={headingId} className={cx("scroll-mt-20 rounded-3xl border border-velvet-700 bg-velvet-900 p-4", className)}>
      <h2 id={headingId} className="flex items-center gap-2 font-display text-lg font-semibold text-cream">
        <span className="text-gold-400">{icon}</span>
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** A tab's content on the velvet board; the tab itself names it. */
function Panel({ children }: { children: ReactNode }) {
  return <div className="rounded-3xl border border-velvet-700 bg-velvet-900 p-4">{children}</div>;
}

const TAB_INFO: Record<WalletTab, { label: string; Icon: LucideIcon }> = {
  deposit: { label: "ฝากเงิน", Icon: ArrowDownToLine },
  withdraw: { label: "ถอนเงิน", Icon: ArrowUpFromLine },
  rewards: { label: "รางวัล", Icon: Gift },
  history: { label: "ประวัติ", Icon: History },
  account: { label: "บัญชี", Icon: UserRound },
};

/** The tab the address asks for (/wallet#withdraw), else Deposit. */
function tabFromAddress(): WalletTab {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  return isWalletTab(hash) ? hash : "deposit";
}

/** Header height (h-16): the tabs stick right under it. */
const HEADER_PX = 64;

/**
 * From deep in a long tab, scroll back so the tabs sit under the header and the new tab starts at its
 * top. `anchor` marks where the tabs rest before they stick (the sticky bar itself always reads 64).
 */
function raiseTabs(anchor: HTMLElement | null) {
  if (anchor && anchor.getBoundingClientRect().top < HEADER_PX) anchor.scrollIntoView({ block: "start" });
}

/**
 * Deposit, withdraw, rewards, history and the member's account, one tab at a time under a short balance,
 * so nothing needs scrolling past. The tabs stay under the header while a long one scrolls.
 */
export function WalletScreen({ promotions }: { promotions: Promotion[] }) {
  const { member, loaded } = useAppState();
  const { openAuth } = useUI();
  const { t } = useI18n();
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const anchorRef = useRef<HTMLDivElement>(null);
  // The tabs are drawn only in the browser (once the member loads), so the address can choose one.
  const [tab, setTab] = useState<WalletTab>(() => (typeof window === "undefined" ? "deposit" : tabFromAddress()));

  function select(next: WalletTab) {
    setTab(next);
    raiseTabs(anchorRef.current);
    // Keep the address in step without a new history entry, so a refresh or a shared link opens the same tab.
    const url = new URL(window.location.href);
    url.hash = next === "deposit" ? "" : next;
    window.history.replaceState(null, "", url);
  }

  // The account sheet's Deposit / Withdraw while this page is open, and hash changes from Back/Forward.
  useEffect(() => {
    const off = onWalletTab((next) => {
      setTab(next);
      raiseTabs(anchorRef.current);
    });
    const onHash = () => setTab(tabFromAddress());
    window.addEventListener("hashchange", onHash);
    return () => {
      off();
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const count = WALLET_TABS.length;
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % count
        : event.key === "ArrowLeft"
          ? (index - 1 + count) % count
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? count - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    select(WALLET_TABS[next]);
    tabRefs.current[next]?.focus();
  }

  if (!loaded) {
    return (
      <div className="flex flex-col gap-4 px-4 pt-4" aria-busy="true">
        <div className="h-40 rounded-3xl bg-velvet-900" />
        <div className="h-56 rounded-3xl bg-velvet-900" />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="px-4 pt-10 text-center">
        <Emoji name="money-bag" size={96} className="mx-auto w-24" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-cream">{t("ฝาก-ถอน")}</h1>
        <p className="mt-2 text-mist">{t("เข้าสู่ระบบเพื่อฝาก ถอน และดูยูสเซอร์เข้าแอป pussy888")}</p>
        <div className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-3">
          <button type="button" onClick={() => openAuth("register")} className="btn btn-lg btn-ruby gloss">
            {t("สมัครสมาชิก")}
          </button>
          <button type="button" onClick={() => openAuth("login")} className="btn btn-lg btn-outline">
            {t("เข้าสู่ระบบ")}
          </button>
        </div>
      </div>
    );
  }

  // A dot on a tab that is waiting on the member, spelled out for screen readers.
  const waiting: Partial<Record<WalletTab, string>> = {};
  if (member.pendingDeposit) waiting.deposit = t("มีรายการฝากค้างอยู่");
  if (member.cashback >= 100 || member.affiliate >= 100) waiting.rewards = t("มีรางวัลให้รับ");

  const panel = (id: WalletTab, content: ReactNode) => (
    // No display classes here: they would override the hidden attribute.
    <div role="tabpanel" id={`${baseId}-panel-${id}`} aria-labelledby={`${baseId}-tab-${id}`} hidden={tab !== id}>
      {content}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
      <h1 className="sr-only">{t("ฝาก-ถอน")}</h1>
      <BalanceCard member={member} />

      {/* Where the tabs rest before they stick; -mb-4 cancels the column gap it would add */}
      <div ref={anchorRef} aria-hidden className="-mb-4 scroll-mt-16" />
      <div className="sticky top-16 z-(--z-sticky) -mx-4 bg-velvet-950 px-4 py-2">
        <div role="tablist" aria-label={t("เมนูฝาก-ถอน")} className="grid grid-cols-5 gap-1 rounded-2xl border border-velvet-700 bg-velvet-900 p-1">
          {WALLET_TABS.map((id, i) => {
            const { label, Icon } = TAB_INFO[id];
            const selected = tab === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onKeyDown={(event) => onTabKeyDown(event, i)}
                onClick={() => select(id)}
                className="game-tab relative flex min-h-[3.75rem] flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-[0.75rem] leading-tight font-semibold"
              >
                <Icon className="size-5" aria-hidden />
                <span className="text-balance">{t(label)}</span>
                {waiting[id] ? (
                  <>
                    <span className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-gold-400 shadow-[0_0_0_2px_var(--color-velvet-900)]" aria-hidden />
                    <span className="sr-only">{waiting[id]}</span>
                  </>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {panel("deposit", <DepositCard member={member} promotions={promotions} />)}
      {panel("withdraw", <WithdrawCard member={member} />)}
      {panel("rewards", <RewardsCard member={member} />)}
      {panel("history", <HistoryCard />)}
      {panel(
        "account",
        <div className="flex flex-col gap-4">
          <GameAccountCard />
          <PasswordCard />
        </div>,
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- balance */

function BalanceCard({ member }: { member: Member }) {
  const { t } = useI18n();
  const unknown = member.gameBalance === null && member.game !== null;
  return (
    <section aria-label={t("ยอดเงิน")} className="rounded-3xl border border-gold-700 bg-[linear-gradient(160deg,var(--color-ruby-800),var(--color-velvet-900))] p-4">
      <p className="text-sm text-mist">{t("ยอดเงินคงเหลือ")}</p>
      <p className="mt-1 text-[2rem] leading-none font-semibold text-cream tabular-nums">{unknown ? "-" : `฿${baht(totalBalance(member))}`}</p>
      {member.gameCredits !== null ? (
        <p className="mt-1.5 text-sm text-mist">{t("ในแอป pussy888 เห็น {n} เครดิต", { n: formatMoney(member.gameCredits / 100) })}</p>
      ) : unknown ? (
        <p className="mt-1.5 text-sm text-mist">{t("อ่านยอดจากระบบเกมไม่ได้ชั่วคราว ลองใหม่อีกครั้ง")}</p>
      ) : null}
      {member.siteBalance > 0 ? (
        <p className="mt-1 text-xs text-gold-300">{t("กำลังเติมเข้าเกม ฿{amount}", { amount: baht(member.siteBalance) })}</p>
      ) : null}
      {/* Points, cashback and referral earnings live on the Rewards tab; the turnover still owed, on Withdraw */}
    </section>
  );
}

/* ---------------------------------------------------------------- deposit */

const QUICK = [100, 300, 500, 1000];

function DepositCard({ member, promotions }: { member: Member; promotions: Promotion[] }) {
  const { t } = useI18n();
  const site = useSiteInfo();
  const { busy, run } = useRun();
  const [amount, setAmount] = useState("");
  const bonusPromos = promotions.filter((p) => p.bonusPercent > 0);
  // Rendered only in the browser (after the member loads), so the address can choose the promotion: /wallet?promo=3#deposit
  const [promotionId, setPromotionId] = useState<number | null>(() => {
    const wanted = Number(new URLSearchParams(window.location.search).get("promo"));
    return bonusPromos.some((p) => p.id === wanted) ? wanted : null;
  });
  const pending = member.pendingDeposit;
  const wallet = site?.wallet;

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isInteger(value) || value <= 0) {
      toast.error(t("กรอกจำนวนเงินเป็นบาทเต็ม"));
      return;
    }
    void run("create", () => createDepositAction({ amount: value, promotionId }));
  }

  return (
    <Panel>
      {pending ? (
        <PendingDeposit deposit={pending} busy={busy} run={run} />
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[0.9375rem] font-medium text-cream">{t("จำนวนเงิน (บาท)")}</span>
            <input
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 7))}
              placeholder={wallet ? t("ขั้นต่ำ {min} บาท", { min: baht(wallet.depositMin, 0) }) : "100"}
              className="field-input text-lg tabular-nums"
            />
          </label>
          <div className="grid grid-cols-4 gap-2">
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => setAmount(String(q))} className={cx("btn min-h-11 text-sm", amount === String(q) ? "btn-gold" : "btn-outline")}>
                {q.toLocaleString("en-US")}
              </button>
            ))}
          </div>
          {bonusPromos.length > 0 ? (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-[0.9375rem] font-medium text-cream">{t("รับโปรโมชั่น")}</legend>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-velvet-700 px-3 text-sm text-mist">
                <input type="radio" name="promo" checked={promotionId === null} onChange={() => setPromotionId(null)} className="size-5 accent-gold-400" />
                {t("ไม่รับโปรโมชั่น")}
              </label>
              {bonusPromos.map((p) => (
                <label key={p.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-velvet-700 px-3 py-2.5 text-sm">
                  <input type="radio" name="promo" checked={promotionId === p.id} onChange={() => setPromotionId(p.id)} className="mt-0.5 size-5 shrink-0 accent-gold-400" />
                  <span>
                    <span className="block font-semibold text-cream">{p.title}</span>
                    <span className="block text-xs text-mist">
                      {t("โบนัส {pct}%", { pct: p.bonusPercent })}
                      {p.maxBonus > 0 ? ` · ${t("สูงสุด ฿{amount}", { amount: baht(p.maxBonus, 0) })}` : ""}
                      {p.minDeposit > 0 ? ` · ${t("ฝากขั้นต่ำ ฿{amount}", { amount: baht(p.minDeposit, 0) })}` : ""}
                      {p.turnoverX > 0 ? ` · ${t("ทำยอดเล่น {x} เท่าก่อนถอน", { x: p.turnoverX })}` : ""}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
          ) : null}
          <button type="submit" disabled={busy !== null} className="btn btn-lg btn-gold w-full">
            {busy === "create" ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <ArrowDownToLine className="size-5" aria-hidden />}
            {t("สร้างรายการฝาก")}
          </button>
          <p className="text-xs text-dust">
            {t("ระบบจะแสดงบัญชีให้โอนและยอดที่ต้องโอน เมื่อเจ้าหน้าที่ตรวจแล้ว เครดิตจะเข้าเกม pussy888 อัตโนมัติ")}
          </p>
        </form>
      )}
    </Panel>
  );
}

function PendingDeposit({
  deposit,
  busy,
  run,
}: {
  deposit: NonNullable<Member["pendingDeposit"]>;
  busy: string | null;
  run: ReturnType<typeof useRun>["run"];
}) {
  const { t } = useI18n();
  const site = useSiteInfo();
  const now = useClockSeconds(deposit.status === "awaiting");
  const left = now === null ? null : Math.max(0, Math.round(deposit.expiresAt / 1000 - now));
  const [file, setFile] = useState<File | null>(null);
  const inputId = useId();

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("คัดลอก{what}แล้ว", { what: t(what) }));
    } catch {
      toast.error(t("คัดลอกไม่สำเร็จ"));
    }
  }

  if (deposit.status === "pending") {
    return (
      <div role="status" className="flex items-center gap-3 rounded-2xl bg-velvet-950 p-3">
        <LoaderCircle className="size-6 shrink-0 animate-spin text-gold-400" aria-hidden />
        <div>
          <p className="font-semibold text-cream">{t("รอเจ้าหน้าที่ตรวจสอบ ฿{amount}", { amount: baht(deposit.amount) })}</p>
          <p className="text-sm text-mist">{t("เครดิตจะเข้าเกม pussy888 อัตโนมัติเมื่ออนุมัติ")}</p>
        </div>
      </div>
    );
  }

  if (left === 0) {
    return (
      <div className="flex flex-col gap-3">
        <p role="status" className="rounded-2xl bg-velvet-950 p-3 text-sm text-mist">
          {t("รายการฝาก ฿{amount} หมดเวลาโอนแล้ว ถ้าโอนไปแล้วกรุณาติดต่อแอดมินพร้อมสลิป", { amount: baht(deposit.amount) })}
        </p>
        <button type="button" disabled={busy !== null} onClick={() => void run("cancel", () => cancelDepositAction(deposit.id))} className="btn btn-lg btn-gold w-full">
          {busy === "cancel" ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <ArrowDownToLine className="size-5" aria-hidden />}
          {t("สร้างรายการฝากใหม่")}
        </button>
      </div>
    );
  }

  const bank = deposit.bank;
  const amountText = (deposit.amount / 100).toFixed(2);
  const needSlip = !!site?.wallet.slipRequired && !deposit.hasSlip;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-mist">{t("โอนยอดนี้ให้ตรงทุกสตางค์ เพื่อให้ตรวจสอบได้เร็ว")}</p>
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-velvet-950 py-2 pr-1 pl-4">
        <span className="font-display text-[1.75rem] font-bold text-gold-300 tabular-nums">฿{baht(deposit.amount)}</span>
        <button type="button" onClick={() => copy(amountText, "ยอดเงิน")} className="btn btn-ghost min-h-11 text-sm">
          <Copy className="size-4" aria-hidden />
          {t("คัดลอก")}
        </button>
      </div>
      {bank ? (
        <dl className="flex flex-col gap-1 rounded-2xl border border-velvet-700 p-3 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-mist">{t("ธนาคาร")}</dt>
            <dd className="text-right font-semibold text-cream">{t(BANK_NAMES[bank.bank] ?? bank.bank)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-mist">{t("เลขบัญชี")}</dt>
            <dd className="flex items-center gap-1 font-mono font-semibold text-cream">
              {bank.account}
              <button type="button" onClick={() => copy(bank.account, "เลขบัญชี")} className="grid size-11 place-items-center rounded-xl text-mist hover:text-cream" aria-label={t("คัดลอกเลขบัญชี")}>
                <Copy className="size-4" aria-hidden />
              </button>
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-mist">{t("ชื่อบัญชี")}</dt>
            <dd className="text-right font-semibold text-cream">{bank.name}</dd>
          </div>
        </dl>
      ) : null}
      {left !== null ? (
        <p className={cx("text-sm", left < 120 ? "text-coral" : "text-mist")}>{t("โอนภายใน {time}", { time: formatCountdown(left) })}</p>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="btn btn-outline min-h-11 w-full cursor-pointer text-sm">
          <ImageUp className="size-4" aria-hidden />
          {deposit.hasSlip ? t("เปลี่ยนรูปสลิป") : file ? file.name : t("เลือกรูปสลิปการโอน")}
        </label>
        <input id={inputId} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        {file ? (
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => {
              const form = new FormData();
              form.set("depositId", String(deposit.id));
              form.set("slip", file);
              void run("slip", () => uploadSlipAction(form), () => setFile(null));
            }}
            className="btn btn-gold min-h-11 w-full text-sm"
          >
            {busy === "slip" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <ImageUp className="size-4" aria-hidden />}
            {t("อัปโหลดสลิป")}
          </button>
        ) : null}
        {deposit.hasSlip ? (
          <p className="flex items-center gap-1.5 text-sm text-jade">
            <Check className="size-4" aria-hidden />
            {t("แนบสลิปแล้ว")}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        disabled={busy !== null || needSlip}
        onClick={() => void run("confirm", () => confirmDepositAction(deposit.id))}
        className="btn btn-lg btn-ruby gloss w-full"
      >
        {busy === "confirm" ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <Check className="size-5" aria-hidden />}
        {t("ฉันโอนแล้ว แจ้งเจ้าหน้าที่")}
      </button>
      {needSlip ? <p className="-mt-1 text-center text-xs text-dust">{t("แนบสลิปการโอนก่อนกดยืนยัน")}</p> : null}
      <button type="button" disabled={busy !== null} onClick={() => void run("cancel", () => cancelDepositAction(deposit.id))} className="btn btn-ghost min-h-11 w-full text-sm">
        <X className="size-4" aria-hidden />
        {t("ยกเลิกรายการนี้")}
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- withdraw */

function WithdrawCard({ member }: { member: Member }) {
  const { t } = useI18n();
  const site = useSiteInfo();
  const { busy, run } = useRun();
  const [amount, setAmount] = useState("");
  const wallet = site?.wallet;

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isInteger(value) || value <= 0) {
      toast.error(t("กรอกจำนวนเงินเป็นบาทเต็ม"));
      return;
    }
    void run("withdraw", () => withdrawAction({ amount: value }), () => setAmount(""));
  }

  return (
    <Panel>
      {member.turnoverRequired > 0 ? (
        // Why a withdrawal may be refused, where the member is about to ask for one
        <p className="mb-3 rounded-2xl border border-gold-700 bg-velvet-950 px-3 py-2.5 text-sm leading-relaxed text-mist">
          {t("ต้องทำยอดเล่นอีก ฿{amount} จากโบนัสก่อนถอนเงิน (อัปเดตจากรายงานเกมทุก 10 นาที)", { amount: baht(member.turnoverRequired) })}
        </p>
      ) : null}
      {member.bank ? (
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-2xl bg-velvet-950 p-3 text-sm">
            <Landmark className="size-5 shrink-0 text-gold-400" aria-hidden />
            <div className="min-w-0">
              <p className="font-semibold text-cream">{t(BANK_NAMES[member.bank.code] ?? member.bank.code)}</p>
              <p className="text-mist tabular-nums">
                {member.bank.account} · {member.bank.name}
              </p>
            </div>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-[0.9375rem] font-medium text-cream">{t("จำนวนเงินที่ถอน (บาท)")}</span>
            <input
              inputMode="numeric"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 7))}
              placeholder={wallet ? t("ขั้นต่ำ {min} บาท", { min: baht(wallet.withdrawMin, 0) }) : "100"}
              className="field-input text-lg tabular-nums"
            />
          </label>
          <button type="submit" disabled={busy !== null} className="btn btn-lg btn-outline w-full">
            {busy === "withdraw" ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <ArrowUpFromLine className="size-5" aria-hidden />}
            {t("ถอนเงิน")}
          </button>
          <ul className="flex flex-col gap-1 text-xs text-dust">
            <li>{t("ออกจากเกมในแอป pussy888 ก่อนกดถอน ระบบดึงเครดิตออกจากเกมก่อนส่งคำขอ")}</li>
            {wallet ? <li>{t("ถอนได้ครั้งละ ฿{min} ถึง ฿{max} วันละ {n} ครั้ง", { min: baht(wallet.withdrawMin, 0), max: baht(wallet.withdrawMax, 0), n: wallet.withdrawPerDay })}</li> : null}
            <li>{t("เงินโอนเข้าบัญชีที่ผูกไว้เท่านั้น ต้องการเปลี่ยนบัญชีกรุณาติดต่อแอดมิน")}</li>
          </ul>
        </form>
      ) : (
        <BankForm />
      )}
    </Panel>
  );
}

function BankForm() {
  const { t } = useI18n();
  const { busy, run } = useRun();
  const [bankCode, setBankCode] = useState("");
  const [account, setAccount] = useState("");
  const [name, setName] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run("bank", () => setBankAction({ bankCode, account, name }));
      }}
      className="flex flex-col gap-3"
    >
      <p className="text-sm text-mist">{t("ผูกบัญชีธนาคารที่จะรับเงินถอน ชื่อบัญชีต้องตรงกับชื่อของคุณ ตั้งได้ครั้งเดียว")}</p>
      <label className="block">
        <span className="mb-1.5 block text-[0.9375rem] font-medium text-cream">{t("ธนาคาร")}</span>
        <select value={bankCode} onChange={(e) => setBankCode(e.target.value)} className="field-input">
          <option value="">{t("เลือกธนาคาร")}</option>
          {BANKS.map((b) => (
            <option key={b.code} value={b.code}>
              {t(BANK_NAMES[b.code] ?? b.code)}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[0.9375rem] font-medium text-cream">{t("เลขบัญชี")}</span>
        <input inputMode="numeric" value={account} onChange={(e) => setAccount(e.target.value.replace(/\D/g, "").slice(0, 15))} className="field-input tabular-nums" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-[0.9375rem] font-medium text-cream">{t("ชื่อ-นามสกุลตามบัญชี")}</span>
        <input value={name} onChange={(e) => setName(e.target.value.slice(0, 100))} autoComplete="name" className="field-input" />
      </label>
      <button type="submit" disabled={busy !== null} className="btn btn-lg btn-gold w-full">
        {busy === "bank" ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <Landmark className="size-5" aria-hidden />}
        {t("บันทึกบัญชีรับเงิน")}
      </button>
    </form>
  );
}

/* ---------------------------------------------------------------- rewards */

function RewardsCard({ member }: { member: Member }) {
  const { t } = useI18n();
  const site = useSiteInfo();
  // While VIP levels are on, the member's level sets the cashback rate.
  const tier = useTier(member);
  const cashbackBp = tier ? tier.tier.cashbackBp : (site?.rewards.cashbackBp ?? 0);
  const { busy, run } = useRun();
  const [code, setCode] = useState("");
  return (
    <Panel>
      <p className="mb-3 flex items-center justify-between rounded-2xl bg-velvet-950 px-3 py-2.5 text-sm">
        <span className="text-mist">{t("แต้มสะสม")}</span>
        <span className="font-semibold text-gold-300 tabular-nums">{member.points.toLocaleString("en-US")}</span>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-velvet-950 p-3">
          <p className="text-xs text-dust">{t("คืนยอดเสียรายสัปดาห์")}</p>
          <p className="mt-0.5 text-lg font-semibold text-cream tabular-nums">฿{baht(member.cashback)}</p>
          <button type="button" disabled={busy !== null || member.cashback < 100} onClick={() => void run("cashback", () => claimAction("cashback"))} className="btn btn-gold mt-2 min-h-11 w-full text-sm">
            {busy === "cashback" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
            {t("รับเข้าเกม")}
          </button>
        </div>
        <div className="rounded-2xl bg-velvet-950 p-3">
          <p className="text-xs text-dust">{t("ค่าแนะนำเพื่อน")}</p>
          <p className="mt-0.5 text-lg font-semibold text-cream tabular-nums">฿{baht(member.affiliate)}</p>
          <button type="button" disabled={busy !== null || member.affiliate < 100} onClick={() => void run("affiliate", () => claimAction("affiliate"))} className="btn btn-gold mt-2 min-h-11 w-full text-sm">
            {busy === "affiliate" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
            {t("รับเข้าเกม")}
          </button>
        </div>
      </div>
      {cashbackBp > 0 ? (
        <p className="mt-2 text-xs text-dust">{t("คืน {pct}% ของยอดเสียสุทธิทุกสัปดาห์ (จันทร์ถึงอาทิตย์) จ่ายหลังจบสัปดาห์", { pct: cashbackBp / 100 })}</p>
      ) : null}
      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void run("voucher", () => voucherAction(code), () => setCode(""));
        }}
      >
        <label className="sr-only" htmlFor="voucher-code">
          {t("รหัสคูปอง")}
        </label>
        <input id="voucher-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20))} placeholder={t("รหัสคูปอง")} className="field-input min-w-0 flex-1 uppercase" />
        <button type="submit" disabled={busy !== null || code.length < 4} className="btn btn-outline min-h-11 shrink-0 px-4 text-sm">
          {busy === "voucher" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Ticket className="size-4" aria-hidden />}
          {t("ใช้คูปอง")}
        </button>
      </form>
    </Panel>
  );
}

/* ---------------------------------------------------------------- history */

const KIND_LABEL: Record<string, string> = {
  deposit: "ฝากเงิน",
  withdraw: "ถอนเงิน",
  bonus: "โบนัสโปรโมชั่น",
  voucher: "คูปอง",
  adjust: "ปรับยอดโดยเจ้าหน้าที่",
  game: "รางวัลกิจกรรม",
  level_bonus: "โบนัสเลื่อนระดับ VIP",
  cashback_claim: "รับยอดเงินคืน",
  aff_transfer: "รับค่าแนะนำเพื่อน",
  "cashback:cashback_earn": "คืนยอดเสีย",
  "affiliate:aff_earn": "ค่าแนะนำเพื่อน",
};
const STATUS_LABEL: Record<string, string> = { pending: "รอตรวจ", approved: "สำเร็จ", rejected: "ไม่อนุมัติ", expired: "หมดเวลา", done: "สำเร็จ" };

function HistoryCard() {
  const { t, locale } = useI18n();
  const [rows, setRows] = useState<HistoryRow[] | null>(null);
  const { member } = useAppState();
  const key = member ? `${member.siteBalance}:${member.pendingDeposit?.status ?? ""}:${member.withdrawalsToday}:${member.cashback}:${member.affiliate}` : "";

  useEffect(() => {
    let alive = true;
    void historyAction().then((r) => {
      if (alive && r.ok) setRows(r.data.rows.filter((x) => !(x.kind === "tx" && (x.type.endsWith(":cashback_claim") || x.type.endsWith(":aff_transfer")))));
    });
    return () => {
      alive = false;
    };
  }, [key]);

  const date = new Intl.DateTimeFormat(locale === "th" ? "th-TH" : locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <Panel>
      {rows === null ? (
        <div className="h-24 rounded-2xl bg-velvet-950" aria-busy="true" />
      ) : rows.length === 0 ? (
        <p className="text-sm text-mist">{t("ยังไม่มีรายการ")}</p>
      ) : (
        <ul className="divide-y divide-velvet-800">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0">
                <span className="block font-medium text-cream">{t(KIND_LABEL[r.type] ?? r.type)}</span>
                <span className="block text-xs text-dust">
                  {date.format(new Date(r.at))}
                  {r.kind !== "tx" ? ` · ${t(STATUS_LABEL[r.status] ?? r.status)}` : ""}
                </span>
              </span>
              <span className={cx("shrink-0 font-semibold tabular-nums", r.amount > 0 ? "text-jade" : "text-cream", r.status === "rejected" || r.status === "expired" ? "line-through opacity-60" : "")}>
                {r.amount > 0 ? "+" : "-"}฿{baht(Math.abs(r.amount))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* ---------------------------------------------------------------- password */

function PasswordCard() {
  const { t } = useI18n();
  const { busy, run } = useRun();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  return (
    <Card icon={<KeyRound className="size-5" aria-hidden />} title={t("เปลี่ยนรหัสผ่านเว็บ")}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          void run("password", () => changePasswordAction({ current, next }), () => {
            setCurrent("");
            setNext("");
          });
        }}
      >
        <input type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder={t("รหัสผ่านปัจจุบัน")} className="field-input" aria-label={t("รหัสผ่านปัจจุบัน")} />
        <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder={t("รหัสผ่านใหม่ อย่างน้อย 8 ตัวอักษร")} className="field-input" aria-label={t("รหัสผ่านใหม่")} />
        <button type="submit" disabled={busy !== null || !current || next.length < 8} className="btn btn-outline min-h-11 w-full text-sm">
          {busy === "password" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : null}
          {t("บันทึกรหัสผ่านใหม่")}
        </button>
        <p className="text-xs text-dust">{t("รหัสผ่านนี้ใช้เข้าเว็บเท่านั้น รหัสเข้าแอป pussy888 ดูและเปลี่ยนได้ที่การ์ดบัญชีเกมด้านบน")}</p>
      </form>
    </Card>
  );
}
