import React, { useEffect, useRef, useState } from 'react';

export interface NavItem {
  href: string;
  label: string;
}

interface GooeyNavProps {
  items: NavItem[];
  animationTime?: number;
  particleCount?: number;
  particleDistances?: [number, number];
  particleR?: number;
  timeVariance?: number;
  colors?: number[];
  initialActiveIndex?: number;
  activeIndexOverride?: number;
  onSelect?: (index: number) => void;
}

export const GooeyNav: React.FC<GooeyNavProps> = ({
  items,
  animationTime = 600,
  particleCount = 14,
  particleDistances = [75, 10],
  particleR = 85,
  timeVariance = 250,
  colors = [1, 2, 3, 1, 2, 3, 1, 4],
  initialActiveIndex = 0,
  activeIndexOverride,
  onSelect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const filterRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex);

  const noise = (n = 1) => n / 2 - Math.random() * n;
  const getXY = (distance: number, pointIndex: number, totalPoints: number): [number, number] => {
    const angle = ((360 + noise(8)) / totalPoints) * pointIndex * (Math.PI / 180);
    return [distance * Math.cos(angle), distance * Math.sin(angle)];
  };

  const makeParticles = (element: HTMLElement) => {
    const t = animationTime * 2 + timeVariance;
    element.style.setProperty('--time', `${t}ms`);
    for (let i = 0; i < particleCount; i++) {
      const time = animationTime * 2 + noise(timeVariance * 2);
      const rotate = noise(particleR / 10);
      const start = getXY(particleDistances[0], particleCount - i, particleCount);
      const end = getXY(particleDistances[1] + noise(7), particleCount - i, particleCount);
      const scale = 1 + noise(0.2);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const rot = rotate > 0 ? (rotate + particleR / 20) * 10 : (rotate - particleR / 20) * 10;

      element.classList.remove('active');
      window.setTimeout(() => {
        const p = document.createElement('span');
        const dot = document.createElement('span');
        p.classList.add('particle');
        p.style.setProperty('--start-x', `${start[0]}px`);
        p.style.setProperty('--start-y', `${start[1]}px`);
        p.style.setProperty('--end-x', `${end[0]}px`);
        p.style.setProperty('--end-y', `${end[1]}px`);
        p.style.setProperty('--time', `${time}ms`);
        p.style.setProperty('--scale', `${scale}`);
        p.style.setProperty('--color', `var(--color-${color}, white)`);
        p.style.setProperty('--rotate', `${rot}deg`);
        dot.classList.add('point');
        p.appendChild(dot);
        element.appendChild(p);
        requestAnimationFrame(() => {
          element.classList.add('active');
        });
        window.setTimeout(() => {
          try {
            element.removeChild(p);
          } catch {
            // already removed
          }
        }, time);
      }, 30);
    }
  };

  const updateEffectPosition = (li: HTMLElement) => {
    if (!containerRef.current || !filterRef.current || !textRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const pos = li.getBoundingClientRect();
    const styles = {
      left: `${pos.x - containerRect.x}px`,
      top: `${pos.y - containerRect.y}px`,
      width: `${pos.width}px`,
      height: `${pos.height}px`,
    };
    Object.assign(filterRef.current.style, styles);
    Object.assign(textRef.current.style, styles);
    textRef.current.textContent = li.textContent || '';
  };

  const activate = (li: HTMLElement, index: number, notifyParent = true) => {
    if (activeIndex === index) return;
    setActiveIndex(index);
    if (notifyParent) onSelect?.(index);
    updateEffectPosition(li);
    if (filterRef.current) {
      filterRef.current.querySelectorAll('.particle').forEach((p) => p.remove());
      makeParticles(filterRef.current);
    }
    if (textRef.current) {
      textRef.current.classList.remove('active');
      void textRef.current.offsetWidth;
      textRef.current.classList.add('active');
    }
  };

  useEffect(() => {
    if (typeof activeIndexOverride !== 'number' || activeIndexOverride === activeIndex) return;
    const li = navRef.current?.querySelectorAll('li')[activeIndexOverride] as HTMLElement | undefined;
    if (li) {
      activate(li, activeIndexOverride, false);
    } else {
      setActiveIndex(activeIndexOverride);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndexOverride]);

  useEffect(() => {
    if (!navRef.current || !containerRef.current) return;
    const activeLi = navRef.current.querySelectorAll('li')[activeIndex] as HTMLElement | undefined;
    if (activeLi) {
      updateEffectPosition(activeLi);
      textRef.current?.classList.add('active');
    }
    const observer = new ResizeObserver(() => {
      const current = navRef.current?.querySelectorAll('li')[activeIndex] as HTMLElement | undefined;
      if (current) updateEffectPosition(current);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [activeIndex]);

  return (
    <div className="gooey-nav-container" ref={containerRef}>
      <nav aria-label="Sections">
        <ul ref={navRef}>
          {items.map((item, idx) => (
            <li key={item.href} className={activeIndex === idx ? 'active' : ''}>
              <a
                href={item.href}
                onClick={(e) => {
                  const li = e.currentTarget.parentElement;
                  if (li) activate(li, idx);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <span className="effect filter" ref={filterRef} aria-hidden="true" />
      <span className="effect text" ref={textRef} aria-hidden="true" />
    </div>
  );
};
