import React from 'react';

export const Monogram: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M 22 85 Q 15 55 24 30 Q 28 20 35 16 Q 32 30 30 45 Q 29 60 30 76 Z"
      fill="currentColor"
      opacity="0.32"
    />
    <path
      d="M 28 80 L 28 24 L 46 24 C 57 24 57 50 46 50 L 28 50"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
    <path
      d="M 52 84 L 52 32 L 70 32 C 81 32 81 58 70 58 L 52 58"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
    <path
      d="M 80 82 Q 86 55 77 32 Q 73 24 68 20 Q 72 34 73 48 Q 74 62 73 74 Z"
      fill="currentColor"
      opacity="0.28"
    />
  </svg>
);
