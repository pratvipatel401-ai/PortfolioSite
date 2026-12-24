import React from 'react';
import { PRINCIPLES } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export const ApproachSection: React.FC = () => (
  <section
    id="approach"
    aria-labelledby="approach-heading"
    className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
  >
    <SectionHeading
      id="approach-heading"
      index="02 · Engineering mindset"
      title="How I approach building."
      subtitle="Core fundamentals paired with hands-on collaboration across coursework, projects, and hackathons."
    />

    <div className="bezel-shell">
      <div className="grid md:grid-cols-2 gap-px bg-border rounded-[calc(1.125rem-6px)] overflow-hidden">
        {PRINCIPLES.map((item, idx) => (
          <Reveal key={item.n} delay={idx * 0.06}>
            <div className="bg-card p-8 md:p-10 h-full hover:bg-muted/60 transition-colors duration-500 group cursor-default shadow-refract">
              <div className="font-mono text-xs text-primary mb-6 tabular-nums">{item.n}</div>
              <h3 className="text-xl md:text-2xl font-semibold mb-3 tracking-[-0.02em]">{item.title}</h3>
              <p className="text-muted-foreground leading-[1.7] text-sm md:text-[15px]">{item.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);
