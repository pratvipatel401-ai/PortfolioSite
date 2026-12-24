import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

interface PreferencesContextValue {
  reducedMotion: boolean;
  particles: boolean;
  theme: ThemeMode;
  setReducedMotion: (v: boolean) => void;
  setParticles: (v: boolean) => void;
  setTheme: (v: ThemeMode) => void;
  toggleTheme: () => void;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  reducedMotion: false,
  particles: true,
  theme: 'light',
  setReducedMotion: () => {},
  setParticles: () => {},
  setTheme: () => {},
  toggleTheme: () => {},
});

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('pref-reduced-motion');
      if (stored !== null) return stored === 'true';
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  const [particles, setParticles] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('pref-particles');
      return stored === null ? true : stored === 'true';
    } catch {
      return true;
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const stored = localStorage.getItem('pref-theme');
      return stored === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('pref-reduced-motion', String(reducedMotion));
    } catch {
      // ignore storage errors
    }
  }, [reducedMotion]);

  useEffect(() => {
    try {
      localStorage.setItem('pref-particles', String(particles));
    } catch {
      // ignore storage errors
    }
  }, [particles]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('light', theme === 'light');
    root.style.colorScheme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f5f8fc' : '#7c3aed');
    }
    try {
      localStorage.setItem('pref-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <PreferencesContext.Provider
      value={{
        reducedMotion,
        particles,
        theme,
        setReducedMotion,
        setParticles,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => useContext(PreferencesContext);
