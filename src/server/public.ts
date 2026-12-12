import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getMessages } from "@/i18n/server";
import { translate } from "@/i18n/translate";
import { GAMES, type Game } from "@/lib/data";
import { isImageRef } from "@/lib/media-ref";
import { json, q } from "@/server/db";
import { bahtPerCredit } from "@/server/pussy888";
import { addDays, dayKey } from "@/server/rules/time";
import { getSettings } from "@/server/settings";
import { memberBanks } from "@/server/rules/banks";
import { providerOf } from "@/server/payments/providers";
import { gatewayLogoSrc } from "@/server/gateway-deposits";

/**
 * What every visitor sees, cached for a minute: banners, promotions, the site's contact details and
 * limits, the activity rules, and recent real wins and withdrawals. Staff edit all of it in the
 * back office; a change shows here within the cache time.
 */

type Locale = "th" | "en" | "lo" | "km";
type Texts = Record<string, Record<string, string>>;

const pick = (i18n: Texts, locale: Locale, key: string, thai: string) => (locale !== "th" && i18n[locale]?.[key]?.trim()) || thai;

export interface Banner {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  tone: "violet" | "gold" | "red" | "night";
  art: string;
  image: string | null;
  showText: boolean;
}

export async function getBanners(locale: Locale): Promise<Banner[]> {
  "use cache";
  cacheTag("content");
  cacheLife("minutes");
  try {
    const rows = await q<{ id: number; tag: string; title: string; subtitle: string; cta_label: string; cta_href: string; art: string; tone: Banner["tone"]; image: string | null; show_text: number; i18n: string | null }>(
      "SELECT id, tag, title, subtitle, cta_label, cta_href, art, tone, image, show_text, i18n FROM banners WHERE active = 1 ORDER BY sort, id",
    );
    return rows.map((r) => {
      const i18n = json.parse<Texts>(r.i18n, {});
      return {
        id: r.id,
        tag: pick(i18n, locale, "tag", r.tag),
        title: pick(i18n, locale, "title", r.title),
        subtitle: pick(i18n, locale, "subtitle", r.subtitle),
        cta: pick(i18n, locale, "ctaLabel", r.cta_label),
        href: r.cta_href || "/",
        tone: r.tone,
        art: r.art,
        image: r.image,
        showText: r.show_text === 1,
      };
    });
  } catch (error) {
    console.error("[public] banners:", error instanceof Error ? error.message : error);
    return [];
  }
}

export interface Promotion {
  id: number;
  title: string;
  summary: string;
  details: string;
  bonusPercent: number;
  /** satang */
  maxBonus: number;
  minDeposit: number;
  turnoverX: number;
  oncePerUser: boolean;
  /** picture reference (src/lib/media-ref), or null */
  image: string | null;
}

export async function getPromotions(locale: Locale): Promise<Promotion[]> {
  "use cache";
  cacheTag("content");
  cacheLife("minutes");
  try {
    const rows = await q<{ id: number; title: string; summary: string; details: string; bonus_percent: number; max_bonus: number; min_deposit: number; turnover_x: number; once_per_user: number; i18n: string | null; image: string | null }>(
      "SELECT * FROM promotions WHERE active = 1 ORDER BY sort, id",
    );
    return rows.map((r) => {
      const i18n = json.parse<Texts>(r.i18n, {});
      return {
        id: r.id,
        title: pick(i18n, locale, "title", r.title),
        summary: pick(i18n, locale, "summary", r.summary),
        details: pick(i18n, locale, "details", r.details),
        bonusPercent: Number(r.bonus_percent),
        maxBonus: Number(r.max_bonus),
        minDeposit: Number(r.min_deposit),
        turnoverX: Number(r.turnover_x),
        oncePerUser: r.once_per_user === 1,
        image: isImageRef(r.image) ? r.image : null,
      };
    });
  } catch (error) {
    console.error("[public] promotions:", error instanceof Error ? error.message : error);
    return [];
  }
}

