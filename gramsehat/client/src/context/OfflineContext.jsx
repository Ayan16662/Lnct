import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { patientAPI } from '../services/api';

const OfflineContext = createContext(null);
const OFFLINE_KEY = 'gramsehat_offline_patients';

export function OfflineProvider({ children }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const getPendingPatients = useCallback(() => {
    try {
      return JSON.parse(localStorage.getItem(OFFLINE_KEY) || '[]');
    } catch {
      return [];
    }
  }, []);

  const updatePendingCount = useCallback(() => {
    setPendingCount(getPendingPatients().length);
  }, [getPendingPatients]);

  const saveOffline = useCallback(
    (patient) => {
      const pending = getPendingPatients();
      pending.push({ ...patient, offlineId: Date.now(), savedAt: new Date().toISOString() });
      localStorage.setItem(OFFLINE_KEY, JSON.stringify(pending));
      updatePendingCount();
      toast.success('Saved offline — will sync when online');
    },
    [getPendingPatients, updatePendingCount]
  );

  const syncData = useCallback(async () => {
    const pending = getPendingPatients();
    if (pending.length === 0) return;

    setSyncing(true);
    const toastId = toast.loading(`Syncing ${pending.length} record(s)...`);

    try {
      await patientAPI.sync(pending);
      localStorage.removeItem(OFFLINE_KEY);
      updatePendingCount();
      toast.success(`Synced ${pending.length} patient(s) successfully!`, { id: toastId });
    } catch (error) {
      toast.error('Sync failed. Will retry when online.', { id: toastId });
    } finally {
      setSyncing(false);
    }
  }, [getPendingPatients, updatePendingCount]);

  useEffect(() => {
    updatePendingCount();

    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online! Syncing data...');
      syncData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error('You are offline. Data will be saved locally.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncData, updatePendingCount]);

  return (
    <OfflineContext.Provider
      value={{ isOnline, pendingCount, syncing, saveOffline, syncData }}
    >
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => useContext(OfflineContext);
