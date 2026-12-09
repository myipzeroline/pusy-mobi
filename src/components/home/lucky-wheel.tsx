"use client";

import { LoaderCircle, Timer } from "lucide-react";
import { useId, useRef, useState } from "react";
import { burst, originOf } from "@/lib/confetti";
import { WHEEL_PRIZES, type WheelPrize } from "@/lib/data";
import { dayKey, formatCountdown, formatMoney } from "@/lib/format";
import { useReducedMotion } from "@/lib/motion";
import { appActions, useAppState } from "@/lib/store";
import { secondsUntilMidnight, useClockSeconds, useToday } from "@/lib/time";
import { useUI } from "@/lib/ui";
import { Emoji } from "../emoji";
import { SectionHeading } from "../section-heading";

const PRIZES = WHEEL_PRIZES;
const SEG = 360 / PRIZES.length;
const C = 100;
const R = 86;
const round = (n: number) => Math.round(n * 100) / 100;

function point(angle: number, radius: number): [number, number] {
  const a = ((angle - 90) * Math.PI) / 180;
  return [round(C + radius * Math.cos(a)), round(C + radius * Math.sin(a))];
}

function slicePath(i: number) {
  const [x1, y1] = point(i * SEG, R);
  const [x2, y2] = point((i + 1) * SEG, R);
  return `M${C} ${C}L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z`;
}

const STAR_POINTS = Array.from({ length: 10 }, (_, i) => {
  const radius = i % 2 === 0 ? 8 : 3.4;
  const a = (Math.PI / 5) * i - Math.PI / 2;
  return `${round(C + radius * Math.cos(a))},${round(C + radius * Math.sin(a))}`;
}).join(" ");

const BULBS = Array.from({ length: 16 }, (_, i) => point(i * (360 / 16) + 360 / 32, 93.5));

function pickWeighted(prizes: WheelPrize[]) {
  const total = prizes.reduce((sum, prize) => sum + prize.weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < prizes.length; i++) {
    roll -= prizes[i].weight;
    if (roll < 0) return i;
  }
  return prizes.length - 1;
}

const TEXT_FILL: Record<WheelPrize["tone"], { main: string; sub: string }> = {
  ruby: { main: "var(--color-cream)", sub: "var(--color-ruby-300)" },
  velvet: { main: "var(--color-gold-300)", sub: "var(--color-mist)" },
  dark: { main: "var(--color-mist)", sub: "var(--color-dust)" },
  gold: { main: "var(--color-gold-ink)", sub: "var(--color-ruby-800)" },
};

