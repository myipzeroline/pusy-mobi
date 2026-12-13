import type { Metadata } from "next";
import { DailyCheckin } from "@/components/home/daily-checkin";
import { DailyMissions } from "@/components/home/daily-missions";
import { HeroActions } from "@/components/home/hero-actions";
import { JoinOpener } from "@/components/home/join-opener";
import { LuckyWheel } from "@/components/home/lucky-wheel";
import { PlayGate } from "@/components/home/play-gate";
import { PointShop } from "@/components/home/point-shop";
import { PromoCarousel } from "@/components/home/promo-carousel";
import { ReferralCard } from "@/components/home/referral-card";
import { SectionNav } from "@/components/home/section-nav";
import { TournamentBoard } from "@/components/home/tournament-board";
import { VipLadder } from "@/components/home/vip-ladder";
import { WinTicker } from "@/components/home/win-ticker";
import { Winners } from "@/components/home/winners";
import { languageAlternates, localizePath } from "@/i18n/config";
import { getI18n, getLocale } from "@/i18n/server";
import { SITE } from "@/lib/site";
import { getBanners, getLobbyGames, getRecentWins, getSiteInfo, getTicker, getTournamentBoard } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: { canonical: localizePath(locale, "/"), languages: languageAlternates("/") } };
}

export default async function HomePage() {
  const { locale, t } = await getI18n();
  const [banners, wins, games, site, ticker, board] = await Promise.all([
    getBanners(locale),
    getRecentWins(),
    getLobbyGames(locale),
    getSiteInfo(locale),
    getTicker(locale),
    getTournamentBoard(),
  ]);
  return (
    <>
      <h1 className="sr-only">{t("{name} เว็บเกม pussy888", { name: site?.brand.name ?? SITE.name })}</h1>
      <JoinOpener />
      <WinTicker items={ticker} />
      <PromoCarousel banners={banners} />
      <HeroActions />
      <SectionNav hasWinners={wins.winners.length >= 3} />
      <PlayGate games={games} />
      <LuckyWheel />
      <DailyCheckin />
      <DailyMissions />
      <PointShop />
      <VipLadder />
      <ReferralCard />
      <TournamentBoard board={board} />
      <Winners winners={wins.winners} />
    </>
  );
}
