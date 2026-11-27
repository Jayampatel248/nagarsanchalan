import { useState, useEffect, useCallback } from 'react';
import { DashboardData, FilterPeriod } from '../types/dashboard';
import { dashboardService } from '../services/dashboardService';

export function useDashboardStats(initialPeriod: FilterPeriod = 'today') {
  const [period, setPeriod] = useState<FilterPeriod>(initialPeriod);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (selectedPeriod: FilterPeriod) => {
    setLoading(true);
    setError(null);
    try {
      const result = await dashboardService.getDashboardData(selectedPeriod);
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(period);
  }, [fetchData, period]);

  const refresh = () => fetchData(period);

  return {
    data,
    period,
    setPeriod,
    loading,
    error,
    refresh,
  };
}

