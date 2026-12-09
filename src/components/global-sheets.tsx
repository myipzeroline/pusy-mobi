"use client";

import { ArrowDownToLine, ArrowUpFromLine, CircleAlert, Copy, Eye, EyeOff, LoaderCircle, LogOut, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { VIP_TIERS } from "@/lib/data";
import { cx, formatMoney, maskPhone, wait } from "@/lib/format";
import { LINE_CHAT_URL, SITE } from "@/lib/site";
import { appActions, tierIndexFor, useAppState } from "@/lib/store";
import { useUI, type AuthMode } from "@/lib/ui";
import { Emoji } from "./emoji";
import { Sheet } from "./sheet";
import { TierBadge } from "./tier-badge";

export function GlobalSheets() {
  return (
    <>
      <AuthSheet />
      <ContactSheet />
      <AccountSheet />
    </>
  );
}

/* ---------------------------------------------------------------- Auth */

const MODES: Array<{ id: AuthMode; label: string }> = [
  { id: "login", label: "เข้าสู่ระบบ" },
  { id: "register", label: "สมัครสมาชิก" },
];

function AuthSheet() {
  const { sheet, authMode, authSession, setAuthMode, closeSheet, openContact } = useUI();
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
    <Sheet open={sheet === "auth"} onClose={closeSheet} titleId={titleId} title="ยินดีต้อนรับสู่ pussykh">
      <div role="tablist" aria-label="เลือกการเข้าใช้งาน" className="grid grid-cols-2 gap-1 rounded-2xl bg-velvet-950 p-1">
        {MODES.map((mode, i) => {
          const selected = authMode === mode.id;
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
              className={cx(
                "min-h-11 rounded-xl text-[0.9375rem] font-semibold transition-colors",
                selected ? "bg-velvet-800 text-gold-300 shadow-[inset_0_0_0_1px_var(--color-gold-700)]" : "text-mist hover:text-cream",
              )}
            >
              {mode.label}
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
type FieldName = "phone" | "password" | "adult";

const PHONE_PATTERN = /^0[689]\d{8}$/;

function validate(mode: AuthMode, values: Values) {
  const errors: Partial<Record<FieldName, string>> = {};
  if (!values.phone) errors.phone = "กรอกเบอร์มือถือ";
  else if (!PHONE_PATTERN.test(values.phone)) errors.phone = "เบอร์มือถือต้องมี 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09";
  if (!values.password) errors.password = "กรอกรหัสผ่าน";
  else if (values.password.length < 6) errors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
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
  const [values, setValues] = useState<Values>({ phone: "", password: "", referral: "", adult: false });
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const ids = { phone: useId(), password: useId(), referral: useId(), adult: useId() };

  const errors = validate(mode, values);
  const errorFor = (field: FieldName) => (touched[field] || submitted ? errors[field] : undefined);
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
    await wait(900);
    if (register) appActions.register(values.phone);
    else appActions.signIn(values.phone);
    setPending(false);
    onDone();
    toast.success(register ? "สมัครสมาชิกสำเร็จ" : "เข้าสู่ระบบสำเร็จ", {
      description: register ? "ฝากครั้งแรกเพื่อรับโบนัสต้อนรับ 100%" : "ยินดีต้อนรับกลับ เลือกเกมที่อยากเล่นได้เลย",
    });
  }

  return (
    <form noValidate onSubmit={onSubmit}>
      <fieldset disabled={pending} className="flex flex-col gap-4">
        <Field id={ids.phone} label="เบอร์มือถือ" error={errorFor("phone")}>
          <input
            id={ids.phone}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="0812345678"
            value={values.phone}
            onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value.replace(/\D/g, "").slice(0, 10) }))}
            onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
            aria-invalid={errorFor("phone") ? true : undefined}
            aria-describedby={errorFor("phone") ? `${ids.phone}-error` : undefined}
            className="field-input tabular-nums"
          />
        </Field>

        <Field
          id={ids.password}
          label="รหัสผ่าน"
          error={errorFor("password")}
          hint={register ? "อย่างน้อย 6 ตัวอักษร" : undefined}
        >
          <div className="relative">
            <input
              id={ids.password}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={register ? "new-password" : "current-password"}
              value={values.password}
              onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              aria-invalid={errorFor("password") ? true : undefined}
              aria-describedby={
                [errorFor("password") && `${ids.password}-error`, register && `${ids.password}-hint`].filter(Boolean).join(" ") ||
                undefined
              }
              className="field-input pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              aria-label="แสดงรหัสผ่าน"
              className="absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-mist hover:text-cream"
            >
              {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
            </button>
          </div>
        </Field>

        {register ? (
          <>
            <Field id={ids.referral} label="รหัสผู้แนะนำ (ไม่บังคับ)">
              <input
                id={ids.referral}
                name="referral"
                autoComplete="off"
                autoCapitalize="characters"
                maxLength={12}
                placeholder="เช่น PK4521"
                value={values.referral}
                onChange={(e) => setValues((v) => ({ ...v, referral: e.target.value.toUpperCase() }))}
                className="field-input uppercase"
              />
            </Field>

            <div>
              <label htmlFor={ids.adult} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem] text-mist">
                <input
                  id={ids.adult}
                  type="checkbox"
                  checked={values.adult}
                  onChange={(e) => setValues((v) => ({ ...v, adult: e.target.checked }))}
                  onBlur={() => setTouched((t) => ({ ...t, adult: true }))}
                  aria-invalid={errorFor("adult") ? true : undefined}
                  aria-describedby={errorFor("adult") ? `${ids.adult}-error` : undefined}
                  className="size-5 shrink-0 accent-gold-400"
                />
                ฉันอายุ 18 ปีขึ้นไป และยอมรับเงื่อนไขการใช้งาน
              </label>
              <FieldError id={`${ids.adult}-error`} message={errorFor("adult")} />
            </div>
          </>
        ) : null}

        <button type="submit" className="btn btn-lg btn-ruby gloss mt-1 w-full">
          {pending ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
              {register ? "กำลังสมัคร…" : "กำลังเข้าสู่ระบบ…"}
            </>
          ) : register ? (
            "สมัครสมาชิก"
          ) : (
            "เข้าสู่ระบบ"
          )}
        </button>
      </fieldset>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 text-sm">
        {register ? (
          <button type="button" onClick={() => onSwitchMode("login")} className="min-h-11 text-mist hover:text-cream">
            มีบัญชีแล้ว? <span className="font-semibold text-gold-300">เข้าสู่ระบบ</span>
          </button>
        ) : (
          <>
            <button type="button" onClick={() => onSwitchMode("register")} className="min-h-11 text-mist hover:text-cream">
              ยังไม่มีบัญชี? <span className="font-semibold text-gold-300">สมัครฟรี</span>
            </button>
            <button type="button" onClick={onForgot} className="min-h-11 text-mist underline underline-offset-4 hover:text-cream">
              ลืมรหัสผ่าน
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
  const titleId = useId();

  async function copyLineId() {
    try {
      await navigator.clipboard.writeText(SITE.lineId);
      toast.success("คัดลอกไอดี LINE แล้ว");
    } catch {
      toast.error("คัดลอกไม่สำเร็จ", { description: `พิมพ์ค้นหาไอดี ${SITE.lineId} ในแอป LINE ได้เลย` });
    }
  }

  return (
    <Sheet open={sheet === "contact"} onClose={closeSheet} titleId={titleId} title="ติดต่อแอดมิน">
      <div className="flex items-center gap-4">
        <Emoji name="speech-balloon" size={64} className="w-16 shrink-0" />
        <p className="text-mist">แอดมินช่วยเรื่องสมัคร ฝาก-ถอน และเงื่อนไขโปรโมชั่น ตลอด 24 ชั่วโมง</p>
      </div>
      <a href={LINE_CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-line mt-6 w-full">
        <MessageCircle className="size-5" aria-hidden />
        แชทกับแอดมินทาง LINE
      </a>
      <button type="button" onClick={copyLineId} className="btn btn-ghost mt-2 w-full text-[0.9375rem]">
        <Copy className="size-4" aria-hidden />
        คัดลอกไอดี {SITE.lineId}
      </button>
    </Sheet>
  );
}

/* ---------------------------------------------------------------- Account */

function AccountSheet() {
  const { sheet, closeSheet } = useUI();
  const { member } = useAppState();
  const titleId = useId();
  const tier = member ? VIP_TIERS[tierIndexFor(member.turnover)] : null;

  function signOut() {
    closeSheet();
    appActions.signOut();
    toast("ออกจากระบบแล้ว", { description: "แล้วพบกันใหม่ เล่นอย่างมีสติ" });
  }

  return (
    <Sheet open={sheet === "account" && member !== null} onClose={closeSheet} titleId={titleId} title="บัญชีของฉัน">
      {member && tier ? (
        <>
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full bg-velvet-800 shadow-[inset_0_0_0_2px_var(--color-gold-500)]">
              <Emoji name="cat-face" size={36} className="w-9" />
            </span>
            <div>
              <p className="text-lg font-semibold tabular-nums text-cream">{maskPhone(member.phone)}</p>
              <p className="flex items-center gap-1.5 text-sm text-gold-300">
                <TierBadge tier={tier.id} size={18} />
                สมาชิกระดับ {tier.name}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-velvet-700 pt-4">
            <p className="text-sm text-mist">ยอดเงินคงเหลือ</p>
            <p className="mt-1 text-[1.75rem] leading-none font-semibold tabular-nums text-cream">฿{formatMoney(member.balance)}</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/wallet" onClick={closeSheet} className="btn btn-gold">
              <ArrowDownToLine className="size-5" aria-hidden />
              ฝากเงิน
            </Link>
            <Link href="/wallet" onClick={closeSheet} className="btn btn-outline">
              <ArrowUpFromLine className="size-5" aria-hidden />
              ถอนเงิน
            </Link>
          </div>

          <button type="button" onClick={signOut} className="btn btn-ghost mt-3 w-full text-coral!">
            <LogOut className="size-5" aria-hidden />
            ออกจากระบบ
          </button>
        </>
      ) : null}
    </Sheet>
  );
}
