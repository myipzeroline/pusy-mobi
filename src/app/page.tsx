import { DailyCheckin } from "@/components/home/daily-checkin";
import { GameLobby } from "@/components/home/game-lobby";
import { HeroActions } from "@/components/home/hero-actions";
import { JackpotPlaque } from "@/components/home/jackpot-plaque";
import { LuckyWheel } from "@/components/home/lucky-wheel";
import { PromoCarousel } from "@/components/home/promo-carousel";
import { ReferralCard } from "@/components/home/referral-card";
import { SectionNav } from "@/components/home/section-nav";
import { VipLadder } from "@/components/home/vip-ladder";
import { WinTicker } from "@/components/home/win-ticker";
import { Winners } from "@/components/home/winners";

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">pussykh เว็บเกม pussy888</h1>
      <WinTicker />
      <PromoCarousel />
      <HeroActions />
      <JackpotPlaque />
      <SectionNav />
      <GameLobby />
      <LuckyWheel />
      <DailyCheckin />
      <VipLadder />
      <ReferralCard />
      <Winners />
    </>
  );
}
