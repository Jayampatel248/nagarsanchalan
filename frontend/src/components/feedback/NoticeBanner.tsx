import React from 'react';
import { Info, AlertTriangle, CheckCircle, Database } from 'lucide-react';

interface NoticeBannerProps {
  type?: 'demo' | 'info' | 'warning' | 'success';
  title?: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const NoticeBanner: React.FC<NoticeBannerProps> = ({
  type = 'info',
  title,
  message,
  actionText,
  onAction,
  className = '',
}) => {
  const configs = {
    demo: {
      bg: 'bg-amber-50/90 border-amber-200 text-amber-900',
      icon: <Database className="w-5 h-5 text-amber-600 flex-shrink-0" />,
      defaultTitle: 'Development Demo Mode Active',
    },
    info: {
      bg: 'bg-blue-50/90 border-blue-200 text-blue-900',
      icon: <Info className="w-5 h-5 text-brand-600 flex-shrink-0" />,
      defaultTitle: 'Notice',
    },
    warning: {
      bg: 'bg-rose-50/90 border-rose-200 text-rose-900',
      icon: <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />,
      defaultTitle: 'Attention',
    },
    success: {
      bg: 'bg-emerald-50/90 border-emerald-200 text-emerald-900',
      icon: <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />,
      defaultTitle: 'Success',
    },
  };

  const config = configs[type];

  return (
    <div
      className={`rounded-2xl border p-4 flex items-start gap-3.5 shadow-sm transition-all duration-200 ${config.bg} ${className}`}
    >
      <div className="pt-0.5">{config.icon}</div>
      <div className="flex-1">
        <h4 className="text-xs font-bold uppercase tracking-wider">
          {title || config.defaultTitle}
        </h4>
        <p className="text-xs mt-0.5 leading-relaxed font-medium opacity-90">
          {message}
        </p>
      </div>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="text-xs font-bold underline hover:opacity-80 flex-shrink-0 mt-0.5"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

