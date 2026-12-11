"use client";

import { LoaderCircle, Play, Search, X } from "lucide-react";
import Image from "next/image";
import { useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import objPalace from "@/assets/art/obj-palace.webp";
import sceneJackpot from "@/assets/art/scene-jackpot.webp";
import { useI18n } from "@/i18n/client";
import { GAMES, type Game } from "@/lib/data";
import { cx, formatMoney, wait } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { GameIcon, type GameIconName } from "../game-icon";
import { GameThumb } from "../game-thumb";
import { Mascot } from "../mascot";
import { SectionHeading } from "../section-heading";
import { Sheet } from "../sheet";

const FILTERS = [
  { id: "hot", label: "ยอดนิยม", icon: "fire" },
  { id: "new", label: "มาใหม่", icon: "sparkle" },
  { id: "jackpot", label: "แจ็คพอต", icon: "money-bag" },
  { id: "all", label: "ทั้งหมด", icon: "lucky-cat" },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: GameIconName }>;

type FilterId = (typeof FILTERS)[number]["id"];

const hueStyle = (hue: number) => ({ "--h": hue }) as CSSProperties;

/*
 * The popular tab shows its games in a fresh random order on every visit. The seed is drawn once
 * per page load in the browser; the server (and hydration) use the catalogue order, then the
 * shuffled order takes over, below the fold, before the player scrolls to it.
 */
const VISIT_SEED = typeof window === "undefined" ? null : Math.floor(Math.random() * 2 ** 31);
const subscribeNothing = () => () => {};
const useVisitSeed = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => VISIT_SEED,
    () => null,
  );

