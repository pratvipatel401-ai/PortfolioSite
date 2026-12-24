import React, { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';

export const PixelTransition: React.FC<{ isExiting: boolean }> = ({ isExiting }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const cells = useMemo(() => {
    const arr: { r: number; c: number; key: string }[] = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 14; c++) {
        arr.push({ r, c, key: `${r}-${c}` });
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const pixels = containerRef.current.querySelectorAll('.pixel');
    if (isExiting) {
      gsap.to(pixels, {
        opacity: 1,
        duration: 0.2,
        stagger: { each: 0.004, from: 'random' },
        ease: 'power2.inOut',
      });
    } else {
      gsap.fromTo(
        pixels,
        { opacity: 1 },
        {
          opacity: 0,
          duration: 0.22,
          stagger: { each: 0.004, from: 'start' },
          ease: 'power2.inOut',
          delay: 0.08,
        }
      );
    }
  }, [isExiting]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[200] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: 'repeat(14, 1fr)',
          gridTemplateRows: 'repeat(10, 1fr)',
        }}
      >
        {cells.map((cell) => (
          <div
            key={cell.key}
            className="pixel bg-background border-[0.5px] border-primary/5"
            style={{ opacity: isExiting ? 0 : 1 }}
          />
        ))}
      </div>
      <div className="absolute inset-0 z-[210] pointer-events-none overflow-hidden opacity-[0.06]">
        <div className="w-full h-[2px] bg-primary shadow-[0_0_15px_hsl(var(--primary))] animate-scan" />
      </div>
    </div>
  );
};
