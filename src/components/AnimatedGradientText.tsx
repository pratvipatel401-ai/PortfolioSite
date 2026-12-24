import React, { useEffect, useRef } from 'react';
import { motion, useAnimationFrame, useMotionValue, useTransform } from 'framer-motion';
import { usePreferences } from '../context/PreferencesContext';

interface AnimatedGradientTextProps {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
  animationSpeed?: number;
}

export const AnimatedGradientText: React.FC<AnimatedGradientTextProps> = ({
  children,
  className = '',
  colors = ['#7dd3fc', '#c084fc', '#f472b6', '#7dd3fc'],
  animationSpeed = 5,
}) => {
  const { reducedMotion } = usePreferences();
  const progress = useMotionValue(0);
  const elapsedRef = useRef(0);
  const lastRef = useRef<number | null>(null);
  const duration = animationSpeed * 1000;

  useAnimationFrame((time) => {
    if (reducedMotion) return;
    if (lastRef.current === null) {
      lastRef.current = time;
      return;
    }
    const delta = time - lastRef.current;
    lastRef.current = time;
    elapsedRef.current += delta;
    const cycle = duration * 2;
    const mod = elapsedRef.current % cycle;
    progress.set(mod < duration ? (mod / duration) * 100 : 100 - ((mod - duration) / duration) * 100);
  });

  useEffect(() => {
    elapsedRef.current = 0;
    progress.set(0);
  }, [animationSpeed, progress]);

  const backgroundPosition = useTransform(progress, (v) => `${v}% 50%`);
  const gradient = [...colors, colors[0]].join(', ');

  return (
    <motion.div className={`animated-gradient-text ${className}`}>
      <motion.span
        className="text-content"
        style={{
          backgroundImage: `linear-gradient(to right, ${gradient})`,
          backgroundSize: '300% 100%',
          backgroundRepeat: 'repeat',
          backgroundPosition,
        }}
      >
        {children}
      </motion.span>
    </motion.div>
  );
};