export function LuckyWheel() {
  const titleId = useId();
  const gid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { member, guestSpin } = useAppState();
  const { openAuth } = useUI();
  const reduced = useReducedMotion();
  const today = useToday();
  const wheelRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef<WheelPrize | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [justWon, setJustWon] = useState<WheelPrize | null>(null);

  const record = member ? member.spin : guestSpin;
  const spunToday = today !== null && record?.day === today;
  const prize = justWon ?? (spunToday ? (PRIZES.find((p) => p.id === record?.prizeId) ?? null) : null);
  const nowSeconds = useClockSeconds(spunToday && !spinning);

  function spin() {
    if (spinning || spunToday || today === null) return;
    const index = pickWeighted(PRIZES);
    const jitter = (Math.random() - 0.5) * SEG * 0.6;
    const center = index * SEG + SEG / 2;
    const base = rotation - (rotation % 360);
    pendingRef.current = PRIZES[index];
    setJustWon(null);
    setSpinning(true);
    setRotation(base + 360 * 6 + (360 - center) + jitter);
    if (reduced) window.setTimeout(finish, 60);
  }

  function finish() {
    const won = pendingRef.current;
    if (!won) return;
    pendingRef.current = null;
    appActions.recordSpin({ day: dayKey(new Date()), prizeId: won.id }, member ? won.credit : 0);
    setSpinning(false);
    setJustWon(won);
    if (won.id !== "retry" && !reduced && wheelRef.current) {
      void burst(originOf(wheelRef.current, 0.42));
    }
  }

  return (
    <section
      id="wheel"
      aria-labelledby={titleId}
      className="mt-10 scroll-mt-32 overflow-x-clip border-y border-gold-700 bg-[radial-gradient(75%_55%_at_50%_48%,oklch(0.33_0.12_18),var(--color-velvet-950)_78%)] px-4 py-8"
    >
      <SectionHeading
        id={titleId}
        emoji="ferris-wheel"
        aside={<span className="text-sm text-mist">หมุนฟรีวันละครั้ง</span>}
      >
        กงล้อนำโชค
      </SectionHeading>

      <div
        ref={wheelRef}
        className="wheel relative mx-auto mt-6 aspect-square w-[min(18.5rem,80vw)]"
        data-spinning={spinning}
      >
        <div
          className="wheel-rotor absolute inset-0"
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === "transform") finish();
          }}
        >
          <svg viewBox="0 0 200 200" className="size-full drop-shadow-[0_1rem_1.5rem_oklch(0.05_0.02_18/0.7)]" aria-hidden>
            <defs>
              <radialGradient id={`${gid}-ruby`} cx="100" cy="100" r="86" gradientUnits="userSpaceOnUse">
                <stop offset="0.2" style={{ stopColor: "var(--color-ruby-500)" }} />
                <stop offset="1" style={{ stopColor: "var(--color-ruby-700)" }} />
              </radialGradient>
              <radialGradient id={`${gid}-velvet`} cx="100" cy="100" r="86" gradientUnits="userSpaceOnUse">
                <stop offset="0.2" style={{ stopColor: "var(--color-velvet-800)" }} />
                <stop offset="1" style={{ stopColor: "var(--color-velvet-900)" }} />
              </radialGradient>
              <radialGradient id={`${gid}-gold`} cx="100" cy="100" r="86" gradientUnits="userSpaceOnUse">
                <stop offset="0.2" style={{ stopColor: "var(--color-gold-300)" }} />
                <stop offset="1" style={{ stopColor: "var(--color-gold-500)" }} />
              </radialGradient>
              <linearGradient id={`${gid}-rim`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" style={{ stopColor: "var(--color-gold-300)" }} />
                <stop offset="0.45" style={{ stopColor: "var(--color-gold-600)" }} />
                <stop offset="0.7" style={{ stopColor: "var(--color-gold-400)" }} />
                <stop offset="1" style={{ stopColor: "var(--color-gold-700)" }} />
              </linearGradient>
            </defs>

            {PRIZES.map((p, i) => (
              <path
                key={p.id}
                d={slicePath(i)}
                style={{
                  fill:
                    p.tone === "dark"
                      ? "var(--color-velvet-950)"
                      : `url(#${gid}-${p.tone === "gold" ? "gold" : p.tone === "ruby" ? "ruby" : "velvet"})`,
                  stroke: "var(--color-gold-600)",
                }}
                strokeWidth="0.8"
              />
            ))}

            {PRIZES.map((p, i) => {
              const angle = i * SEG + SEG / 2;
              const [x, y] = point(angle, 62);
              const fill = TEXT_FILL[p.tone];
              return (
                <g key={p.id} transform={`rotate(${round(angle)} ${x} ${y})`}>
                  <text
                    x={x}
                    y={y - 1}
                    textAnchor="middle"
                    fontSize={p.label.length > 4 ? 10.5 : 13}
                    fontWeight={700}
                    style={{ fill: fill.main }}
                  >
                    {p.label}
                  </text>
                  <text x={x} y={y + 9} textAnchor="middle" fontSize={7} fontWeight={600} style={{ fill: fill.sub }}>
                    {p.sub}
                  </text>
                </g>
              );
            })}

            <circle cx={C} cy={C} r="93.5" fill="none" stroke={`url(#${gid}-rim)`} strokeWidth="9" />
            <circle cx={C} cy={C} r="88.6" fill="none" style={{ stroke: "var(--color-gold-700)" }} strokeWidth="1.2" />
            <g>
              {BULBS.map(([x, y]) => (
                <circle key={`${x}-${y}`} className="wheel-bulb" cx={x} cy={y} r="2.3" />
              ))}
            </g>
          </svg>
        </div>

        <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 size-full" aria-hidden>
          <defs>
            <linearGradient id={`${gid}-hub`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--color-gold-200)" }} />
              <stop offset="0.5" style={{ stopColor: "var(--color-gold-400)" }} />
              <stop offset="1" style={{ stopColor: "var(--color-gold-600)" }} />
            </linearGradient>
          </defs>
          <circle cx={C} cy={C} r="18" fill={`url(#${gid}-hub)`} style={{ stroke: "var(--color-gold-700)" }} strokeWidth="1" />
          <circle
            cx={C}
            cy={C}
            r="13"
            style={{ fill: "var(--color-ruby-700)", stroke: "var(--color-gold-700)" }}
            strokeWidth="1"
          />
          <polygon points={STAR_POINTS} style={{ fill: "var(--color-gold-300)" }} />
          <path
            d="M100 31 L91.6 14.2 A9.4 9.4 0 1 1 108.4 14.2 Z"
            fill={`url(#${gid}-hub)`}
            style={{ stroke: "var(--color-gold-700)" }}
            strokeWidth="1"
          />
          <circle
            cx="100"
            cy="10"
            r="3.6"
            style={{ fill: "var(--color-ruby-500)", stroke: "var(--color-ruby-800)" }}
            strokeWidth="0.8"
          />
        </svg>
      </div>

      <p className="sr-only">รางวัลในกงล้อ: {PRIZES.map((p) => p.result).join(", ")}</p>

      <div className="mx-auto mt-6 max-w-xs text-center">
        {spinning ? (
          <button type="button" disabled className="btn btn-lg btn-gold w-full">
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
            กำลังหมุน…
          </button>
        ) : prize ? (
          <div role="status">
            {prize.id === "retry" ? (
              <>
                <p className="font-display text-xl text-cream">วันนี้ยังไม่ได้รางวัล</p>
                <p className="mt-1 text-sm text-mist">พรุ่งนี้กลับมาหมุนใหม่ได้อีกครั้ง</p>
              </>
            ) : (
              <>
                <p className="flex items-center justify-center gap-2 text-sm text-mist">
                  <Emoji name="party-popper" size={24} className="w-6" />
                  ยินดีด้วย คุณได้รับ
                </p>
                <p className="mt-1 font-display text-[1.75rem] leading-tight text-gold-300">{prize.result}</p>
                {member ? (
                  <p className="mt-1 text-sm text-mist">
                    {prize.credit > 0
                      ? `เพิ่มเข้ากระเป๋าแล้ว ยอดคงเหลือ ฿${formatMoney(member.balance)}`
                      : "ใช้ได้กับเกม pussy888 ภายในวันนี้"}
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="btn btn-lg btn-ruby gloss mt-4 w-full"
                  >
                    สมัครสมาชิกเพื่อรับรางวัล
                  </button>
                )}
              </>
            )}
            {spunToday && nowSeconds !== null ? (
              <p className="mt-4 flex items-center justify-center gap-1.5 text-sm text-dust">
                <Timer className="size-4" aria-hidden />
                หมุนได้อีกครั้งใน{" "}
                <span className="text-cream tabular-nums">{formatCountdown(secondsUntilMidnight(nowSeconds))}</span>
              </p>
            ) : null}
          </div>
        ) : (
          <>
            <span className="glow-pulse relative block rounded-2xl">
              <button type="button" onClick={spin} disabled={today === null} className="btn btn-lg btn-gold w-full">
                หมุนเลย
              </button>
            </span>
            <p className="mt-3 text-sm text-mist">
              {member ? "รางวัลเครดิตเข้ากระเป๋าทันทีที่วงล้อหยุด" : "ลองหมุนได้เลย สมัครสมาชิกเพื่อรับรางวัลจริง"}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
