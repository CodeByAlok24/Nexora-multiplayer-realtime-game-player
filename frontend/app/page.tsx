import { SiteHeader } from '@/components/landing/SiteHeader';
import { Hero } from '@/components/landing/Hero';
import { GameTicker, GamesSection } from '@/components/landing/GamesSection';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { MultiplayerSection } from '@/components/landing/MultiplayerSection';
import { TournamentSection } from '@/components/landing/TournamentSection';
import { WhyTeamsSection } from '@/components/landing/WhyTeamsSection';
import { FinalCta } from '@/components/landing/FinalCta';
import { SiteFooter } from '@/components/layout/SiteFooter';

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <GameTicker />
        <GamesSection />
        <HowItWorks />
        <MultiplayerSection />
        <TournamentSection />
        <WhyTeamsSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
