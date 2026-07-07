import { useEffect, useState } from 'react';
import { getQueue, removeFromQueue } from '../lib/offlineQueue';
import { useToast } from '../components/ToastContext';

export function useOfflineSync() {
  const { showToast } = useToast();
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    async function syncQueue() {
      const queue = await getQueue();
      if (queue.length > 0) {
        showToast(`Syncing ${queue.length} offline actions...`, 'info');
        for (const action of queue) {
          try {
            // Simulate API call for sync
            console.log('Syncing action:', action);
            await new Promise((resolve) => setTimeout(resolve, 500));
            await removeFromQueue(action.id);
          } catch (error) {
            console.error('Failed to sync action:', action, error);
          }
        }
        showToast('Offline actions synchronized successfully', 'success');
      }
    }

    function handleOnline() {
      setIsOnline(true);
      syncQueue();
    }
    
    function handleOffline() {
      setIsOnline(false);
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial sync if online
    if (navigator.onLine) {
      syncQueue();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  return isOnline;
}
