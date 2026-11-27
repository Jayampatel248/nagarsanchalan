import React from 'react';
import { Card } from '../common/Card';
import { Send, PlusCircle, Wrench, FileSpreadsheet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const QuickActions: React.FC = () => {
  const navigate = useNavigate();

  const actions = [
    {
      label: 'Dispatch Vehicle',
      desc: 'Assign immediate driver & route',
      icon: Send,
      color: 'bg-blue-50 text-brand-600 hover:bg-brand-500 hover:text-white',
      path: '/duty-routes',
    },
    {
      label: 'Add New Vehicle',
      desc: 'Register municipal fleet unit',
      icon: PlusCircle,
      color: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white',
      path: '/vehicles',
    },
    {
      label: 'Schedule Service',
      desc: 'Book maintenance bay at depot',
      icon: Wrench,
      color: 'bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white',
      path: '/maintenance',
    },
    {
      label: 'Daily Shift Sheet',
      desc: 'Export AMC compliance report',
      icon: FileSpreadsheet,
      color: 'bg-indigo-50 text-indigo-600 hover:bg-indigo-500 hover:text-white',
      path: '/reports',
    },
  ];

  return (
    <Card
      title="Quick Fleet Actions"
      subtitle="Standard operations for Anand Municipal Corporation officers"
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.label}
              onClick={() => navigate(act.path)}
              className="p-3.5 rounded-2xl border border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50 text-left transition-all duration-200 group flex flex-col justify-between"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 mb-3 ${act.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 group-hover:text-brand-600 transition-colors">
                  {act.label}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                  {act.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};
