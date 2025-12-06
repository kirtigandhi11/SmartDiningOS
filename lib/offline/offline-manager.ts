/**
 * Offline Manager - Handles offline menu caching and graceful degradation
 */

const CACHE_NAME = 'smartdiningos-menu-v1';
const RUNTIME_CACHE = 'smartdiningos-runtime-v1';

export interface OfflineCache {
  menuItems: any[];
  tables: any[];
  restaurant: any;
  timestamp: number;
}

/**
 * Register Service Worker for offline support
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    console.warn('Service Workers not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/offline-sw.js', {
      scope: '/',
    });

    console.log('[Offline] Service Worker registered:', registration.scope);

    // Check for updates
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New service worker available
            console.log('[Offline] New service worker available');
          }
        });
      }
    });

    return registration;
  } catch (error) {
    console.error('[Offline] Service Worker registration failed:', error);
    return null;
  }
}

/**
 * Check if device is online
 */
export function isOnline(): boolean {
  if (typeof window === 'undefined') return true;
  return navigator.onLine;
}

/**
 * Cache menu data for offline use
 */
export async function cacheMenuData(data: {
  menuItems?: any[];
  tables?: any[];
  restaurant?: any;
}): Promise<void> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    const cache = await caches.open(RUNTIME_CACHE);
    
    if (data.menuItems) {
      await cache.put(
        '/api/menu/items',
        new Response(JSON.stringify({ items: data.menuItems }))
      );
    }

    if (data.tables) {
      await cache.put(
        '/api/tables',
        new Response(JSON.stringify({ tables: data.tables }))
      );
    }

    // Store in IndexedDB for more reliable access
    if (typeof window !== 'undefined' && 'indexedDB' in window) {
      await storeInIndexedDB({
        menuItems: data.menuItems || [],
        tables: data.tables || [],
        restaurant: data.restaurant || null,
        timestamp: Date.now(),
      });
    }

    console.log('[Offline] Menu data cached successfully');
  } catch (error) {
    console.error('[Offline] Failed to cache menu data:', error);
  }
}

/**
 * Get cached menu data
 */
export async function getCachedMenuData(): Promise<OfflineCache | null> {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    // Try IndexedDB first
    if ('indexedDB' in window) {
      const cached = await getFromIndexedDB();
      if (cached) {
        return cached;
      }
    }

    // Fallback to Cache API
    const cache = await caches.open(RUNTIME_CACHE);
    const menuResponse = await cache.match('/api/menu/items');
    const tablesResponse = await cache.match('/api/tables');

    if (menuResponse || tablesResponse) {
      const menuData = menuResponse ? await menuResponse.json() : null;
      const tablesData = tablesResponse ? await tablesResponse.json() : null;

      return {
        menuItems: menuData?.items || [],
        tables: tablesData?.tables || [],
        restaurant: null,
        timestamp: Date.now(),
      };
    }

    return null;
  } catch (error) {
    console.error('[Offline] Failed to get cached data:', error);
    return null;
  }
}

/**
 * Store data in IndexedDB
 */
async function storeInIndexedDB(data: OfflineCache): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SmartDiningOS', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['menuCache'], 'readwrite');
      const store = transaction.objectStore('menuCache');
      store.put(data, 'current');
      resolve();
    };

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('menuCache')) {
        db.createObjectStore('menuCache');
      }
    };
  });
}

/**
 * Get data from IndexedDB
 */
async function getFromIndexedDB(): Promise<OfflineCache | null> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SmartDiningOS', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['menuCache'], 'readonly');
      const store = transaction.objectStore('menuCache');
      const getRequest = store.get('current');

      getRequest.onerror = () => reject(getRequest.error);
      getRequest.onsuccess = () => {
        resolve(getRequest.result || null);
      };
    };

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('menuCache')) {
        db.createObjectStore('menuCache');
      }
    };
  });
}

/**
 * Clear cached data
 */
export async function clearCache(): Promise<void> {
  try {
    await caches.delete(CACHE_NAME);
    await caches.delete(RUNTIME_CACHE);
    
    if ('indexedDB' in window) {
      const request = indexedDB.deleteDatabase('SmartDiningOS');
      await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(undefined);
        request.onerror = () => reject(request.error);
      });
    }

    console.log('[Offline] Cache cleared');
  } catch (error) {
    console.error('[Offline] Failed to clear cache:', error);
  }
}

/**
 * Setup offline event listeners
 */
export function setupOfflineListeners(
  onOnline?: () => void,
  onOffline?: () => void
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleOnline = () => {
    console.log('[Offline] Device is online');
    onOnline?.();
  };

  const handleOffline = () => {
    console.log('[Offline] Device is offline');
    onOffline?.();
  };

  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);

  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}

