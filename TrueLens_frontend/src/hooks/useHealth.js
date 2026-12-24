import { useState, useEffect, useCallback } from 'react';
import { checkHealth } from '../services/apiClient';

export function useHealth() {
  const [health, setHealth] = useState(null);
  const [status, setStatus] = useState('connecting'); // 'connected' | 'connecting' | 'unavailable'

  const refresh = useCallback(async () => {
    setStatus('connecting');
    try {
      const data = await checkHealth();
      setHealth(data);
      const isOnline = Boolean(
        data.modelLoaded === true ||
        data.status === 'ok' ||
        data.status === 'healthy' ||
        data.engineStatus === 'ONLINE' ||
        (Array.isArray(data.modelsLoaded) && data.modelsLoaded.length > 0)
      );
      setStatus(isOnline ? 'connected' : 'unavailable');
    } catch {
      setHealth(null);
      setStatus('unavailable');
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return { health, status, refresh };
}
