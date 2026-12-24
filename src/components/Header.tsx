import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { PROFILE } from '../data/portfolio';
import { GooeyNav, NavItem } from './GooeyNav';
import { Monogram } from './Monogram';
import { ResumeButton } from './ResumeButton';

const NAV_ITEMS: NavItem[] = [
  { href: '#work', label: 'Work' },
  { href: '#approach', label: 'Mindset' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

export const Header: React.FC<{ onOpenResume: () => void }> = ({ onOpenResume }) => {
  const { theme, toggleTheme } = usePreferences();
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const clickLockRef = useRef<number>(0);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.querySelector(item.href)).filter(
      (el): el is HTMLElement => el instanceof HTMLElement
    );
    if (sections.length === 0) return;

    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      if (performance.now() < clickLockRef.current) return;

      // At very bottom of page, always highlight the last section (Contact)
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveIdx(NAV_ITEMS.length - 1);
        return;
      }

      // Reading line ~38% down from top of viewport
      const readingLine = window.innerHeight * 0.38;
      let currentIdx = 0;
      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();
        if (rect.top <= readingLine) {
          currentIdx = i;
        }
      }
      setActiveIdx(currentIdx);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActive);
    };

    // Observe all sections + viewport scroll so tall/short sections & fast scrolls always sync
    const observer = new IntersectionObserver(scheduleUpdate, {
      threshold: [0, 0.25, 0.5, 0.75, 1],
    });
    sections.forEach((sec) => observer.observe(sec));
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    updateActive();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleNavSelect = (idx: number) => {
    clickLockRef.current = performance.now() + 750;
    setActiveIdx(idx);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-50 glass-panel border-x-0 border-t-0"
      role="banner"
    >
      <nav
        ref={navRef}
        className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between"
        aria-label="Primary"
      >
        <a
          href="#"
          className="font-semibold text-sm tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary flex items-center gap-2 text-foreground rounded"
          aria-label={`${PROFILE.name}, home`}
        >
          <Monogram className="w-7 h-7 text-primary" />
          {PROFILE.name}
        </a>

        <div className="hidden md:block">
          <GooeyNav
            items={NAV_ITEMS}
            initialActiveIndex={0}
            activeIndexOverride={activeIdx}
            onSelect={handleNavSelect}
          />
        </div>

        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8 h-8 rounded-full border border-border bg-card/60 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <ResumeButton variant="ghost" onOpen={onOpenResume} />
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="md:hidden w-11 h-11 flex items-center justify-center rounded-md hover:bg-muted/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden border-t border-border bg-background/95 backdrop-blur"
          >
            <ul className="px-6 py-4 space-y-1" role="list">
              {NAV_ITEMS.map((item, idx) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => {
                      handleNavSelect(idx);
                      setOpen(false);
                    }}
                    className={`flex items-center gap-3 py-3 px-3 rounded-lg text-sm transition-colors font-mono ${
                      activeIdx === idx
                        ? 'text-primary bg-primary/10'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'
                    }`}
                  >
                    <span className="text-primary/60 text-xs" aria-hidden="true">
                      0{idx + 1}.
                    </span>
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2 border-t border-border flex items-center justify-between px-3 py-2">
                <ResumeButton
                  variant="ghost"
                  onOpen={() => {
                    setOpen(false);
                    onOpenResume();
                  }}
                />
                <button
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-primary transition-colors px-2.5 py-1.5 rounded-full border border-border"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5" /> Light
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" /> Dark
                    </>
                  )}
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
