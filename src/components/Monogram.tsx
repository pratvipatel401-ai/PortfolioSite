import React from 'react';

export const Monogram: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <span
    aria-hidden="true"
    className={`inline-block shrink-0 bg-current ${className}`}
    style={{
      WebkitMaskImage: "url('/images/pp-monogram.png')",
      maskImage: "url('/images/pp-monogram.png')",
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
    }}
  />
);
