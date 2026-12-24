import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { usePreferences } from '../context/PreferencesContext';
import { bharuchCoords, indiaStates } from '../data/indiaMapData';

export const IndiaMap: React.FC = () => {
  const { reducedMotion, theme } = usePreferences();
  const isLight = theme === 'light';
  const [mounted, setMounted] = useState(false);
  const pulse = !reducedMotion && mounted;

  useEffect(() => {
    setMounted(true);
  }, []);

  const gujarat = indiaStates.gj;
  if (!gujarat) {
    return <div className="w-full aspect-[612/696] bg-muted/10 animate-pulse rounded" />;
  }

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div
        className="absolute inset-0 -z-10 rounded-full blur-3xl opacity-40"
        style={{
          background:
            'radial-gradient(circle at 18% 55%, hsl(var(--primary) / 0.45), transparent 55%)',
        }}
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 612 696"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto"
        role="img"
        aria-label="Map of India with Gujarat state highlighted, marking Bharuch"
      >
        <g
          fill={isLight ? 'hsl(var(--muted) / 0.85)' : 'hsl(var(--muted) / 0.55)'}
          stroke={isLight ? 'hsl(var(--foreground) / 0.32)' : 'hsl(var(--foreground) / 0.38)'}
          strokeWidth={1.6}
          strokeLinejoin="round"
        >
          {Object.entries(indiaStates)
            .filter(([key]) => key !== 'gj')
            .map(([key, state]) => (
              <path
                key={key}
                d={state.d}
                className="transition-colors hover:fill-muted-foreground/30 duration-300"
              />
            ))}
        </g>

        {mounted && (
          <path
            d={gujarat.d}
            fill={isLight ? 'hsl(var(--primary) / 0.25)' : 'hsl(var(--primary) / 0.4)'}
            stroke={isLight ? 'hsl(var(--primary))' : 'hsl(var(--primary-glow))'}
            strokeWidth={2.6}
            strokeLinejoin="round"
            style={{
              animation: 'fade-in 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards',
              opacity: 0,
            }}
          />
        )}

        <g transform={`translate(${bharuchCoords.x} ${bharuchCoords.y})`}>
          {pulse && (
            <motion.circle
              r={4}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth={1}
              initial={{ scale: 1, opacity: 0.8 }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
          <circle r={4.5} fill="hsl(var(--primary) / 0.35)" />
          <circle r={2} fill="hsl(var(--primary-glow))" />
          <line
            x1={0}
            y1={-6}
            x2={34}
            y2={-24}
            stroke="hsl(var(--primary-glow) / 0.85)"
            strokeWidth={1.2}
          />
          <text
            x={38}
            y={-25}
            fill="hsl(var(--foreground))"
            fontSize={9}
            fontFamily="JetBrains Mono, monospace"
            letterSpacing={1}
          >
            BHARUCH
          </text>
          <text
            x={38}
            y={-15}
            fill="hsl(var(--muted-foreground))"
            fontSize={6.5}
            fontFamily="JetBrains Mono, monospace"
            letterSpacing={0.8}
          >
            21.70N · 72.99E
          </text>
        </g>
      </svg>
    </div>
  );
};
