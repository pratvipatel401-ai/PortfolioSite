import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { DOMAIN_FILTERS, PROJECTS, ProjectItem, STACK_FILTERS } from '../data/portfolio';
import { ProjectModal } from './ProjectModal';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

const FilterPill: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  ariaLabel: string;
}> = ({ active, onClick, children, ariaLabel }) => (
  <button
    onClick={onClick}
    aria-pressed={active}
    aria-label={ariaLabel}
    className={`font-mono text-[11px] px-3 py-1.5 border transition-all rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
      active
        ? 'border-primary text-primary bg-primary/10'
        : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground/40'
    }`}
  >
    {children}
  </button>
);

export const WorkSection: React.FC = () => {
  const [domain, setDomain] = useState('All');
  const [stack, setStack] = useState('All');
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const filtered = useMemo(
    () =>
      PROJECTS.filter(
        (p) =>
          (domain === 'All' || p.domains.includes(domain)) &&
          (stack === 'All' || p.stackTags.includes(stack))
      ),
    [domain, stack]
  );

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="px-6 md:px-10 max-w-6xl mx-auto py-32 md:py-40"
    >
      <SectionHeading
        id="work-heading"
        index="01 · Selected work"
        title="Projects worth exploring."
        subtitle="Full-stack web applications focused on travel planning, expense tracking, and civic problem reporting. Click any project for the full breakdown."
      />

      <Reveal>
        <div className="bezel-shell mb-12">
          <div
            className="bezel-core space-y-4 p-6"
            role="group"
            aria-label="Project filters"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/70 mr-2">
                Domain
              </span>
              <FilterPill
                active={domain === 'All'}
                onClick={() => setDomain('All')}
                ariaLabel="Show all domains"
              >
                All
              </FilterPill>
              {DOMAIN_FILTERS.map((d) => (
                <FilterPill
                  key={d}
                  active={domain === d}
                  onClick={() => setDomain(d)}
                  ariaLabel={`Filter by ${d}`}
                >
                  {d}
                </FilterPill>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/70 mr-2">
                Stack
              </span>
              <FilterPill
                active={stack === 'All'}
                onClick={() => setStack('All')}
                ariaLabel="Show all stacks"
              >
                All
              </FilterPill>
              {STACK_FILTERS.map((s) => (
                <FilterPill
                  key={s}
                  active={stack === s}
                  onClick={() => setStack(s)}
                  ariaLabel={`Filter by ${s}`}
                >
                  {s}
                </FilterPill>
              ))}
            </div>
            <p className="font-mono text-[10px] text-muted-foreground/60 tabular-nums" aria-live="polite">
              {filtered.length} of {PROJECTS.length} projects
            </p>
          </div>
        </div>
      </Reveal>

      <ul className="space-y-5" role="list">
        {filtered.map((project, idx) => (
          <Reveal key={project.id} delay={Math.min(idx * 0.05, 0.2)}>
            <li className="bezel-shell">
              <motion.button
                whileHover="hover"
                onClick={() => setSelected(project)}
                aria-label={`Open ${project.title} details`}
                className="bezel-core w-full text-left grid md:grid-cols-12 gap-6 md:gap-8 p-6 md:p-8 relative cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors hover:border-primary/40"
              >
                <motion.div
                  variants={{ hover: { opacity: 1 } }}
                  initial={{ opacity: 0 }}
                  className="absolute inset-0 rounded-[inherit] bg-gradient-to-r from-primary/[0.05] to-transparent pointer-events-none"
                />
                <div className="md:col-span-2 font-mono text-xs text-muted-foreground flex flex-col justify-between gap-3 md:gap-4 relative">
                  <span className="tabular-nums font-medium">{project.year}</span>
                  <motion.div
                    variants={{ hover: { scale: 1.04 } }}
                    initial={{ scale: 1 }}
                    className="w-full aspect-[16/9] md:aspect-square border border-border overflow-hidden bg-muted/40 rounded-lg"
                  >
                    <img
                      src={project.image}
                      alt={`${project.title} preview thumbnail`}
                      loading="lazy"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </motion.div>
                </div>

                <div className="md:col-span-7 relative">
                  <h3 className="text-2xl md:text-4xl font-semibold tracking-tight flex items-center gap-3 text-foreground">
                    {project.title}
                    <motion.span
                      variants={{ hover: { x: 4, y: -4 } }}
                      transition={{ duration: 0.3 }}
                      className="inline-block text-primary"
                      aria-hidden="true"
                    >
                      <ArrowUpRight className="w-6 h-6" />
                    </motion.span>
                  </h3>
                  <p className="font-mono text-[11px] font-medium text-primary mt-2 uppercase tracking-[0.16em]">
                    {project.role}
                  </p>
                  <p className="mt-4 text-[15px] md:text-base text-foreground/90 leading-[1.75] max-w-[60ch]">
                    {project.solution}
                  </p>
                  <dl className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5">
                    {project.metrics.map((m) => (
                      <div key={m.label} className="flex items-baseline gap-2">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                          {m.label}
                        </dt>
                        <dd className="font-mono text-[11px] font-medium text-foreground px-2.5 py-0.5 bg-muted/60 border border-border rounded-md">
                          {m.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="md:col-span-3 md:pl-6 md:border-l border-border flex md:flex-col gap-2 items-start justify-center flex-wrap relative">
                  {project.domains.map((d) => (
                    <span
                      key={d}
                      className="font-mono text-[11px] px-2.5 py-1 bg-muted/40 border border-border text-foreground/85 group-hover:border-primary/45 group-hover:text-primary transition-colors rounded-md"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </motion.button>
            </li>
          </Reveal>
        ))}

        {filtered.length === 0 && (
          <li className="py-16 text-center font-mono text-sm text-muted-foreground">
            No projects match these filters.
          </li>
        )}
      </ul>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
};
