import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { PROFILE } from '../data/portfolio';
import { AnimatedGradientText } from './AnimatedGradientText';
import { ResumeButton } from './ResumeButton';
import { SplitFlapText } from './SplitFlapText';
import { TiltedCard } from './TiltedCard';

const EASE = [0.22, 1, 0.36, 1] as const;

const AVAILABLE_ROLES = [
  'FULL STACK DEV',
  'WEB DEVELOPER',
  'FRONTEND DEV',
  'SOFTWARE ENGINEER',
];

export const Hero: React.FC<{ onOpenResume: () => void }> = ({ onOpenResume }) => {
  const { theme } = usePreferences();
  const isLight = theme === 'light';

  return (
  <section
    id="hero"
    aria-labelledby="hero-heading"
    className="relative min-h-[100dvh] flex flex-col justify-center px-6 md:px-10 max-w-6xl mx-auto pt-24 pb-20"
  >
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
      className="mb-6 w-full overflow-x-auto no-scrollbar"
    >
      <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground mb-2.5">
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
        <span>Available for</span>
      </div>
      <div aria-live="polite">
        <SplitFlapText
          words={AVAILABLE_ROLES}
          flipDuration={0.09}
          stagger={0.035}
          cycleDelay={2000}
          charset="alphanumeric"
          flipsPerChar={5}
          order="left"
          align="left"
          tileStyle="board"
          tileColor={isLight ? '#eef3fb' : '#120d1f'}
          textColor={isLight ? '#10203a' : '#e9d5ff'}
          glare={isLight ? 0.16 : 0.28}
          depth={0.65}
          tileRadius={5}
          gap={4}
          fontSize="clamp(0.95rem, 2.2vw, 1.45rem)"
          loop
          padTo={17}
          intro
        />
      </div>
    </motion.div>

    <motion.div
      id="hero-heading"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
      className="max-w-5xl"
    >
      <AnimatedGradientText
        colors={
          isLight
            ? ['#0f2d73', '#0b4fd6', '#0369a1', '#0f2d73']
            : ['#7dd3fc', '#c084fc', '#f472b6', '#7dd3fc']
        }
        animationSpeed={5}
        className="font-display text-4xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.08]"
      >
        {PROFILE.tagline}
      </AnimatedGradientText>
    </motion.div>

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE, delay: 0.45 }}
      className="mt-12 flex flex-col md:flex-row items-center gap-10 md:gap-16"
    >
      <div className="relative shrink-0">
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.55 }}
          className="bezel-shell !rounded-full !p-2 w-52 h-52 md:w-64 md:h-64 aspect-square"
        >
          <TiltedCard
            imageSrc="/images/profile.png"
            altText="Pratvi Patel, Web & Full-Stack Developer based in Bharuch, India"
            scaleOnHover={1.22}
            rotateAmplitude={14}
            className="w-full h-full"
          />
        </motion.div>
      </div>

      <p className="text-base md:text-lg text-muted-foreground leading-[1.7] max-w-[54ch]">
        <span className="text-foreground font-semibold">{PROFILE.name}</span>,{' '}
        Computer Science undergraduate skilled in <span className="text-foreground/95 font-medium">Java</span>,{' '}
        <span className="text-foreground/95 font-medium">Python</span>, and{' '}
        <span className="text-foreground/95 font-medium">SQL</span> — building full-stack web applications with
        React, Next.js, and Supabase.{' '}
        <span className="text-foreground/95 font-medium">
          Available for freelance projects and full-time roles.
        </span>
      </p>
    </motion.div>

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE, delay: 0.75 }}
      className="mt-10 md:mt-14 flex flex-wrap items-center gap-x-5 gap-y-4 md:gap-6"
    >
      <a
        href="#work"
        className="group inline-flex items-center gap-2 text-sm font-mono text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded"
      >
        <span className="border-b border-foreground/40 group-hover:border-primary pb-1 transition-colors">
          Selected work
        </span>
        <ArrowDownRight
          className="w-4 h-4 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform"
          aria-hidden="true"
        />
      </a>
      <ResumeButton onOpen={onOpenResume} />
      <a
        href={PROFILE.github}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-mono text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded"
      >
        github ↗
      </a>
      <a
        href={PROFILE.linkedin}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-mono text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background rounded"
      >
        linkedin ↗
      </a>
    </motion.div>

    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.1, duration: 1 }}
      className="absolute bottom-8 left-6 md:left-10 font-mono text-[10px] text-muted-foreground/60 tracking-widest"
    >
      {PROFILE.coords}
    </motion.div>
  </section>
  );
};
