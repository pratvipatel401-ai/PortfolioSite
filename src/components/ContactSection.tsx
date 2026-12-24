import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { CONTACT_LINKS, PROFILE } from '../data/portfolio';
import { BorderGlowCard } from './BorderGlowCard';
import { IndiaMap } from './IndiaMap';
import { Reveal } from './Reveal';

export const ContactSection: React.FC = () => {
  const { theme } = usePreferences();
  const isLight = theme === 'light';
  const glowColors = isLight
    ? ['#2563eb', '#0284c7', '#06b6d4']
    : ['#c084fc', '#f472b6', '#38bdf8'];

  return (
  <section
    id="contact"
    aria-labelledby="contact-heading"
    className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
  >
    <Reveal>
      <div className="flex items-center gap-4 mb-8">
        <span className="font-mono text-xs text-primary">04 · Contact</span>
        <span className="h-px flex-1 bg-border max-w-[120px]" />
      </div>
    </Reveal>

    <Reveal delay={0.05}>
      <h2
        id="contact-heading"
        className="text-4xl md:text-7xl lg:text-8xl font-semibold tracking-[-0.035em] leading-[1.01] text-gradient max-w-4xl"
      >
        Let&apos;s build
        <br />
        something solid.
      </h2>
    </Reveal>

    <Reveal delay={0.15}>
      <p className="mt-8 max-w-lg text-muted-foreground leading-[1.7]">
        Open to entry-level Web Development and Full-Stack Development roles, internships, and
        collaborative projects.
      </p>
    </Reveal>

    <Reveal delay={0.25}>
      <motion.a
        href={`mailto:${PROFILE.email}`}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="group mt-12 inline-flex items-center gap-4 pl-6 pr-2 py-2 rounded-full bg-primary text-primary-foreground font-mono text-sm shadow-glow hover:shadow-[0_0_64px_hsl(var(--primary)/0.48)] transition-all whitespace-nowrap"
      >
        <span>Start a conversation</span>
        <span
          className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105"
          aria-hidden="true"
        >
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </motion.a>
    </Reveal>

    <Reveal delay={0.3}>
      <BorderGlowCard
        edgeSensitivity={30}
        backgroundColor={isLight ? 'hsl(var(--card))' : 'hsl(var(--background))'}
        borderRadius={12}
        glowRadius={30}
        coneSpread={25}
        colors={glowColors}
        className="mt-24"
      >
        <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center p-6 md:p-10">
          <div>
            <div className="font-mono text-xs text-primary mb-4 tracking-widest uppercase">
              <span className="inline-block w-2 h-2 rounded-full bg-primary mr-3 animate-pulse" />
              Based in India
            </div>
            <h3 className="text-2xl md:text-3xl font-semibold tracking-tight mb-4">
              Working from Bharuch,
              <br />
              shipping worldwide.
            </h3>
            <p className="text-muted-foreground text-sm md:text-base max-w-md leading-relaxed">
              IST (UTC+5:30). Fluent in English, Hindi, and Gujarati. Comfortable collaborating with
              engineering teams in person or remotely.
            </p>
          </div>
          <IndiaMap />
        </div>
      </BorderGlowCard>
    </Reveal>

    <Reveal delay={0.35}>
      <BorderGlowCard
        edgeSensitivity={30}
        backgroundColor={isLight ? 'hsl(var(--card))' : 'hsl(var(--background))'}
        borderRadius={12}
        glowRadius={30}
        coneSpread={25}
        colors={glowColors}
        className="mt-16"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-xl overflow-hidden">
          {CONTACT_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
              aria-label={`${link.label}: ${link.value}`}
              className="bg-card p-6 hover:bg-muted/60 transition-colors group"
            >
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                {link.label}
              </div>
              <div className="text-sm group-hover:text-primary transition-colors break-all">
                {link.value}
              </div>
            </a>
          ))}
        </div>
      </BorderGlowCard>
    </Reveal>
  </section>
  );
};
