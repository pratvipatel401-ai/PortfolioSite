import React from 'react';
import { ACHIEVEMENTS, CERTIFICATIONS, PROFILE, SKILL_GROUPS } from '../data/portfolio';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

export const SkillsSection: React.FC = () => (
  <section
    id="skills"
    aria-labelledby="skills-heading"
    className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
  >
    <SectionHeading
      id="skills-heading"
      index="03 · Toolkit"
      title="Skills & credentials."
      subtitle="Languages, web stack, databases, certifications, and academic milestones."
    />

    <div className="grid md:grid-cols-2 gap-12 md:gap-20">
      <div className="space-y-10">
        {SKILL_GROUPS.map((group, idx) => (
          <Reveal key={group.label} delay={idx * 0.05}>
            <div>
              <div className="flex items-baseline justify-between mb-4 pb-3 border-b border-border">
                <span className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
                  {group.label}
                </span>
                <span className="font-mono text-xs text-primary/70 tabular-nums">0{group.items.length}</span>
              </div>
              <ul className="flex flex-wrap gap-2.5">
                {group.items.map((item) => (
                  <li key={`${group.label}-${item}`}>
                    <span className="inline-block px-4 py-2 border border-border rounded-md bg-card/80 text-foreground/90 text-sm md:text-[15px] shadow-refract transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 hover:text-primary cursor-default hover:shadow-glow-sm active:scale-[0.98]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1}>
        <div className="md:pl-10 md:border-l border-border">
          <div className="font-mono text-xs text-muted-foreground tracking-widest uppercase mb-6">
            Certifications
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {CERTIFICATIONS.map((cert) => (
              <li key={cert.title}>
                <span className="inline-block px-4 py-2 border border-border rounded-md bg-card/80 text-foreground/90 text-sm shadow-refract transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary/10 hover:text-primary cursor-default hover:shadow-glow-sm">
                  {cert.title}{' '}
                  <span className="text-muted-foreground font-mono text-xs tabular-nums">
                    · {cert.issuer} ({cert.date})
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div className="bezel-shell mt-10">
            <div className="bezel-core p-6">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                Education
              </div>
              <p className="text-sm font-medium leading-relaxed">{PROFILE.education.degree}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {PROFILE.education.institution} ·{' '}
                <span className="font-mono text-xs text-primary/80 tabular-nums">{PROFILE.education.period}</span>
              </p>
            </div>
          </div>

          <div className="bezel-shell mt-4">
            <div className="bezel-core p-6">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                Achievements &amp; Participation
              </div>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {ACHIEVEMENTS.map((a) => (
                  <li key={a} className="flex gap-3 leading-relaxed">
                    <span className="font-mono text-primary/70 shrink-0">→</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bezel-shell mt-4">
            <div className="bezel-core p-6">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground mb-3">
                Languages
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {PROFILE.languages.map((lang) => (
                  <span key={lang.name}>
                    <span className="text-foreground/90">{lang.name}</span>{' '}
                    <span className="font-mono text-xs text-muted-foreground">({lang.level})</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);