/** Live payment gateways for the footer: the provider's name and logo only (never sandbox ones). */
async function publicGateways(): Promise<{ label: string; logo: string | null }[]> {
  const read = (logo: string) =>
    q<{ provider: string; logo: string | null }>(`SELECT provider, ${logo} AS logo FROM payment_gateways WHERE active = 1 AND archived_at IS NULL AND mode = 'live' ORDER BY sort, id`);
  try {
    // The logo column comes with the back office's migration 18.
    const rows = await read("logo").catch((error: { errno?: number }) => (error?.errno === 1054 ? read("NULL") : Promise.reject(error)));
    const seen = new Set<string>();
    return rows.flatMap((r) => {
      const provider = providerOf(r.provider);
      if (!provider || seen.has(provider.label)) return [];
      seen.add(provider.label);
      return [{ label: provider.label, logo: gatewayLogoSrc(provider, r.logo) }];
    });
  } catch (error) {
    if ((error as { errno?: number }).errno !== 1146) console.error("[public] gateways:", error instanceof Error ? error.message : error);
    return [];
  }
}

/** Settings a screen needs, safe to send to every visitor. Money in satang. */
export async function getSiteInfo(locale: Locale) {
  "use cache";
  cacheTag("settings");
  cacheLife("minutes");
  try {
    const [s, brand, gateways] = await Promise.all([getSettings(), readBrand(locale), publicGateways()]);
    const a = s.activities;
    return {
      brand,
      lineId: s.site.lineId,
      phone: s.site.phone,
      announcement: (locale !== "th" && s.site.announcementI18n?.[locale]?.trim()) || s.site.announcement,
      androidUrl: s.site.gameAndroidUrl,
      iosUrl: s.site.gameIosUrl,
      registrationOpen: s.site.registrationOpen,
      /** bank codes members may pick when linking their account, in the back office's order */
      banks: memberBanks(s.banks),
      /** live payment gateways (footer: how members can pay) */
      gateways,
      bahtPerCredit: bahtPerCredit(),
      wallet: { depositMin: s.wallet.depositMin, depositMax: s.wallet.depositMax, withdrawMin: s.wallet.withdrawMin, withdrawMax: s.wallet.withdrawMax, withdrawPerDay: s.wallet.withdrawPerDay, slipRequired: s.wallet.slipRequired, depositWindowMin: s.wallet.depositWindowMin },
      rewards: s.rewards,
      points: s.points,
      wheel: { enabled: a.wheel.enabled, cost: a.wheel.cost, dailyLimit: a.wheel.dailyLimit, turnoverX: a.wheel.turnoverX, prizes: a.wheel.prizes.map((p) => p.amount) },
      checkin: { enabled: a.checkin.enabled, rewards: a.checkin.rewards, requireDeposit: a.checkin.requireDeposit, withinDays: a.checkin.withinDays, minDeposit: a.checkin.minDeposit },
      // VIP levels: null while staff have them switched off (the member site then shows no levels).
      levels:
        a.levels.enabled && a.levels.tiers.length > 0
          ? {
              turnoverX: a.levels.turnoverX,
              tiers: a.levels.tiers.map((t) => ({ name: t.name, minBets: t.minBets, cashbackBp: t.cashbackBp, withdrawDaily: t.withdrawDaily, bonus: t.bonus })),
            }
          : null,
      shop: {
        enabled: a.shop.enabled,
        turnoverX: a.shop.turnoverX,
        perMemberDaily: a.shop.perMemberDaily,
        requireDeposit: a.shop.requireDeposit,
        withinDays: a.shop.withinDays,
        minDeposit: a.shop.minDeposit,
        items: a.shop.items.filter((i) => i.active).map((i) => ({ id: i.id, points: i.points, credit: i.credit })),
      },
    };
  } catch (error) {
    console.error("[public] settings:", error instanceof Error ? error.message : error);
    return null;
  }
}

export type SiteInfo = NonNullable<Awaited<ReturnType<typeof getSiteInfo>>>;

const mask = (phone: string | null) => (phone && phone.length >= 10 ? `${phone.slice(0, 2)}x-xxx-${phone.slice(-4)}` : "xxx-xxx-xxxx");

export interface Win {
  id: string;
  kind: "win" | "withdraw";
  phone: string;
  /** satang */
  amount: number;
  at: number;
}

/**
 * Real activity for the lobby's ticker and leaderboard: approved withdrawals and the members who won
 * most in pussy888 over the last week. Phones are masked; nothing is made up.
 */
