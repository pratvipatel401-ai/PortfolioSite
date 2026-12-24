import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePreferences } from '../context/PreferencesContext';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className, y = 24 }) => {
  const prefersReduced = useReducedMotion();
  const { reducedMotion } = usePreferences();
  const isReduced = Boolean(prefersReduced || reducedMotion);

  return (
    <motion.div
      initial={{ opacity: 0, y: isReduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{
        duration: isReduced ? 0.2 : 0.7,
        ease: [0.22, 1, 0.36, 1],
        delay: isReduced ? 0 : delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
