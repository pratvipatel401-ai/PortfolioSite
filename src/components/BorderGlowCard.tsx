import React, { useCallback, useRef } from 'react';

interface BorderGlowCardProps {
  children: React.ReactNode;
  className?: string;
  edgeSensitivity?: number;
  backgroundColor?: string;
  borderRadius?: number;
  glowRadius?: number;
  coneSpread?: number;
  colors?: string[];
  fillOpacity?: number;
}

const GRADIENT_POSITIONS = ['80% 55%', '69% 34%', '8% 6%', '41% 38%', '86% 85%'];
const GRADIENT_VARS = ['--gradient-one', '--gradient-two', '--gradient-three', '--gradient-four', '--gradient-five'];
const COLOR_INDICES = [0, 1, 2, 0, 1];

export const BorderGlowCard: React.FC<BorderGlowCardProps> = ({
  children,
  className = '',
  edgeSensitivity = 30,
  backgroundColor = 'hsl(var(--background))',
  borderRadius = 12,
  glowRadius = 30,
  coneSpread = 25,
  colors = ['#c084fc', '#f472b6', '#38bdf8'],
  fillOpacity = 0.25,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = e.clientX - rect.left - cx;
    const dy = e.clientY - rect.top - cy;
    const kx = dx !== 0 ? cx / Math.abs(dx) : Infinity;
    const ky = dy !== 0 ? cy / Math.abs(dy) : Infinity;
    const proximity = Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;

    el.style.setProperty('--edge-proximity', `${(proximity * 100).toFixed(2)}`);
    el.style.setProperty('--cursor-angle', `${angle.toFixed(2)}deg`);
  }, []);

  const gradientStyles: Record<string, string> = {};
  GRADIENT_VARS.forEach((v, idx) => {
    const color = colors[COLOR_INDICES[idx] % colors.length];
    gradientStyles[v] = `radial-gradient(at ${GRADIENT_POSITIONS[idx]}, ${color} 0px, transparent 50%)`;
  });
  gradientStyles['--gradient-base'] = `linear-gradient(${colors[0]} 0 100%)`;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`border-glow-card ${className}`}
      style={
        {
          '--card-bg': backgroundColor,
          '--edge-sensitivity': edgeSensitivity,
          '--border-radius': `${borderRadius}px`,
          '--glow-padding': `${glowRadius}px`,
          '--cone-spread': coneSpread,
          '--fill-opacity': fillOpacity,
          '--glow-color': 'hsl(var(--primary-glow) / 75%)',
          '--glow-color-30': 'hsl(var(--primary-glow) / 28%)',
          '--glow-color-10': 'hsl(var(--primary-glow) / 14%)',
          ...gradientStyles,
        } as React.CSSProperties
      }
    >
      <span className="edge-light" aria-hidden="true" />
      <div className="border-glow-inner">{children}</div>
    </div>
  );
};
