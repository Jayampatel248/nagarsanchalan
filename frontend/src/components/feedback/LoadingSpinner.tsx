import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullHeight?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label = 'Loading fleet operations...',
  size = 'md',
  fullHeight = false,
}) => {
  const sizeMap = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 gap-3 ${
        fullHeight ? 'min-h-[400px]' : ''
      }`}
    >
      <Loader2 className={`${sizeMap[size]} text-brand-500 animate-spin`} />
      {label && <p className="text-xs font-semibold text-slate-500">{label}</p>}
    </div>
  );
};

