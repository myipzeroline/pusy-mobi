"use client";

import { Coins, Flame, LoaderCircle, Play, Search, Sparkles, X, type LucideIcon } from "lucide-react";
import { useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { GAMES, type Game, type GameTag } from "@/lib/data";
import { cx, formatMoney, wait } from "@/lib/format";
import { useAppState } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Emoji } from "../emoji";
import { SectionHeading } from "../section-heading";
import { Sheet } from "../sheet";

const FILTERS = [
  { id: "hot", label: "ยอดนิยม", emoji: "fire" },
  { id: "new", label: "มาใหม่", emoji: "sparkles" },
  { id: "jackpot", label: "แจ็คพอต", emoji: "money-bag" },
  { id: "all", label: "ทั้งหมด", emoji: "cat-face" },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

const BADGES: Record<GameTag, { label: string; className: string; Icon: LucideIcon }> = {
  jackpot: { label: "แจ็คพอต", className: "bg-gold-400 text-gold-ink", Icon: Coins },
  new: { label: "ใหม่", className: "bg-jade text-velvet-950", Icon: Sparkles },
  hot: { label: "ฮิต", className: "bg-ruby-600 text-cream", Icon: Flame },
};

const BADGE_PRIORITY: GameTag[] = ["jackpot", "new", "hot"];

const hueStyle = (hue: number) => ({ "--h": hue }) as CSSProperties;

export function GameLobby() {
  const baseId = useId();
  const [filter, setFilter] = useState<FilterId>("hot");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Game | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const trimmed = query.trim();
  const searching = trimmed.length > 0;

  const games = useMemo(() => {
    if (searching) {
      const needle = trimmed.toLowerCase();
      return GAMES.filter((game) => game.name.toLowerCase().includes(needle) || game.blurb.includes(trimmed));
    }
    return filter === "all" ? GAMES : GAMES.filter((game) => game.tags.includes(filter));
  }, [filter, searching, trimmed]);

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
        aside={<span className="text-sm text-dust">{GAMES.length} เกม</span>}
      >
        เกม pussy888
      </SectionHeading>

      <div role="search" className="relative mt-4">
        <label htmlFor={`${baseId}-q`} className="sr-only">
          ค้นหาเกม
        </label>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-dust" aria-hidden />
        <input
          id={`${baseId}-q`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาเกม เช่น Great Blue หรือ ช้าง"
          autoComplete="off"
          enterKeyHint="search"
          className="field-input pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-0.5 grid size-11 -translate-y-1/2 place-items-center rounded-xl text-mist hover:text-cream"
            aria-label="ล้างคำค้นหา"
          >
            <X className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>

      <div role="tablist" aria-label="หมวดเกม" className="mt-3 grid grid-cols-4 gap-2">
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
              <Emoji
                name={item.emoji}
                size={36}
                className={cx(
                  "w-8 transition-[translate,scale] duration-300 ease-out-quart",
                  selectedTab ? "-translate-y-0.5 scale-115" : "group-hover:-translate-y-0.5",
                )}
              />
              {item.label}
            </button>
          );
        })}
      </div>

      <div id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${filter}`} className="mt-4">
        <p aria-live="polite" className={searching && games.length > 0 ? "mb-3 text-sm text-mist" : "sr-only"}>
          {searching ? (games.length > 0 ? `พบ ${games.length} เกม` : `ไม่พบเกมที่ตรงกับ ${trimmed}`) : ""}
        </p>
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
  const tag = BADGE_PRIORITY.find((t) => game.tags.includes(t));
  const badge = tag ? BADGES[tag] : null;

  return (
    <button type="button" onClick={() => onOpen(game)} className="game-card group block w-full text-left">
      <span className="game-art block aspect-[4/5]" style={hueStyle(game.hue)}>
        <Emoji
          name={game.art}
          size={96}
          className="game-emoji absolute top-[42%] left-1/2 w-[70%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0.5rem_0.75rem_oklch(0.08_0.03_20/0.55)]"
        />
        {badge ? (
          <span
            className={cx(
              "absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[0.6875rem] leading-tight font-semibold",
              badge.className,
            )}
          >
            <badge.Icon className="size-3" aria-hidden />
            {badge.label}
          </span>
        ) : null}
        <span className="game-name absolute inset-x-0 bottom-0 line-clamp-2 px-2 pt-5 pb-2 text-[0.8125rem] leading-tight font-semibold text-cream">
          {game.name}
        </span>
      </span>
      <span className="mt-1.5 flex items-center justify-between gap-1 px-0.5 text-xs text-dust">
        <span className="tabular-nums">RTP {game.rtp.toFixed(1)}%</span>
        <VolatilityBars level={game.volatility} />
      </span>
    </button>
  );
}

const VOLATILITY_LEVEL: Record<Game["volatility"], number> = { "ต่ำ": 1, "กลาง": 2, "สูง": 3 };

/** Three rising bars, filled by volatility. Text alternative carries the meaning. */
function VolatilityBars({ level }: { level: Game["volatility"] }) {
  const filled = VOLATILITY_LEVEL[level];
  return (
    <span className="flex items-end gap-[2px]" title={`ความผันผวน${level}`}>
      <span className="sr-only">ความผันผวน{level}</span>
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
  const picks = GAMES.filter((game) => game.tags.includes("hot")).slice(0, 3);
  return (
    <div className="rounded-3xl border border-dashed border-velvet-700 px-4 py-8 text-center">
      <Emoji name="cat-face" size={56} className="mx-auto w-14" />
      <p className="mt-3 font-semibold text-cream">ไม่พบเกม “{query}”</p>
      <p className="mt-1 text-sm text-mist">ลองพิมพ์ชื่อเกมภาษาอังกฤษ หรือเลือกเกมยอดนิยมด้านล่าง</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {picks.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onPick(game)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-velvet-700 bg-velvet-900 py-1 pr-4 pl-1.5 text-sm text-cream transition-colors hover:border-gold-600"
          >
            <Emoji name={game.art} size={28} className="w-7" />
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
            <Emoji
              name={shown.art}
              size={160}
              className="float-soft absolute top-1/2 left-1/2 w-36 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0.75rem_1rem_oklch(0.08_0.03_20/0.6)]"
            />
          </div>
          <p className="mt-4 text-mist">{shown.blurb}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-velvet-700 py-4 text-sm">
            <div>
              <dt className="text-dust">อัตราจ่าย (RTP)</dt>
              <dd className="mt-0.5 font-semibold text-cream tabular-nums">{shown.rtp.toFixed(1)}%</dd>
            </div>
            <div>
              <dt className="text-dust">ความผันผวน</dt>
              <dd className="mt-0.5 font-semibold text-cream">{shown.volatility}</dd>
            </div>
            <div>
              <dt className="text-dust">ชนะสูงสุด</dt>
              <dd className="mt-0.5 font-semibold text-gold-300 tabular-nums">x{formatMoney(shown.maxWin, 0)}</dd>
            </div>
            <div>
              <dt className="text-dust">รูปแบบ</dt>
              <dd className="mt-0.5 font-semibold text-cream">{shown.lines}</dd>
            </div>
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
                  กำลังเปิดเกม…
                </>
              ) : (
                <>
                  <Play className="size-5" aria-hidden />
                  เข้าเล่น {shown.name}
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
              เข้าสู่ระบบเพื่อเล่น
            </button>
          )}

          <p role="status" className={launch === "demo" ? "mt-3 rounded-2xl bg-velvet-850 px-4 py-3 text-sm text-mist" : "sr-only"}>
            {launch === "demo" ? "ตอนนี้เป็นข้อมูลตัวอย่าง ยังไม่ได้เชื่อมต่อระบบเกม pussy888 เมื่อเชื่อม API แล้วปุ่มนี้จะเปิดเกมทันที" : ""}
          </p>
        </>
      ) : null}
    </Sheet>
  );
}
