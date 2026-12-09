"use client";

import { useEffect, useId, useState } from "react";
import { JACKPOT_START } from "@/lib/data";
import { useReducedMotion } from "@/lib/motion";
import { Emoji } from "../emoji";
import { RollingNumber } from "../rolling-number";

export function JackpotPlaque() {
  const titleId = useId();
  const reduced = useReducedMotion();
  const [value, setValue] = useState(JACKPOT_START);

  // The pot keeps climbing while motion is allowed (sample feed; replace with the live jackpot API).
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setValue((v) => Math.round((v + 4 + Math.random() * 46) * 100) / 100);
    }, 1800);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <section aria-labelledby={titleId} className="px-4 pt-5">
      <div className="jackpot-frame">
        <div className="jackpot-inner">
          <div className="bulb-row" aria-hidden />
          <div className="py-2.5 text-center">
            <p id={titleId} className="flex items-center justify-center gap-2 text-sm font-semibold text-gold-300">
              <Emoji name="coin" size={20} className="w-5" />
              แจ็คพอตสะสม pussy888
              <Emoji name="coin" size={20} className="w-5" />
            </p>
            <p className="mt-1.5 font-display text-[2.125rem] leading-none text-gold-400 [text-shadow:0_2px_0_var(--color-gold-700),0_0_1.5rem_oklch(0.84_0.135_86/0.45)]">
              <RollingNumber value={value} prefix="฿" />
            </p>
          </div>
          <div className="bulb-row" aria-hidden />
        </div>
        {/* Classic reel symbols stuck on the cabinet corners: the lobby speaks the slots' own language */}
        <Emoji
          name="cherries"
          size={48}
          className="pointer-events-none absolute -top-3.5 -left-2 w-11 -rotate-12 drop-shadow-[0_0.375rem_0.5rem_oklch(0.05_0.02_18/0.6)]"
        />
        <Emoji
          name="bell"
          size={48}
          className="pointer-events-none absolute -right-2 -bottom-3.5 w-10 rotate-12 drop-shadow-[0_0.375rem_0.5rem_oklch(0.05_0.02_18/0.6)]"
        />
      </div>
    </section>
  );
}
