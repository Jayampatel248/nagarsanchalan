import React from 'react';
import { LucideIcon, Layers } from 'lucide-react';
import { Button } from '../common/Button';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  partBadge?: 2 | 3;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Layers,
  title,
  description,
  partBadge,
  actionText,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl bg-white border border-slate-100 shadow-card ${className}`}
    >
      <div className="relative mb-4">
        <div className="w-16 h-16 rounded-3xl bg-blue-50 text-brand-500 flex items-center justify-center shadow-inner">
          <Icon className="w-8 h-8" />
        </div>
        {partBadge && (
          <span className="absolute -top-1 -right-2 px-2 py-0.5 rounded-full bg-brand-500 text-white text-[10px] font-bold shadow-sm">
            Part {partBadge}
          </span>
        )}
      </div>

      <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 max-w-md leading-relaxed mb-6 font-medium">
        {description}
      </p>

      {actionText && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

