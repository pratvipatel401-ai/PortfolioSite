import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { usePreferences } from '../context/PreferencesContext';
import { PROFILE } from '../data/portfolio';

const EASE = [0.22, 1, 0.36, 1] as const;

const STATUS_MESSAGES = [
  'Initializing interface',
  'Loading projects & assets',
  'Ready',
];

export const PageLoader: React.FC = () => {
  const { reducedMotion, theme } = usePreferences();
  const isLight = theme === 'light';
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const duration = reducedMotion ? 450 : 1350;
    const start = performance.now();
    let raf = 0;
    let doneTimer = 0;
    let cancelled = false;
    let fontsReady = false;

    const finish = () => {
      if (cancelled) return;
      setProgress(100);
      doneTimer = window.setTimeout(() => {
        if (!cancelled) {
          setVisible(false);
          document.body.style.overflow = prevOverflow;
        }
      }, reducedMotion ? 120 : 280);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
      });
    } else {
      fontsReady = true;
    }

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;
      const ratio = Math.min(elapsed / duration, 1);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - ratio, 3);
      const pct = Math.min(99, Math.round(eased * 100));
      setProgress(pct);

      if (ratio < 1 || (!fontsReady && elapsed < 2600)) {
        raf = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [reducedMotion]);

  const statusText =
    progress < 45 ? STATUS_MESSAGES[0] : progress < 95 ? STATUS_MESSAGES[1] : STATUS_MESSAGES[2];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="page-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: reducedMotion ? 1 : 1.02 }}
          transition={{ duration: reducedMotion ? 0.25 : 0.55, ease: EASE }}
          className="fixed inset-0 z-[250] flex flex-col items-center justify-center bg-background overflow-hidden select-none"
          role="status"
          aria-live="polite"
          aria-label={`Loading ${PROFILE.name} portfolio`}
        >
          {/* Subtle grid backdrop */}
          <div className="absolute inset-0 grid-lines opacity-20 pointer-events-none" />

          {/* Soft violet ambient glow */}
          <div
            className="absolute w-[420px] h-[420px] rounded-full blur-[110px] opacity-30 pointer-events-none"
            style={{
              background: isLight
                ? 'radial-gradient(circle, hsl(var(--primary)) 0%, #1e3a8a 45%, transparent 72%)'
                : 'radial-gradient(circle, hsl(var(--primary)) 0%, #6d28d9 45%, transparent 72%)',
            }}
          />

          {/* Corner crosshair brackets */}
          <div className="absolute top-6 left-6 md:top-10 md:left-10 w-8 h-8 border-t border-l border-primary/40" />
          <div className="absolute top-6 right-6 md:top-10 md:right-10 w-8 h-8 border-t border-r border-primary/40" />
          <div className="absolute bottom-6 left-6 md:bottom-10 md:left-10 w-8 h-8 border-b border-l border-primary/40" />
          <div className="absolute bottom-6 right-6 md:bottom-10 md:right-10 w-8 h-8 border-b border-r border-primary/40" />

          {/* Center emblem */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="relative w-28 h-28 flex items-center justify-center mb-7">
              {!reducedMotion && (
                <motion.svg
                  viewBox="0 0 120 120"
                  className="absolute inset-0 w-full h-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    fill="none"
                    stroke="hsl(var(--primary) / 0.25)"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                  />
                </motion.svg>
              )}
              <svg
                viewBox="0 0 120 120"
                className="absolute inset-0 w-full h-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="hsl(var(--border))"
                  strokeWidth="1.5"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="46"
                  fill="none"
                  stroke="hsl(var(--primary-glow))"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 46}
                  strokeDashoffset={2 * Math.PI * 46 * (1 - progress / 100)}
                  style={{ transition: 'stroke-dashoffset 80ms linear' }}
                />
              </svg>
              <div
                className="relative z-10 w-[72px] h-[72px] rounded-full select-none"
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
              >
                <img
                  src="/images/profile.png"
                  alt={PROFILE.name}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  className={`protected-media w-full h-full rounded-full object-cover object-[center_18%] border border-primary/40 ${
                    isLight
                      ? 'shadow-[0_0_24px_rgba(37,99,235,0.4)]'
                      : 'shadow-[0_0_24px_rgba(168,85,247,0.45)]'
                  }`}
                />
                <span className="absolute inset-0 rounded-full" aria-hidden="true" />
              </div>
            </div>

            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-gradient">
              {PROFILE.name}
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground mt-2">
              {PROFILE.role}
            </p>

            {/* Progress bar */}
            <div className="mt-8 w-56 md:w-64">
              <div className="h-[2px] w-full bg-border overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    background: isLight
                      ? 'linear-gradient(90deg, #1e3a8a, #2563eb, #06b6d4)'
                      : 'linear-gradient(90deg, #7dd3fc, #a855f7, #f472b6)',
                    boxShadow: isLight
                      ? '0 0 12px rgba(37, 99, 235, 0.55)'
                      : '0 0 12px rgba(168, 85, 247, 0.75)',
                    transition: 'width 80ms linear',
                  }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest">
                <span className="text-muted-foreground/80">{statusText}</span>
                <span className="text-primary tabular-nums">
                  {String(progress).padStart(2, '0')}%
                </span>
              </div>
            </div>
          </motion.div>

          {/* Subtle bottom metadata */}
          <div className="absolute bottom-8 font-mono text-[10px] text-muted-foreground/50 tracking-[0.22em]">
            BHARUCH · GUJARAT · IN
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
