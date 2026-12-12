"use client";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  CircleAlert,
  Copy,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  LogIn,
  LogOut,
  MessageCircle,
  Smartphone,
  Ticket,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { popup } from "@/lib/popup";
import sceneStage from "@/assets/art/scene-stage.webp";
import sceneWelcome from "@/assets/art/scene-welcome.webp";
import { useI18n } from "@/i18n/client";
import { cx, formatMoney, maskPhone } from "@/lib/format";
import { SITE } from "@/lib/site";
import { lineChatUrl, useSiteInfo } from "@/lib/site-info";
import { setMember, totalBalance, useAppState } from "@/lib/store";
import { useUI, type AuthMode } from "@/lib/ui";
import { showWalletTab } from "@/lib/wallet-tabs";
import { loginAction, logoutAction, registerAction } from "@/server/actions";
import { BrandMark } from "./brand-mark";
import { Emoji } from "./emoji";
import { GameAccountCard } from "./game-account";
import { LanguageSheet } from "./language-switcher";
import { Sheet } from "./sheet";
import { useTier } from "@/lib/levels";
import { TierBadge } from "./tier-badge";

export function GlobalSheets() {
  return (
    <>
      <AuthSheet />
      <ContactSheet />
      <AccountSheet />
      <LanguageSheet />
    </>
  );
}

/* ---------------------------------------------------------------- Auth */

const MODES: Array<{ id: AuthMode; label: string; Icon: typeof LogIn }> = [
  { id: "login", label: "เข้าสู่ระบบ", Icon: LogIn },
  { id: "register", label: "สมัครสมาชิก", Icon: UserPlus },
];

/** The gold glyph at the start of a sign-in field */
const FIELD_ICON = "pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gold-500";

