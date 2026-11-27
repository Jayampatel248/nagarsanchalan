import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark' | 'white';
  showTagline?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'dark',
  showTagline = false,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
    xl: 'w-14 h-14',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
    xl: 'text-2xl',
  };

  const isWhite = variant === 'white';

  return (
    <div className={`flex items-center gap-2.5 font-sans ${className}`}>
      {/* NagarSanchalan Municipal Crest */}
      <div
        className={`flex-shrink-0 flex items-center justify-center ${iconSizes[size]}`}
      >
        <img
          src="/logo.png"
          alt="AMC Official Emblem"
          className="w-full h-full object-contain drop-shadow-sm"
        />
      </div>

      {/* Wordmark */}
      <div className="flex flex-col">
        <div className="flex items-center tracking-tight font-black leading-none">
          <span className={`${textSizes[size]} ${isWhite ? 'text-white' : 'text-[#122c4f]'}`}>
            Nagar
          </span>
          <span className={`${textSizes[size]} text-[#e87722]`}>
            Sanchalan
          </span>
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <span
            className={`text-[10px] font-semibold tracking-wide ${
              isWhite ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            નગર સંચાલન
          </span>
          {showTagline && (
            <span
              className={`text-[9px] uppercase tracking-wider ${
                isWhite ? 'text-amber-300' : 'text-slate-500'
              }`}
            >
              • AMC Fleet OS
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
