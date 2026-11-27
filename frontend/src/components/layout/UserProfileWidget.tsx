import React, { useState } from 'react';
import { MapPin, Clock, Edit3 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const UserProfileWidget: React.FC = () => {
  const { user } = useAuth();
  const [selectedDay, setSelectedDay] = useState(13);

  const days = [
    { label: 'Sun', date: 12 },
    { label: 'Mon', date: 13 },
    { label: 'Tue', date: 14 },
    { label: 'Wed', date: 15 },
    { label: 'Thu', date: 16 },
    { label: 'Fri', date: 17 },
    { label: 'Sat', date: 18 },
  ];

  const shiftSchedule = [
    { time: '08:00 AM', title: 'Morning Sanitation Shift Briefing', ward: 'Ward 1 & 2', color: 'bg-emerald-500' },
    { time: '11:30 AM', title: 'Commercial Waste Sweeping Audit', ward: 'Gamdi Road', color: 'bg-blue-500' },
    { time: '02:00 PM', title: 'AMC Central Fleet Coordination Call', ward: 'Civil Office', color: 'bg-indigo-500' },
    { time: '04:15 PM', title: 'Trenching Ground Transfer Review', ward: 'Ward 3', color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-5">
      {/* 1. My Profile Card (Inspired directly by Reference 2) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            My Profile
          </span>
          <button className="w-7 h-7 rounded-lg bg-blue-50 text-brand-600 flex items-center justify-center hover:bg-blue-100 transition-colors">
            <Edit3 className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 via-indigo-600 to-sky-400 text-white font-extrabold text-xl flex items-center justify-center shadow-md shadow-brand-500/20">
              {user?.full_name?.charAt(0) || 'O'}
            </div>
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            </span>
          </div>

          <div className="overflow-hidden">
            <h4 className="text-sm font-bold text-slate-900 truncate">
              {user?.full_name || 'Fleet Officer'}
            </h4>
            <p className="text-[11px] font-semibold text-brand-600 uppercase tracking-wide">
              {user?.role === 'admin' ? 'Chief Municipal Officer' : 'Fleet Operations Officer'}
            </p>
            <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span>Anand, Gujarat</span>
            </p>
          </div>
        </div>

        {/* Profile Quick Stats */}
        <div className="grid grid-cols-3 gap-2 pt-3.5 text-center">
          <div className="p-2 rounded-xl bg-slate-50">
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Zone</span>
            <span className="text-xs font-extrabold text-slate-800">Ward 1-5</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50">
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Shift</span>
            <span className="text-xs font-extrabold text-slate-800">Morning</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-50">
            <span className="block text-[10px] text-slate-400 font-bold uppercase">Duty</span>
            <span className="text-xs font-extrabold text-emerald-600">Active</span>
          </div>
        </div>
      </div>

      {/* 2. Calendar Selector (Matching Reference 2 "MY CALENDAR") */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Fleet Schedule
          </span>
          <span className="text-xs font-bold text-brand-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
            April 2026
          </span>
        </div>

        {/* Day Pills Bar */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {days.map((d) => {
            const isSelected = d.date === selectedDay;
            return (
              <button
                key={d.date}
                onClick={() => setSelectedDay(d.date)}
                className={`py-2 px-1 rounded-xl text-center transition-all duration-200 ${
                  isSelected
                    ? 'bg-brand-500 text-white shadow-md shadow-brand-500/30'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className={`block text-[10px] font-medium ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                  {d.label}
                </span>
                <span className="block text-xs font-extrabold mt-0.5">{d.date}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Today's Inspections & Shift Handover Timeline (Matching Reference 2 timeline) */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Today's Handover & Tasks
          </span>
          <Clock className="w-4 h-4 text-slate-400" />
        </div>

        <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
          {shiftSchedule.map((item, idx) => (
            <div key={idx} className="relative pl-6">
              <span className={`absolute left-0.5 top-1 w-3 h-3 rounded-full border-2 border-white ring-2 ring-slate-100 ${item.color}`} />
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400">{item.time}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {item.ward}
                </span>
              </div>
              <p className="text-xs font-bold text-slate-800 mt-0.5 leading-snug">
                {item.title}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