function AuthSheet() {
  const { sheet, authMode, authSession, setAuthMode, closeSheet, openContact } = useUI();
  const { t } = useI18n();
  const titleId = useId();
  const tabsId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (index + 1) % MODES.length;
    setAuthMode(MODES[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <Sheet
      open={sheet === "auth"}
      onClose={closeSheet}
      titleId={titleId}
      title={authMode === "register" ? t("สมัครฟรี รับยูสเข้าเล่นทันที") : t("ยินดีต้อนรับกลับมา เข้าเล่นต่อได้เลย")}
      art={sceneWelcome}
      // The game's title screen: the logo standing under the crown
      hero={
        <span className="drop-shadow-[0_0.5rem_0.75rem_oklch(0.06_0.02_18/0.7)]">
          <BrandMark logoClassName="h-24" eager />
        </span>
      }
    >
      <div role="tablist" aria-label={t("เลือกการเข้าใช้งาน")} className="grid grid-cols-2 gap-1.5 rounded-2xl border border-velvet-700 bg-velvet-950 p-1.5">
        {MODES.map((mode, i) => {
          const selected = authMode === mode.id;
          const { Icon } = mode;
          return (
            <button
              key={mode.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${tabsId}-${mode.id}`}
              aria-selected={selected}
              aria-controls={`${tabsId}-panel`}
              tabIndex={selected ? 0 : -1}
              onKeyDown={(event) => onTabKeyDown(event, i)}
              onClick={() => setAuthMode(mode.id)}
              // Drawn as the lobby's game button when chosen (.game-tab, from aria-selected)
              className="game-tab flex min-h-12 items-center justify-center gap-2 rounded-xl font-display text-base font-semibold"
            >
              <Icon className="size-[1.125rem]" aria-hidden />
              {t(mode.label)}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${authMode}`} className="pt-5">
        <AuthForm
          key={`${authMode}-${authSession}`}
          mode={authMode}
          onDone={closeSheet}
          onSwitchMode={setAuthMode}
          onForgot={openContact}
        />
      </div>
    </Sheet>
  );
}

type Values = { phone: string; password: string; referral: string; adult: boolean };
type FieldName = "phone" | "password" | "adult" | "referral";

const PHONE_PATTERN = /^0[689]\d{8}$/;

/** Returns Thai source messages; they are translated where they are shown. */
function validate(mode: AuthMode, values: Values) {
  const errors: Partial<Record<FieldName, string>> = {};
  if (!values.phone) errors.phone = "กรอกเบอร์มือถือ";
  else if (!PHONE_PATTERN.test(values.phone)) errors.phone = "เบอร์มือถือต้องมี 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09";
  if (!values.password) errors.password = "กรอกรหัสผ่าน";
  else if (mode === "register" && values.password.length < 8) errors.password = "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
  if (mode === "register" && !values.adult) errors.adult = "ยืนยันว่าคุณอายุ 18 ปีขึ้นไปก่อนสมัคร";
  return errors;
}

function AuthForm({
  mode,
  onDone,
  onSwitchMode,
  onForgot,
}: {
  mode: AuthMode;
  onDone: () => void;
  onSwitchMode: (mode: AuthMode) => void;
  onForgot: () => void;
}) {
  const { t } = useI18n();
  const brandName = useSiteInfo()?.brand.name ?? SITE.name;
  const [values, setValues] = useState<Values>({ phone: "", password: "", referral: "", adult: false });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  // What the server said about one field (phone already registered, wrong password, unknown referral code), until it changes.
  const [serverError, setServerError] = useState<{ field: FieldName; message: string; vars?: Record<string, string | number> } | null>(null);
  const ids = { phone: useId(), password: useId(), referral: useId(), adult: useId() };

  const errors = validate(mode, values);
  const errorFor = (field: FieldName) => {
    if (serverError?.field === field) return t(serverError.message, serverError.vars);
    const message = touched[field] || submitted ? errors[field] : undefined;
    return message ? t(message) : undefined;
  };
  const edit = (field: FieldName, patch: Partial<Values>) => {
    setValues((v) => ({ ...v, ...patch }));
    if (serverError?.field === field) setServerError(null);
  };
  const register = mode === "register";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const firstInvalid = (["phone", "password", "adult"] as const).find((field) => errors[field]);
    if (firstInvalid) {
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }
    setPending(true);
    try {
      const r = register
        ? await registerAction({ phone: values.phone, password: values.password, referral: values.referral, adult: values.adult })
        : await loginAction({ phone: values.phone, password: values.password });
      if (!r.ok) {
        const field = r.field;
        if (field === "phone" || field === "password" || field === "adult" || field === "referral") {
          // Said under the field itself.
          setServerError({ field, message: r.message, vars: r.vars });
          document.getElementById(ids[field])?.focus();
        } else {
          popup.error({ title: register ? t("สมัครสมาชิกไม่สำเร็จ") : t("เข้าสู่ระบบไม่สำเร็จ"), message: t(r.message, r.vars) });
        }
        return;
      }
      setMember(r.member);
      onDone();
      if (register) {
        popup.success({
          mood: "happy",
          title: t("ยินดีต้อนรับสู่ {name}", { name: brandName }),
          message: t("ระบบสร้างบัญชีเกม pussy888 ให้แล้ว ดูยูสเซอร์และรหัสผ่านได้ที่บัญชีของฉัน"),
          action: { label: t("ฝากเงินเลย"), href: "/wallet" },
        });
      } else {
        toast.success(t("เข้าสู่ระบบสำเร็จ"), { description: t("ยินดีต้อนรับกลับ เลือกเกมที่อยากเล่นได้เลย") });
      }
    } catch {
      toast.error(t("เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้ง"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <Field id={ids.phone} label={t("เบอร์มือถือ")} error={errorFor("phone")}>
          <div className="relative">
            <Smartphone className={FIELD_ICON} aria-hidden />
            <input
              id={ids.phone}
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              placeholder="0812345678"
              value={values.phone}
              onChange={(e) => edit("phone", { phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              onBlur={() => setTouched((touchedNow) => ({ ...touchedNow, phone: true }))}
              aria-invalid={errorFor("phone") ? true : undefined}
              aria-describedby={errorFor("phone") ? `${ids.phone}-error` : undefined}
              className="field-input field-game pl-12 tabular-nums"
            />
          </div>
        </Field>

        <Field
          id={ids.password}
          label={t("รหัสผ่าน")}
          error={errorFor("password")}
          hint={register ? t("อย่างน้อย 8 ตัวอักษร") : undefined}
        >
          <div className="relative">
            <LockKeyhole className={FIELD_ICON} aria-hidden />
            <input
              id={ids.password}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"}
              value={values.password}
              onChange={(e) => edit("password", { password: e.target.value })}
              onBlur={() => setTouched((touchedNow) => ({ ...touchedNow, password: true }))}
              aria-invalid={errorFor("password") ? true : undefined}
              aria-describedby={
                [errorFor("password") && `${ids.password}-error`, register && `${ids.password}-hint`].filter(Boolean).join(" ") ||
                undefined
              }
              className="field-input field-game pr-12 pl-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              aria-label={t("แสดงรหัสผ่าน")}
              className="absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-mist hover:text-cream"
            >
              {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          </div>
        </Field>

        {register ? (
          <>
            <Field id={ids.referral} label={t("รหัสผู้แนะนำ (ไม่บังคับ)")} error={errorFor("referral")}>
              <div className="relative">
                <Ticket className={FIELD_ICON} aria-hidden />
                <input
                  id={ids.referral}
                  name="referral"
                  autoComplete="off"
                  autoCapitalize="characters"
                  maxLength={12}
                  placeholder={t("เช่น AB12CD")}
                  value={values.referral}
                  onChange={(e) => edit("referral", { referral: e.target.value.toUpperCase() })}
                  aria-invalid={errorFor("referral") ? true : undefined}
                  aria-describedby={errorFor("referral") ? `${ids.referral}-error` : undefined}
                  className="field-input field-game pl-12 uppercase"
                />
              </div>
            </Field>

            <div>
              <label htmlFor={ids.adult} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem] text-mist">
                {/* A gold-rimmed game checkbox; the real one stays underneath for keyboards and screen readers */}
                <span className="relative grid size-6 shrink-0 place-items-center">
                  <input
                    id={ids.adult}
                    type="checkbox"
                    checked={values.adult}
                    onChange={(e) => edit("adult", { adult: e.target.checked })}
                    onBlur={() => setTouched((touchedNow) => ({ ...touchedNow, adult: true }))}
                    aria-invalid={errorFor("adult") ? true : undefined}
                    aria-describedby={errorFor("adult") ? `${ids.adult}-error` : undefined}
                    className="peer size-6 cursor-pointer appearance-none rounded-md border-2 border-gold-600 bg-velvet-950 transition-colors checked:border-gold-400 checked:bg-gold-400 aria-[invalid=true]:border-coral"
                  />
                  <Check className="pointer-events-none absolute size-4 text-gold-ink opacity-0 transition-opacity peer-checked:opacity-100" strokeWidth={3.5} aria-hidden />
                </span>
                {t("ฉันอายุ 18 ปีขึ้นไป และยอมรับเงื่อนไขการใช้งาน")}
              </label>
              <FieldError id={`${ids.adult}-error`} message={errorFor("adult")} />
            </div>
          </>
        ) : null}

        {/* The sheet's one call to action, lit like the wheel's spin button */}
        <span className="glow-pulse relative mt-1 block rounded-2xl">
          <button type="submit" className="btn btn-lg btn-ruby gloss w-full font-display">
            {pending ? (
              <>
                <LoaderCircle className="size-5 animate-spin" aria-hidden />
                {register ? t("กำลังสมัคร…") : t("กำลังเข้าสู่ระบบ…")}
              </>
            ) : register ? (
              <>
                <UserPlus className="size-5" aria-hidden />
                {t("สมัครสมาชิก")}
              </>
            ) : (
              <>
                <LogIn className="size-5" aria-hidden />
                {t("เข้าสู่ระบบ")}
              </>
            )}
          </button>
        </span>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 text-sm">
        {register ? (
          <button type="button" onClick={() => onSwitchMode("login")} className="min-h-11 text-mist hover:text-cream">
            {t("มีบัญชีแล้ว?")} <span className="font-semibold text-gold-300">{t("เข้าสู่ระบบ")}</span>
          </button>
        ) : (
          <>
            <button type="button" onClick={() => onSwitchMode("register")} className="min-h-11 text-mist hover:text-cream">
              {t("ยังไม่มีบัญชี?")} <span className="font-semibold text-gold-300">{t("สมัครฟรี")}</span>
            </button>
            <button type="button" onClick={onForgot} className="min-h-11 text-mist underline underline-offset-4 hover:text-cream">
              {t("ลืมรหัสผ่าน")}
            </button>
          </>
        )}
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] font-medium text-cream">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-dust">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm text-coral">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

/* ---------------------------------------------------------------- Contact */

function ContactSheet() {
  const { sheet, closeSheet } = useUI();
  const { t } = useI18n();
  const titleId = useId();
  const lineId = useSiteInfo()?.lineId || SITE.lineId;

  async function copyLineId() {
    try {
      await navigator.clipboard.writeText(lineId);
      toast.success(t("คัดลอกไอดี LINE แล้ว"));
    } catch {
      toast.error(t("คัดลอกไม่สำเร็จ"), { description: t("พิมพ์ค้นหาไอดี {id} ในแอป LINE ได้เลย", { id: lineId }) });
    }
  }

  return (
    <Sheet open={sheet === "contact"} onClose={closeSheet} titleId={titleId} title={t("ติดต่อแอดมิน")}>
      <div className="flex items-center gap-4">
        <Emoji name="speech-balloon" size={64} className="w-16 shrink-0" />
        <p className="text-mist">{t("แอดมินช่วยเรื่องสมัคร ฝาก-ถอน และเงื่อนไขโปรโมชั่น ตลอด 24 ชั่วโมง")}</p>
      </div>
      <a href={lineChatUrl(lineId)} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-line mt-6 w-full">
        <MessageCircle className="size-5" aria-hidden />
        {t("แชทกับแอดมินทาง LINE")}
      </a>
      <button type="button" onClick={copyLineId} className="btn btn-ghost mt-2 w-full text-[0.9375rem]">
        <Copy className="size-4" aria-hidden />
        {t("คัดลอกไอดี {id}", { id: lineId })}
      </button>
    </Sheet>
  );
}

/* ---------------------------------------------------------------- Account */

function AccountSheet() {
  const { sheet, closeSheet } = useUI();
  const { member } = useAppState();
  const tier = useTier(member);
  const { t, href } = useI18n();
  const titleId = useId();
  const [leaving, setLeaving] = useState(false);

  async function signOut() {
    setLeaving(true);
    try {
      await logoutAction();
    } finally {
      setLeaving(false);
    }
    closeSheet();
    setMember(null);
    toast(t("ออกจากระบบแล้ว"), { description: t("แล้วพบกันใหม่ เล่นอย่างมีสติ") });
  }

  return (
    <Sheet open={sheet === "account" && member !== null} onClose={closeSheet} titleId={titleId} title={t("บัญชีของฉัน")} art={sceneStage}>
      {member ? (
        <>
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full bg-velvet-800 shadow-[inset_0_0_0_2px_var(--color-gold-500)]">
              <Emoji name="cat-face" size={36} className="w-9" />
            </span>
            <div>
              <p className="text-lg font-semibold tabular-nums text-cream">{maskPhone(member.phone)}</p>
              {tier ? (
                <p className="flex items-center gap-1.5 text-sm text-gold-300">
                  <TierBadge level={tier.index} size={18} />
                  {t("สมาชิกระดับ {tier}", { tier: tier.tier.name })}
                </p>
              ) : null}
              <p className="flex items-center gap-1.5 text-sm text-gold-300">
                <Emoji name="coin" size={18} className="w-[18px]" />
                {t("{n} แต้ม", { n: member.points.toLocaleString("en-US") })}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-velvet-700 pt-4">
            <p className="text-sm text-mist">{t("ยอดเงินคงเหลือ")}</p>
            <p className="mt-1 text-[1.75rem] leading-none font-semibold tabular-nums text-cream">
              {member.gameBalance === null && member.game ? "-" : `฿${formatMoney(totalBalance(member) / 100)}`}
            </p>
            {member.gameCredits !== null ? (
              <p className="mt-1 text-sm text-mist">{t("ในแอป pussy888 เห็น {n} เครดิต", { n: formatMoney(member.gameCredits / 100) })}</p>
            ) : null}
          </div>

          <GameAccountCard className="mt-5" />

          <div className="mt-5 grid grid-cols-2 gap-3">
            {/* The hash opens the tab when arriving from another page; the event, when the wallet is already open */}
            <Link
              href={href("/wallet#deposit")}
              onClick={() => {
                closeSheet();
                showWalletTab("deposit");
              }}
              className="btn btn-gold"
            >
              <ArrowDownToLine className="size-5" aria-hidden />
              {t("ฝากเงิน")}
            </Link>
            <Link
              href={href("/wallet#withdraw")}
              onClick={() => {
                closeSheet();
                showWalletTab("withdraw");
              }}
              className="btn btn-outline"
            >
              <ArrowUpFromLine className="size-5" aria-hidden />
              {t("ถอนเงิน")}
            </Link>
          </div>

          <button type="button" onClick={signOut} disabled={leaving} className={cx("btn btn-ghost mt-3 w-full text-coral!")}>
            {leaving ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <LogOut className="size-5" aria-hidden />}
            {t("ออกจากระบบ")}
          </button>
        </>
      ) : null}
    </Sheet>
  );
}
