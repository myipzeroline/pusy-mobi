"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PROMO_SLIDES, type PromoSlide } from "@/lib/data";
import { useReducedMotion } from "@/lib/motion";
import { useAppState } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Emoji } from "../emoji";

export function PromoCarousel() {
  const slides = PROMO_SLIDES;
  const reduced = useReducedMotion();
  const { member } = useAppState();
  const { openAuth } = useUI();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  const autoplay = !reduced && !userPaused;
  const paused = !autoplay || interacting;

  function goTo(next: number) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const target = (next + slides.length) % slides.length;
    viewport.scrollTo({ left: target * viewport.clientWidth, behavior: reduced ? "auto" : "smooth" });
    setIndex(target);
  }

  // Follow manual swipes once scrolling settles.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const i = Math.round(viewport.scrollLeft / viewport.clientWidth);
        setIndex(Math.min(slides.length - 1, Math.max(0, i)));
      }, 90);
    };
    viewport.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      viewport.removeEventListener("scroll", onScroll);
    };
  }, [slides.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="โปรโมชั่นเด่น"
      data-paused={paused}
      className="carousel px-4 pt-4"
      onPointerEnter={(e) => e.pointerType === "mouse" && setInteracting(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setInteracting(false)}
      onTouchStart={() => setInteracting(true)}
      onTouchEnd={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInteracting(false);
      }}
    >
      <div className="relative">
        <div
          ref={viewportRef}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl shadow-[0_1rem_2rem_oklch(0.05_0.02_18/0.5)]"
        >
          {slides.map((slide, i) => (
            <Slide key={slide.id} slide={slide} position={i} total={slides.length}>
              {slide.action.kind === "register" && !member ? (
                <button type="button" onClick={() => openAuth("register")} className="absolute inset-0 z-[1]">
                  <span className="sr-only">
                    {slide.cta}: {slide.title}. {slide.body}
                  </span>
                </button>
              ) : (
                <Link
                  href={slide.action.kind === "link" ? slide.action.href : "/promotions"}
                  className="absolute inset-0 z-[1]"
                >
                  <span className="sr-only">
                    {slide.cta}: {slide.title}. {slide.body}
                  </span>
                </Link>
              )}
            </Slide>
          ))}
        </div>
      </div>

      <div className="mt-1 flex items-center gap-1">
        <div className="flex flex-1 gap-1.5">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`ไปที่โปร ${i + 1}: ${slide.title}`}
              aria-current={i === index ? "true" : undefined}
              className="flex min-h-11 flex-1 items-center"
            >
              <span className="seg" data-state={i < index ? "done" : i === index ? "active" : "idle"}>
                <span
                  className="seg-fill"
                  onAnimationEnd={i === index && autoplay ? () => goTo(index + 1) : undefined}
                />
              </span>
            </button>
          ))}
        </div>
        {/* Swipe covers touch screens; mouse users get explicit arrows. */}
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          className="ml-1 hidden size-11 shrink-0 place-items-center rounded-full text-mist transition-colors hover:bg-velvet-850 hover:text-cream pointer-fine:grid"
          aria-label="โปรก่อนหน้า"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          className="hidden size-11 shrink-0 place-items-center rounded-full text-mist transition-colors hover:bg-velvet-850 hover:text-cream pointer-fine:grid"
          aria-label="โปรถัดไป"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-pressed={userPaused || reduced}
          aria-label="หยุดเลื่อนโปรอัตโนมัติ"
          disabled={reduced}
          className="grid size-11 shrink-0 place-items-center rounded-full text-mist transition-colors hover:text-cream disabled:opacity-40"
        >
          {userPaused || reduced ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
        </button>
      </div>
    </section>
  );
}

function Slide({
  slide,
  position,
  total,
  children,
}: {
  slide: PromoSlide;
  position: number;
  total: number;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-roledescription="สไลด์"
      aria-label={`${position + 1} จาก ${total}`}
      data-tone={slide.tone}
      className="promo relative aspect-[2/1] min-h-48 w-full shrink-0 snap-center snap-always overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[44%]" aria-hidden>
        <Emoji
          name={slide.art.main}
          size={128}
          preload={position === 0}
          className="float-soft absolute top-1/2 left-1/2 w-[min(8rem,80%)] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0.75rem_1rem_oklch(0.05_0.02_18/0.6)]"
        />
        <Emoji
          name={slide.art.accent}
          size={48}
          className="absolute bottom-[12%] left-[4%] w-11 -rotate-12 drop-shadow-[0_0.25rem_0.5rem_oklch(0.05_0.02_18/0.6)]"
        />
      </div>

      <div className="relative flex h-full max-w-[60%] flex-col justify-center gap-1.5 py-4 pr-2 pl-5" aria-hidden>
        <span className="w-fit rounded-full bg-gold-400 px-2.5 py-0.5 text-xs font-semibold text-gold-ink">{slide.tag}</span>
        <p className="font-display text-[1.375rem] leading-[1.2] text-gold-300">{slide.title}</p>
        <p className="text-sm leading-snug text-cream">{slide.body}</p>
        <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full bg-cream px-3 py-1 text-[0.8125rem] font-semibold text-ruby-800">
          {slide.cta}
          <ChevronRight className="size-3.5" aria-hidden />
        </span>
      </div>

      {children}
    </div>
  );
}
