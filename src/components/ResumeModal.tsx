import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { ACHIEVEMENTS, CERTIFICATIONS, PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const handlePrint = () => {
    const win = window.open('', '_blank', 'width=860,height=1000');
    if (!win) return;
    const html = `<!doctype html>
<html><head><title>${PROFILE.name} — Resume</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; color: #111; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.45; font-size: 13px; }
  h1 { text-align: center; margin: 0 0 4px; font-size: 26px; }
  .sub { text-align: center; font-size: 12px; color: #333; margin-bottom: 18px; }
  .sub a { color: #1d4ed8; text-decoration: none; }
  h2 { font-size: 14px; border-bottom: 1px solid #222; padding-bottom: 3px; margin: 18px 0 8px; }
  ul { margin: 4px 0 8px 18px; padding: 0; }
  li { margin-bottom: 2px; }
  .row { display: flex; justify-content: space-between; }
  .proj-title { font-weight: bold; margin-top: 8px; }
  .proj-stack { font-size: 12px; color: #333; margin-bottom: 2px; }
</style></head><body>
  <h1>${PROFILE.name}</h1>
  <div class="sub">
    ${PROFILE.location}<br/>
    ${PROFILE.phone} &nbsp;&nbsp; <a href="mailto:${PROFILE.email}">${PROFILE.email}</a><br/>
    <a href="${PROFILE.linkedin}">${PROFILE.linkedin.replace('https://', '')}</a> &nbsp;&nbsp;
    <a href="${PROFILE.github}">${PROFILE.github.replace('https://', '')}</a>
  </div>
  <h2>Professional Summary</h2>
  <p>${PROFILE.summary}</p>
  <h2>Skills</h2>
  ${SKILL_GROUPS.map((g) => `<div><strong>${g.label}:</strong> ${g.items.join(', ')}</div>`).join('')}
  <div><strong>Languages:</strong> ${PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(', ')}</div>
  <h2>Projects</h2>
  ${PROJECTS.map(
    (p) => `
    <div class="proj-title">${p.title} – ${p.role}</div>
    <div class="proj-stack">${p.stack.join(', ')}</div>
    <ul>${p.systems.slice(0, 3).map((b) => `<li>${b}</li>`).join('')}</ul>`
  ).join('')}
  <h2>Education</h2>
  <div class="row"><strong>${PROFILE.education.degree}</strong><span>${PROFILE.education.period}</span></div>
  <div>${PROFILE.education.institution}</div>
  <h2>Certifications</h2>
  <ul>${CERTIFICATIONS.map((c) => `<li class="row"><span>${c.title} – ${c.issuer}</span><span>${c.date}</span></li>`).join('')}</ul>
  <h2>Achievements &amp; Participation</h2>
  <ul>${ACHIEVEMENTS.map((a) => `<li>${a}</li>`).join('')}</ul>
</body></html>`;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Pratvi Patel Resume"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-card border border-border rounded-xl shadow-soft"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-card/95 backdrop-blur border-b border-border">
              <span className="font-mono text-xs text-primary">RESUME · {PROFILE.name.toUpperCase()}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground font-mono text-xs rounded hover:shadow-glow transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="w-8 h-8 border border-border rounded flex items-center justify-center hover:border-primary/60 hover:text-primary transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-6 text-sm">
              <div className="flex flex-col items-center text-center border-b border-border pb-5">
                <div
                  className="relative w-20 h-20 rounded-xl mb-3 select-none"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                >
                  <img
                    src="/images/profile.png"
                    alt={PROFILE.name}
                    draggable={false}
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                    className="protected-media w-full h-full rounded-xl object-cover object-[center_18%] border border-primary/30 shadow-glow-sm"
                  />
                  <span className="absolute inset-0 rounded-xl" aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-semibold tracking-tight">{PROFILE.name}</h3>
                <p className="text-muted-foreground mt-1">{PROFILE.location}</p>
                <p className="font-mono text-xs text-muted-foreground mt-2">
                  {PROFILE.phoneDisplay} · {PROFILE.email}
                </p>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                  Professional Summary
                </div>
                <p className="text-muted-foreground leading-relaxed">{PROFILE.summary}</p>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                  Education
                </div>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium">{PROFILE.education.degree}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {PROFILE.education.period}
                  </span>
                </div>
                <p className="text-muted-foreground text-xs mt-0.5">{PROFILE.education.institution}</p>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                  Skills
                </div>
                <div className="space-y-1.5 text-muted-foreground">
                  {SKILL_GROUPS.map((g) => (
                    <p key={g.label}>
                      <span className="text-foreground font-medium">{g.label}:</span>{' '}
                      {g.items.join(', ')}
                    </p>
                  ))}
                  <p>
                    <span className="text-foreground font-medium">Languages:</span>{' '}
                    {PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(', ')}
                  </p>
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                  Projects
                </div>
                <div className="space-y-4">
                  {PROJECTS.map((p) => (
                    <div key={p.id} className="border-l-2 border-primary/40 pl-4">
                      <div className="font-medium">
                        {p.title} <span className="text-muted-foreground font-normal">— {p.role}</span>
                      </div>
                      <div className="font-mono text-[11px] text-primary/80 mt-0.5">
                        {p.stack.join(' · ')}
                      </div>
                      <ul className="mt-1.5 space-y-1 text-muted-foreground text-xs list-disc list-inside">
                        {p.systems.slice(0, 3).map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                  Certifications
                </div>
                <ul className="space-y-1 text-muted-foreground text-xs">
                  {CERTIFICATIONS.map((c) => (
                    <li key={c.title} className="flex justify-between gap-4">
                      <span>
                        {c.title} — {c.issuer}
                      </span>
                      <span className="font-mono shrink-0">{c.date}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-primary mb-2">
                  Achievements &amp; Participation
                </div>
                <ul className="space-y-1 text-muted-foreground text-xs list-disc list-inside">
                  {ACHIEVEMENTS.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