export async function getRecentWins(): Promise<{ ticker: Win[]; winners: Win[] }> {
  "use cache";
  cacheTag("wins");
  cacheLife("minutes");
  try {
    const since = addDays(dayKey(Date.now()), -6);
    const [withdrawals, winners] = await Promise.all([
      q<{ id: number; amount: number; reviewed_at: number; phone: string | null }>(
        `SELECT w.id, w.amount, w.reviewed_at, u.phone FROM withdrawals w JOIN users u ON u.id = w.user_id
         WHERE w.status = 'approved' AND u.is_simulated = 0 ORDER BY w.reviewed_at DESC LIMIT 12`,
      ),
      q<{ user_id: number; won: number; phone: string | null }>(
        `SELECT s.user_id, -SUM(s.house_win) AS won, u.phone FROM game_daily_stats s JOIN users u ON u.id = s.user_id
         WHERE s.day_key >= ? GROUP BY s.user_id, u.phone HAVING SUM(s.house_win) < 0 ORDER BY won DESC LIMIT 10`,
        since,
      ),
    ]);
    return {
      ticker: withdrawals.map((w) => ({ id: `w${w.id}`, kind: "withdraw", phone: mask(w.phone), amount: Number(w.amount), at: Number(w.reviewed_at) })),
      winners: winners.map((w) => ({ id: `u${w.user_id}`, kind: "win", phone: mask(w.phone), amount: Number(w.won), at: 0 })),
    };
  } catch (error) {
    console.error("[public] wins:", error instanceof Error ? error.message : error);
    return { ticker: [], winners: [] };
  }
}

/* ---------- the game lobby ---------- */

/**
 * The lobby's games as staff manage them (back office: /lobby), per tab in their order. Until the
 * back office has created its table, the list the site launched with stands in.
 */
export async function getLobbyGames(locale: Locale): Promise<Game[]> {
  "use cache";
  cacheTag("content");
  cacheLife("minutes");
  try {
    const rows = await q<{ id: number; name: string; category: Game["tags"][number]; image: string; blurb: string; i18n: string | null; hue: number }>(
      "SELECT id, name, category, image, blurb, i18n, hue FROM lobby_games WHERE active = 1 ORDER BY FIELD(category, 'hot', 'new', 'jackpot'), sort, id",
    );
    return rows
      .filter((r) => isImageRef(r.image))
      .map((r) => {
        const i18n = json.parse<Record<string, { blurb?: string }>>(r.i18n, {});
        return {
          id: `g${r.id}`,
          name: r.name,
          image: r.image,
          hue: Number(r.hue),
          tags: [r.category],
          blurb: (locale !== "th" && i18n[locale]?.blurb?.trim()) || r.blurb,
        };
      });
  } catch (error) {
    if ((error as { errno?: number }).errno !== 1146) console.error("[public] lobby:", error instanceof Error ? error.message : error);
    const messages = await getMessages(locale);
    return GAMES.map((g) => ({ ...g, blurb: translate(messages, g.blurb) }));
  }
}

/* ---------- branding ---------- */

export interface Brand {
  /** the site's name in this language; null keeps the built-in wordmark */
  name: string | null;
  tagline: string | null;
  description: string | null;
  /** picture references (src/lib/media-ref) */
  logo: string | null;
  icon: string | null;
  share: string | null;
  /** the logo already spells the name */
  hideName: boolean;
}

const BRAND_FILE = /^brand-[a-z0-9-]{1,34}\.(webp|png)$/;

/** What staff set on the back office's branding page (settings row "branding"). */
async function readBrand(locale: Locale): Promise<Brand> {
  const row = await q<{ value: string }>("SELECT `value` FROM settings WHERE `key` = 'branding'");
  const b = json.parse<Record<string, unknown>>(row[0]?.value, {});
  const text = (v: unknown) => {
    const t = (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {}) as Record<string, unknown>;
    const s = (locale !== "th" && typeof t[locale] === "string" && (t[locale] as string).trim()) || (typeof t.th === "string" && t.th.trim()) || "";
    return s || null;
  };
  const picture = (v: unknown) => (isImageRef(v) && !v.startsWith("/") && BRAND_FILE.test(v.slice(v.lastIndexOf("/") + 1)) ? v : null);
  return {
    name: text(b.name),
    tagline: text(b.tagline),
    description: text(b.description),
    logo: picture(b.logo),
    icon: picture(b.icon),
    share: picture(b.share),
    hideName: b.hideName === true,
  };
}
