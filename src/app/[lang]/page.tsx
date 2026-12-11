import type { Metadata } from "next";
import { DailyCheckin } from "@/components/home/daily-checkin";
import { GameLobby } from "@/components/home/game-lobby";
import { HeroActions } from "@/components/home/hero-actions";
import { JoinOpener } from "@/components/home/join-opener";
import { LuckyWheel } from "@/components/home/lucky-wheel";
import { PointShop } from "@/components/home/point-shop";
import { PromoCarousel } from "@/components/home/promo-carousel";
import { ReferralCard } from "@/components/home/referral-card";
import { SectionNav } from "@/components/home/section-nav";
import { VipLadder } from "@/components/home/vip-ladder";
import { WinTicker } from "@/components/home/win-ticker";
import { Winners } from "@/components/home/winners";
import { languageAlternates, localizePath } from "@/i18n/config";
import { getI18n, getLocale } from "@/i18n/server";
import { getBanners, getLobbyGames, getRecentWins } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: { canonical: localizePath(locale, "/"), languages: languageAlternates("/") } };
}

export default async function HomePage() {
  const { locale, t } = await getI18n();
  const [banners, wins, games] = await Promise.all([getBanners(locale), getRecentWins(), getLobbyGames(locale)]);
  return (
    <>
      <h1 className="sr-only">{t("pussykh เว็บเกม pussy888")}</h1>
      <JoinOpener />
      <WinTicker items={wins.ticker} />
      <PromoCarousel banners={banners} />
      <HeroActions />
      <SectionNav hasWinners={wins.winners.length >= 3} />
      <GameLobby games={games} />
      <LuckyWheel />
      <DailyCheckin />
      <PointShop />
      <VipLadder />
      <ReferralCard />
      <Winners winners={wins.winners} />
    </>
  );
}
