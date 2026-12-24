import React, { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ApproachSection } from './components/ApproachSection';
import { ComfortSettings } from './components/ComfortSettings';
import { ContactSection } from './components/ContactSection';
import { GlowCursor } from './components/GlowCursor';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LightThreeBackground } from './components/LightThreeBackground';
import { PageLoader } from './components/PageLoader';
import { ResumeModal } from './components/ResumeModal';
import { SkillsSection } from './components/SkillsSection';
import { WorkSection } from './components/WorkSection';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { PROFILE } from './data/portfolio';

const PortfolioShell: React.FC = () => {
  const { particles, reducedMotion, theme } = usePreferences();
  const isLight = theme === 'light';
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <PageLoader />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-full focus:bg-primary focus:text-primary-foreground focus:font-mono focus:text-xs"
      >
        Skip to content
      </a>

      {particles && (
        <div
          className="fixed inset-0 -z-10 pointer-events-none"
          aria-hidden="true"
        >
          <LightThreeBackground theme={theme} />
        </div>
      )}

      <div className="film-grain" aria-hidden="true" />
      <div className="fixed inset-0 z-[45] pointer-events-none" aria-hidden="true">
        <GlowCursor
          color={isLight ? '#2563eb' : '#a855f7'}
          secondaryColor={isLight ? '#1e3a8a' : '#6d28d9'}
          intensity={isLight ? 1.1 : 1.3}
          trailWidth={3.5}
          linger={1.4}
          glow={isLight ? 1.05 : 1.3}
          hotspot={isLight ? 0.55 : 0.85}
          clickBurst
          theme={theme}
          blendMode="normal"
          enabled={particles}
        />
      </div>

      <Header onOpenResume={() => setResumeOpen(true)} />

      <main id="main" className="relative min-h-[100dvh] overflow-x-hidden">
        <Hero onOpenResume={() => setResumeOpen(true)} />
        <WorkSection />
        <ApproachSection />
        <SkillsSection />
        <ContactSection />
      </main>

      <footer
        className="relative px-6 md:px-10 max-w-6xl mx-auto py-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-3 font-mono text-[11px] text-muted-foreground"
        role="contentinfo"
      >
        <span>
          © {new Date().getFullYear()} {PROFILE.name}. Built with clarity.
        </span>
        <span>Bharuch, Gujarat · IN</span>
      </footer>

      <ComfortSettings />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </MotionConfig>
  );
};

export function App() {
  return (
    <PreferencesProvider>
      <PortfolioShell />
    </PreferencesProvider>
  );
}

export default App;
