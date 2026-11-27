import React, { useState, useEffect } from 'react';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { Server, Award, RefreshCw } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [healthStatus, setHealthStatus] = useState<'checking' | 'healthy' | 'offline'>('checking');
  const [healthDetail, setHealthDetail] = useState<string>('');

  const checkApiHealth = async () => {
    setHealthStatus('checking');
    try {
      const res = await authService.checkHealth();
      setHealthStatus('healthy');
      setHealthDetail(`${res.service} is reachable and responding.`);
    } catch (e: any) {
      setHealthStatus('offline');
      setHealthDetail('Backend is offline. FastAPI must be started with uvicorn on port 8000.');
    }
  };

  useEffect(() => {
    checkApiHealth();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          System Settings & AMC Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage system parameters, inspect API connectivity, and review organization profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: User & System Settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* User Profile */}
          <Card title="Officer Account Information" subtitle="Your active session credentials">
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  defaultValue={user?.full_name || 'Fleet Officer'}
                  disabled
                />
                <Input
                  label="Official Email"
                  defaultValue={user?.email || 'officer@civictrack.amc.gov.in'}
                  disabled
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Role"
                  defaultValue={user?.role?.toUpperCase() || 'OFFICER'}
                  disabled
                />
                <Input
                  label="Department"
                  defaultValue={user?.department || 'Solid Waste Management Division'}
                  disabled
                />
              </div>
            </div>
          </Card>

          {/* AMC Municipal Parameters */}
          <Card
            title="Anand Municipal Corporation Fleet Parameters"
            subtitle="Municipal operational policies for Gujarat urban local bodies"
          >
            <div className="space-y-4 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Urban Speed Limit</span>
                  <p className="text-sm font-extrabold text-slate-800 mt-1">40 km/h</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Route Deviation Buffer</span>
                  <p className="text-sm font-extrabold text-slate-800 mt-1">500 meters</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Max Idle Time</span>
                  <p className="text-sm font-extrabold text-slate-800 mt-1">15 minutes</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Col: Backend Health & Competition Details */}
        <div className="space-y-6">
          {/* API Health Inspector */}
          <Card
            title="Backend Health Inspector"
            subtitle="GET /api/health verification"
            action={
              <button
                onClick={checkApiHealth}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
                title="Re-check API health"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            }
          >
            <div className="pt-1 space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-brand-600" />
                  <span className="text-xs font-bold text-slate-700">FastAPI Server</span>
                </div>
                {healthStatus === 'checking' && (
                  <Badge variant="warning" size="sm" dot>Checking...</Badge>
                )}
                {healthStatus === 'healthy' && (
                  <Badge variant="success" size="sm" dot>Healthy (200 OK)</Badge>
                )}
                {healthStatus === 'offline' && (
                  <Badge variant="danger" size="sm" dot>Offline / Standby</Badge>
                )}
              </div>

              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                {healthDetail}
              </p>
            </div>
          </Card>

          {/* SFIC Gujarat 2026 Badge Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] text-white shadow-lg space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-brand-500/30 flex items-center justify-center text-brand-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-200">
                  SFIC Gujarat 2026
                </h4>
                <p className="text-[11px] text-slate-400">Seva First Innovation Challenge</p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Problem Statement:</span>
                <span className="font-bold text-white">PS000169</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Team:</span>
                <span className="font-bold text-white">ATMIYA</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Body:</span>
                <span className="font-bold text-white">Anand Municipal Corp</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Phase:</span>
                <span className="font-bold text-emerald-400">Part 1 Complete</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
