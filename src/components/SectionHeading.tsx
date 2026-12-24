import React from 'react';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  index: string;
  title: string;
  subtitle?: string;
  id?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ index, title, subtitle, id }) => (
  <div className="mb-16 md:mb-24" id={id}>
    <Reveal>
      <div className="flex items-center gap-4 mb-5">
        <span className="font-mono text-xs text-primary tabular-nums">{index}</span>
        <span className="h-px flex-1 bg-border max-w-[96px]" />
      </div>
    </Reveal>
    <Reveal delay={0.05}>
      <h2 className="font-display text-3xl md:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-gradient">
        {title}
      </h2>
    </Reveal>
    {subtitle && (
      <Reveal delay={0.1}>
        <p className="mt-4 max-w-[58ch] text-muted-foreground leading-[1.7]">{subtitle}</p>
      </Reveal>
    )}
  </div>
);