/** Fisher-Yates driven by a small seeded generator (mulberry32), so the order is stable within a visit. */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const out = items.slice();
  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function GameLobby() {
  const baseId = useId();
  const [filter, setFilter] = useState<FilterId>("hot");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Game | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { t } = useI18n();

  const trimmed = query.trim();
  const searching = trimmed.length > 0;

  const seed = useVisitSeed();
  const games = useMemo(() => {
    if (searching) {
      const needle = trimmed.toLowerCase();
      // Names are English; descriptions are searched in the language on screen.
      return GAMES.filter(
        (game) => game.name.toLowerCase().includes(needle) || t(game.blurb).toLowerCase().includes(needle),
      );
    }
    if (filter === "all") return GAMES;
    const list = GAMES.filter((game) => game.tags.includes(filter));
    return filter === "hot" && seed !== null ? shuffled(list, seed) : list;
  }, [filter, searching, trimmed, seed, t]);

  function selectFilter(id: FilterId) {
    setFilter(id);
    setQuery("");
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = FILTERS.length - 1;
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % FILTERS.length
        : event.key === "ArrowLeft"
          ? (index - 1 + FILTERS.length) % FILTERS.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    selectFilter(FILTERS[next].id);
    tabRefs.current[next]?.focus();
  }

  return (
    <section id="games" aria-labelledby={`${baseId}-title`} className="scroll-mt-32 px-4 pt-7">
      <SectionHeading
        id={`${baseId}-title`}
        emoji="slot-machine"
        art={objPalace}
        aside={<span className="text-sm text-mist">{t("{count} เกม", { count: GAMES.length })}</span>}
      >
        {t("เกม pussy888")}
      </SectionHeading>

      <div role="search" className="relative mt-4">
        <label htmlFor={`${baseId}-q`} className="sr-only">
          {t("ค้นหาเกม")}
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-dust" aria-hidden />
        <input
          id={`${baseId}-q`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("ค้นหาเกม เช่น Buffalo Blitz")}
          autoComplete="off"
          enterKeyHint="search"
          className="field-input pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-mist hover:text-cream"
            aria-label={t("ล้างคำค้นหา")}
          >
            <X className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>

      <div role="tablist" aria-label={t("หมวดเกม")} className="mt-3 grid grid-cols-4 gap-2">
        {FILTERS.map((item, i) => {
          const selectedTab = !searching && filter === item.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={selectedTab}
              aria-controls={`${baseId}-panel`}
              tabIndex={filter === item.id ? 0 : -1}
              onKeyDown={(event) => onTabKeyDown(event, i)}
              onClick={() => selectFilter(item.id)}
              className={cx(
                "group flex min-h-[4.5rem] flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 pt-2 pb-1.5 text-sm leading-snug font-semibold transition-[color,border-color,scale] duration-200 ease-out-quart active:scale-[0.97]",
                selectedTab
                  ? "border-gold-400 bg-[radial-gradient(110%_90%_at_50%_12%,var(--color-ruby-600),var(--color-ruby-800))] text-gold-300 shadow-[inset_0_1px_0_oklch(0.8_0.1_18/0.4),0_0.5rem_1.25rem_oklch(0.06_0.02_18/0.5)]"
                  : "border-velvet-700 bg-velvet-900 text-mist hover:border-velvet-600 hover:text-cream",
              )}
            >
              <GameIcon
                name={item.icon}
                size={36}
                className={cx(
                  "w-8 transition-[translate,scale] duration-300 ease-out-quart",
                  selectedTab ? "-translate-y-0.5 scale-115" : "group-hover:-translate-y-0.5",
                )}
              />
              {t(item.label)}
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${filter}`} className="mt-4">
        <p aria-live="polite" className={searching && games.length > 0 ? "mb-3 text-sm text-mist" : "sr-only"}>
          {searching ? (games.length > 0 ? t("พบ {count} เกม", { count: games.length }) : t("ไม่พบเกมที่ตรงกับ {query}", { query: trimmed })) : ""}
        </p>
        {!searching && filter === "jackpot" ? (
          // The jackpot shelf opens under a marquee sign, the way a casino floor marks its progressive bank
          <div className="jackpot-banner">
            <Image src={sceneJackpot} alt="" fill sizes="(min-width: 30rem) 28rem, 92vw" placeholder="blur" draggable={false} className="object-cover" />
          </div>
        ) : null}
        {games.length > 0 ? (
          <ul key={`${filter}-${trimmed}`} className="grid grid-cols-3 gap-x-3 gap-y-4">
            {games.map((game, i) => (
              <li key={game.id} className="stagger-in" style={{ "--i": i } as CSSProperties}>
                <GameCard game={game} onOpen={setSelected} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptySearch query={trimmed} onPick={setSelected} />
        )}
      </div>

      <GameSheet game={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

function GameCard({ game, onOpen }: { game: Game; onOpen: (game: Game) => void }) {
  return (
    <button type="button" onClick={() => onOpen(game)} className="game-card group block w-full text-left">
      {/* Covers carry their own title art (some with HOT/NEW ribbons), so nothing sits on them and the name goes below */}
      <span className="game-art block aspect-[3/4]" style={hueStyle(game.hue)}>
        <Image
          src={game.image}
          alt=""
          fill
          sizes="(min-width: 30rem) 9rem, 30vw"
          draggable={false}
          className="game-photo object-cover"
        />
      </span>
      <span className="mt-1.5 block truncate px-0.5 text-[0.8125rem] leading-snug font-semibold text-cream">
        {game.name}
      </span>
      <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-xs text-dust">
        <span className="tabular-nums">
          RTP <span className="font-semibold text-gold-300">{game.rtp.toFixed(1)}%</span>
        </span>
        <VolatilityBars level={game.volatility} />
      </span>
    </button>
  );
}

const VOLATILITY_LEVEL: Record<Game["volatility"], number> = { "ต่ำ": 1, "กลาง": 2, "สูง": 3 };

/** Three rising bars, filled by volatility. Text alternative carries the meaning. */
function VolatilityBars({ level }: { level: Game["volatility"] }) {
  const { t } = useI18n();
  const filled = VOLATILITY_LEVEL[level];
  const label = t("ความผันผวน{level}", { level: t(level) });
  return (
    <span className="flex items-end gap-[2px]" title={label}>
      <span className="sr-only">{label}</span>
      {[0.375, 0.5625, 0.75].map((height, i) => (
        <span
          key={height}
          aria-hidden
          className={cx("w-[3px] rounded-full", i < filled ? "bg-gold-500" : "bg-velvet-700")}
          style={{ height: `${height}rem` }}
        />
      ))}
    </span>
  );
}

function EmptySearch({ query, onPick }: { query: string; onPick: (game: Game) => void }) {
  const { t } = useI18n();
  const picks = GAMES.filter((game) => game.tags.includes("hot")).slice(0, 3);
  return (
    <div className="rounded-3xl border border-dashed border-velvet-700 px-4 py-8 text-center">
      <Mascot mood="wow" size={60} />
      <p className="mt-2 font-semibold text-cream">{t("ไม่พบเกม “{query}”", { query })}</p>
      <p className="mt-1 text-sm text-mist">{t("ลองพิมพ์ชื่อเกมภาษาอังกฤษ หรือเลือกเกมยอดนิยมด้านล่าง")}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {picks.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onPick(game)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-velvet-700 bg-velvet-900 py-1 pr-4 pl-1.5 text-sm text-cream transition-colors hover:border-gold-600"
          >
            <GameThumb image={game.image} size={28} className="w-7" />
            {game.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function GameSheet({ game, onClose }: { game: Game | null; onClose: () => void }) {
  const titleId = useId();
  const { member } = useAppState();
  const { openAuth } = useUI();
  const { t } = useI18n();
  const [shown, setShown] = useState<Game | null>(game);
  const [launch, setLaunch] = useState<"idle" | "loading" | "demo">("idle");

  // Keep the last game on screen while the sheet slides away.
  if (game && game !== shown) {
    setShown(game);
    setLaunch("idle");
  }

  async function play() {
    setLaunch("loading");
    await wait(1100);
    setLaunch("demo");
  }

  return (
    <Sheet open={game !== null} onClose={onClose} titleId={titleId} title={shown?.name ?? ""}>
      {shown ? (
        <>
          <div className="game-art relative aspect-[16/9] w-full" style={hueStyle(shown.hue)}>
            <Image
              src={shown.image}
              alt=""
              width={300}
              height={400}
              sizes="8rem"
              draggable={false}
              className="absolute top-1/2 left-1/2 aspect-[3/4] h-[86%] w-auto -translate-x-1/2 -translate-y-1/2 rounded-xl object-cover shadow-[0_0.75rem_1.5rem_oklch(0.08_0.03_20/0.6)]"
            />
          </div>
          <p className="mt-4 text-mist">{t(shown.blurb)}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-velvet-700 py-4 text-sm">
            <div>
              <dt className="text-dust">{t("อัตราจ่าย (RTP)")}</dt>
              <dd className="mt-0.5 font-semibold text-cream tabular-nums">{shown.rtp.toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="text-dust">{t("ความผันผวน")}</dt>
              <dd className="mt-0.5 font-semibold text-cream">{t(shown.volatility)}</dd>
            </div>
            {shown.maxWin !== undefined ? (
              <div>
                <dt className="text-dust">{t("ชนะสูงสุด")}</dt>
                <dd className="mt-0.5 font-semibold text-gold-300 tabular-nums">x{formatMoney(shown.maxWin, 0)}</dd>
              </div>
            ) : null}
            {shown.lines ? (
              <div>
                <dt className="text-dust">{t("รูปแบบ")}</dt>
                <dd className="mt-0.5 font-semibold text-cream">{t(shown.lines)}</dd>
              </div>
            ) : null}
          </dl>

          {member ? (
            <button
              type="button"
              onClick={play}
              disabled={launch === "loading"}
              className="btn btn-lg btn-ruby gloss mt-5 w-full"
            >
              {launch === "loading" ? (
                <>
                  <LoaderCircle className="size-5 animate-spin" aria-hidden />
                  {t("กำลังเปิดเกม…")}
                </>
              ) : (
                <>
                  <Play className="size-5" aria-hidden />
                  {t("เข้าเล่น {game}", { game: shown.name })}
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                openAuth("login");
              }}
              className="btn btn-lg btn-ruby gloss mt-5 w-full"
            >
              {t("เข้าสู่ระบบเพื่อเล่น")}
            </button>
          )}

          <p role="status" className={launch === "demo" ? "mt-3 rounded-2xl bg-velvet-850 px-4 py-3 text-sm text-mist" : "sr-only"}>
            {launch === "demo" ? t("ตอนนี้เป็นข้อมูลตัวอย่าง ยังไม่ได้เชื่อมต่อระบบเกม pussy888 เมื่อเชื่อม API แล้วปุ่มนี้จะเปิดเกมทันที") : ""}
          </p>
        </>
      ) : null}
    </Sheet>
  );
}
