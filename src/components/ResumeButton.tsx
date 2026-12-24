import React from 'react';
import { FileDown } from 'lucide-react';

interface ResumeButtonProps {
  variant?: 'default' | 'ghost';
  onOpen: () => void;
}

export const ResumeButton: React.FC<ResumeButtonProps> = ({ variant = 'default', onOpen }) => {
  if (variant === 'ghost') {
    return (
      <button
        onClick={onOpen}
        aria-label="View or download resume"
        className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
      >
        <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
        Resume
      </button>
    );
  }

  return (
    <button
      onClick={onOpen}
      aria-label="View or download resume PDF"
      className="group inline-flex items-center gap-2 px-5 py-3 border border-border hover:border-primary/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
    >
      <FileDown className="w-3.5 h-3.5 group-hover:text-primary transition-colors" aria-hidden="true" />
      <span className="font-mono text-xs">View / Save resume (PDF)</span>
    </button>
  );
};
