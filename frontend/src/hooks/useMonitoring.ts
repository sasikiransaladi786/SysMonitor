import { useState, useEffect, useCallback, useRef } from 'react';
import { request } from '../lib/api';

import type {
  Overview, Metric, Process, Service, Network, Alert
} from '../types';

export function useMonitoring() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [history, setHistory] = useState<Metric[]>([]);
  const [processes, setProcesses] = useState<Process[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [network, setNetwork] = useState<Network | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [online, setOnline] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;

    try {
      const results = await Promise.allSettled([
        request<Overview>('overview').then(setOverview),
        request<Metric[]>('history').then(setHistory),
        request<Process[]>('processes').then(setProcesses),
        request<Service[]>('services').then(setServices),
        request<Network>('network').then(setNetwork),
        request<Alert[]>('alerts').then(setAlerts),
      ]);

      setOnline(results[0].status === 'fulfilled');

      if (results[0].status === 'fulfilled') {
        setLastUpdate(new Date());
      }

      setErrors(
        results
          .filter(r => r.status === 'rejected')
          .map(r => String(r.reason))
      );
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [refresh]);

  return {
    overview, history, processes, services,
    network, alerts, online, lastUpdate,
    errors, refresh
  };
}
