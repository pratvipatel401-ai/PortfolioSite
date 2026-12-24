import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Github, X } from 'lucide-react';
import { ProjectItem } from '../data/portfolio';
import { PixelTransition } from './PixelTransition';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [exiting, setExiting] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(() => {
    setExiting(true);
    window.setTimeout(() => {
      setExiting(false);
      onClose();
      prevFocusRef.current?.focus();
      prevFocusRef.current = null;
    }, 600);
  }, [onClose]);

  useEffect(() => {
    if (!project) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeBtnRef.current?.focus());
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [project, handleClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={handleClose}
          className="fixed inset-0 z-[100] flex items-end md:items-center justify-center p-0 md:p-6 bg-background/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby={`modal-title-${project.id}`}
        >
          <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full md:max-w-4xl max-h-[92vh] overflow-y-auto bg-card border border-border shadow-soft"
          >
            <PixelTransition isExiting={exiting} />

            <div className="sticky top-0 z-20 flex items-center justify-between px-6 md:px-10 py-5 bg-card/95 backdrop-blur border-b border-border">
              <span className="font-mono text-xs text-primary">{project.year}</span>
              <button
                ref={closeBtnRef}
                onClick={handleClose}
                aria-label="Close project details"
                className="w-9 h-9 border border-border flex items-center justify-center hover:border-primary/60 hover:text-primary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {project.image && (
              <div className="w-full border-b border-border overflow-hidden bg-muted/20">
                <motion.img
                  initial={{ scale: 1.06, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                  src={project.image}
                  alt={`${project.title} preview`}
                  className={`w-full h-auto max-h-[260px] md:max-h-[400px] object-cover object-center transition-all duration-700 ${
                    exiting ? 'grayscale' : 'grayscale-0'
                  }`}
                />
              </div>
            )}

            <div className="px-6 md:px-10 py-8 md:py-10">
              <h2
                id={`modal-title-${project.id}`}
                className="text-3xl md:text-6xl font-semibold tracking-tight text-gradient"
              >
                {project.title}
              </h2>
              <p className="font-mono text-xs font-medium text-primary mt-3 uppercase tracking-[0.16em]">
                {project.role}
              </p>

              <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border rounded-xl overflow-hidden">
                {project.metrics.map((m) => (
                  <div key={m.label} className="bg-card p-5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-1.5">
                      {m.label}
                    </div>
                    <div className="text-sm font-semibold tracking-tight text-foreground">{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-10 space-y-9">
                <div className="grid md:grid-cols-12 gap-4 md:gap-10">
                  <div className="md:col-span-3">
                    <div className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary flex items-center gap-2 pt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Problem
                    </div>
                  </div>
                  <div className="md:col-span-9">
                    <p className="text-[15px] md:text-[17px] text-foreground/85 leading-[1.78] max-w-[62ch]">
                      {project.problem}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-12 gap-4 md:gap-10">
                  <div className="md:col-span-3">
                    <div className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary flex items-center gap-2 pt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Solution
                    </div>
                  </div>
                  <div className="md:col-span-9">
                    <p className="text-[15px] md:text-[17px] text-foreground leading-[1.78] max-w-[62ch]">
                      {project.solution}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-12 gap-4 md:gap-10">
                  <div className="md:col-span-3">
                    <div className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary flex items-center gap-2 pt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" /> Outcome
                    </div>
                  </div>
                  <div className="md:col-span-9">
                    <p className="text-[15px] md:text-[17px] text-foreground leading-[1.78] max-w-[62ch]">
                      {project.impact}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-12 gap-4 md:gap-10 pt-9 border-t border-border">
                  <div className="md:col-span-3">
                    <div className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary pt-0.5">
                      Key Highlights
                    </div>
                  </div>
                  <div className="md:col-span-9">
                    <ul className="space-y-3.5 max-w-[62ch]">
                      {project.systems.map((s) => (
                        <li
                          key={s}
                          className="text-[15px] md:text-base text-foreground/90 flex gap-3.5 leading-[1.7] group"
                        >
                          <span className="font-mono text-primary mt-0.5 shrink-0">→</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid md:grid-cols-12 gap-4 md:gap-10 pt-9 border-t border-border">
                  <div className="md:col-span-3">
                    <div className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-primary pt-1">
                      Architecture
                    </div>
                  </div>
                  <div className="md:col-span-9">
                    <p className="font-mono text-sm text-foreground/90 leading-[1.75] bg-muted/50 p-5 md:p-6 border border-border rounded-xl">
                      {project.architecture}
                    </p>
                  </div>
                </div>

                <div className="pt-9 border-t border-border">
                  <div className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground mb-4">
                    Technology Stack
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono text-xs px-3.5 py-1.5 bg-muted/50 border border-border rounded-md text-foreground/90 hover:border-primary/50 hover:text-primary transition-colors cursor-default"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {project.github && (
                  <div className="pt-10 flex flex-wrap gap-4 border-t border-border">
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-3 px-8 py-3 border border-border font-mono text-xs hover:border-primary/60 hover:text-primary transition-all active:scale-95"
                    >
                      <Github className="w-4 h-4" />
                      Visit GitHub Profile
                    </a>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
