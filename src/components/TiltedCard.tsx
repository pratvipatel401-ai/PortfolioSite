import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const springConfig = { damping: 30, stiffness: 100, mass: 2 };

interface TiltedCardProps {
  imageSrc: string;
  altText: string;
  scaleOnHover?: number;
  rotateAmplitude?: number;
  className?: string;
}

export const TiltedCard: React.FC<TiltedCardProps> = ({
  imageSrc,
  altText,
  scaleOnHover = 1.05,
  rotateAmplitude = 12,
  className = '',
}) => {
  const ref = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(0, springConfig);
  const rotateY = useSpring(0, springConfig);
  const scale = useSpring(1, springConfig);
  const liftY = useSpring(0, { damping: 24, stiffness: 180, mass: 1 });
  const opacity = useSpring(0, springConfig);
  const rotateFigcaption = useSpring(0, { stiffness: 350, damping: 30, mass: 1 });
  const [lastY, setLastY] = useState(0);
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;
    rotateX.set((offsetY / (rect.height / 2)) * -rotateAmplitude);
    rotateY.set((offsetX / (rect.width / 2)) * rotateAmplitude);
    x.set(e.clientX - rect.left);
    y.set(e.clientY - rect.top);
    rotateFigcaption.set(-(offsetY - lastY) * 0.6);
    setLastY(offsetY);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    scale.set(scaleOnHover);
    liftY.set(-32);
    opacity.set(1);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    opacity.set(0);
    scale.set(1);
    liftY.set(0);
    rotateX.set(0);
    rotateY.set(0);
    rotateFigcaption.set(0);
  };

  return (
    <figure
      ref={ref}
      className={`tilted-card-figure select-none ${hovered ? 'z-20' : 'z-10'} ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <motion.div
        className="tilted-card-inner w-full h-full rounded-full transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          rotateX,
          rotateY,
          scale,
          y: liftY,
          boxShadow: hovered
            ? '0 40px 84px -14px rgba(0, 0, 0, 0.65), 0 0 48px -4px hsl(var(--primary) / 0.45)'
            : '0 6px 18px -8px rgba(0, 0, 0, 0.25)',
        }}
      >
        <motion.img
          src={imageSrc}
          alt={altText}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          className="tilted-card-img protected-media w-full h-full border border-border/80"
        />
        <span
          className="absolute inset-0 rounded-full z-10 select-none"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
          aria-hidden="true"
        />
      </motion.div>
    </figure>
  );
};
