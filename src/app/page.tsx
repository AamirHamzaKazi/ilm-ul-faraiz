import { WelcomeFeatures } from '@/components/welcome/welcome-features';
import { WelcomeFooter } from '@/components/welcome/welcome-footer';
import { WelcomeHeader } from '@/components/welcome/welcome-header';
import { WelcomeHero } from '@/components/welcome/welcome-hero';

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-ilf-midnight text-ilf-ivory">
      <WelcomeHeader />
      <main className="flex-1">
        <WelcomeHero />
        <WelcomeFeatures />
      </main>
      <WelcomeFooter />
    </div>
  );
}
