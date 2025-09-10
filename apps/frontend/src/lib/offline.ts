// IndexedDB setup for offline storage
class OfflineStorageManager {
  private dbName = 'TimeTrackerOfflineDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        reject(new Error('Failed to open IndexedDB'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Tasks store
        if (!db.objectStoreNames.contains('tasks')) {
          const tasksStore = db.createObjectStore('tasks', { keyPath: 'id' });
          tasksStore.createIndex('status', 'status', { unique: false });
          tasksStore.createIndex('userId', 'userId', { unique: false });
        }

        // Categories store
        if (!db.objectStoreNames.contains('categories')) {
          const categoriesStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoriesStore.createIndex('userId', 'userId', { unique: false });
        }

        // Time entries store
        if (!db.objectStoreNames.contains('timeEntries')) {
          const timeEntriesStore = db.createObjectStore('timeEntries', { keyPath: 'id' });
          timeEntriesStore.createIndex('taskId', 'taskId', { unique: false });
        }

        // Offline queue store (for operations to sync when back online)
        if (!db.objectStoreNames.contains('offlineQueue')) {
          const queueStore = db.createObjectStore('offlineQueue', { keyPath: 'id', autoIncrement: true });
          queueStore.createIndex('timestamp', 'timestamp', { unique: false });
          queueStore.createIndex('type', 'type', { unique: false });
        }
      };
    });
  }

  async addToOfflineQueue(operation: {
    type: 'CREATE_TASK' | 'UPDATE_TASK' | 'DELETE_TASK' | 'CREATE_TIME_ENTRY' | 'UPDATE_TIME_ENTRY';
    data: any;
    timestamp: number;
    userId: string;
  }): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineQueue'], 'readwrite');
      const store = transaction.objectStore('offlineQueue');
      
      const request = store.add(operation);
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to add to offline queue'));
    });
  }

  async getOfflineQueue(): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineQueue'], 'readonly');
      const store = transaction.objectStore('offlineQueue');
      
      const request = store.getAll();
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('Failed to get offline queue'));
    });
  }

  async clearOfflineQueue(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['offlineQueue'], 'readwrite');
      const store = transaction.objectStore('offlineQueue');
      
      const request = store.clear();
      
      request.onsuccess = () => resolve();
      request.onerror = () => reject(new Error('Failed to clear offline queue'));
    });
  }

  async storeTasks(tasks: any[]): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tasks'], 'readwrite');
      const store = transaction.objectStore('tasks');
      
      // Clear existing tasks first
      store.clear();
      
      // Add all tasks
      let completed = 0;
      tasks.forEach(task => {
        const request = store.add(task);
        request.onsuccess = () => {
          completed++;
          if (completed === tasks.length) {
            resolve();
          }
        };
        request.onerror = () => reject(new Error('Failed to store tasks'));
      });

      if (tasks.length === 0) resolve();
    });
  }

  async getTasks(userId: string): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['tasks'], 'readonly');
      const store = transaction.objectStore('tasks');
      const index = store.index('userId');
      
      const request = index.getAll(userId);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('Failed to get tasks'));
    });
  }

  async storeCategories(categories: any[]): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['categories'], 'readwrite');
      const store = transaction.objectStore('categories');
      
      // Clear existing categories first
      store.clear();
      
      // Add all categories
      let completed = 0;
      categories.forEach(category => {
        const request = store.add(category);
        request.onsuccess = () => {
          completed++;
          if (completed === categories.length) {
            resolve();
          }
        };
        request.onerror = () => reject(new Error('Failed to store categories'));
      });

      if (categories.length === 0) resolve();
    });
  }

  async getCategories(userId: string): Promise<any[]> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(['categories'], 'readonly');
      const store = transaction.objectStore('categories');
      const index = store.index('userId');
      
      const request = index.getAll(userId);
      
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('Failed to get categories'));
    });
  }
}

// Offline manager class
class OfflineManager {
  private storage: OfflineStorageManager;
  private isOnline: boolean = navigator.onLine;
  private syncInProgress: boolean = false;
  private listeners: Array<(isOnline: boolean) => void> = [];

  constructor() {
    this.storage = new OfflineStorageManager();
    this.init();
  }

  private async init() {
    try {
      await this.storage.init();
      console.log('Offline storage initialized');
    } catch (error) {
      console.error('Failed to initialize offline storage:', error);
    }

    // Listen for online/offline events
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notifyListeners();
      this.syncWhenOnline();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notifyListeners();
    });
  }

  onConnectionChange(callback: (isOnline: boolean) => void) {
    this.listeners.push(callback);
    // Call immediately with current status
    callback(this.isOnline);
  }

  removeConnectionListener(callback: (isOnline: boolean) => void) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.isOnline));
  }

  getConnectionStatus(): boolean {
    return this.isOnline;
  }

  async createTaskOffline(taskData: any, userId: string): Promise<string> {
    // Generate a temporary ID for offline tasks
    const tempId = `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const taskWithId = {
      ...taskData,
      id: tempId,
      userId,
      isOffline: true,
      createdAt: new Date().toISOString()
    };

    // Add to offline queue
    await this.storage.addToOfflineQueue({
      type: 'CREATE_TASK',
      data: taskWithId,
      timestamp: Date.now(),
      userId
    });

    return tempId;
  }

  async updateTaskOffline(taskId: string, updates: any, userId: string): Promise<void> {
    await this.storage.addToOfflineQueue({
      type: 'UPDATE_TASK',
      data: { id: taskId, ...updates },
      timestamp: Date.now(),
      userId
    });
  }

  async deleteTaskOffline(taskId: string, userId: string): Promise<void> {
    await this.storage.addToOfflineQueue({
      type: 'DELETE_TASK',
      data: { id: taskId },
      timestamp: Date.now(),
      userId
    });
  }

  async createTimeEntryOffline(entryData: any, userId: string): Promise<string> {
    const tempId = `offline_entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const entryWithId = {
      ...entryData,
      id: tempId,
      isOffline: true,
      createdAt: new Date().toISOString()
    };

    await this.storage.addToOfflineQueue({
      type: 'CREATE_TIME_ENTRY',
      data: entryWithId,
      timestamp: Date.now(),
      userId
    });

    return tempId;
  }

  async cacheData(tasks: any[], categories: any[]): Promise<void> {
    try {
      await this.storage.storeTasks(tasks);
      await this.storage.storeCategories(categories);
      console.log('Data cached for offline use');
    } catch (error) {
      console.error('Failed to cache data:', error);
    }
  }

  async getCachedTasks(userId: string): Promise<any[]> {
    try {
      return await this.storage.getTasks(userId);
    } catch (error) {
      console.error('Failed to get cached tasks:', error);
      return [];
    }
  }

  async getCachedCategories(userId: string): Promise<any[]> {
    try {
      return await this.storage.getCategories(userId);
    } catch (error) {
      console.error('Failed to get cached categories:', error);
      return [];
    }
  }

  async syncWhenOnline(): Promise<void> {
    if (!this.isOnline || this.syncInProgress) {
      return;
    }

    this.syncInProgress = true;
    console.log('Starting offline sync...');

    try {
      const queue = await this.storage.getOfflineQueue();
      
      if (queue.length === 0) {
        console.log('No offline operations to sync');
        this.syncInProgress = false;
        return;
      }

      // Sort by timestamp
      queue.sort((a, b) => a.timestamp - b.timestamp);

      // Process each operation
      for (const operation of queue) {
        try {
          await this.processQueueOperation(operation);
        } catch (error) {
          console.error('Failed to sync operation:', operation, error);
          // Continue with other operations even if one fails
        }
      }

      // Clear the queue after successful sync
      await this.storage.clearOfflineQueue();
      console.log(`Synced ${queue.length} offline operations`);

    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  private async processQueueOperation(operation: any): Promise<void> {
    const { type, data } = operation;

    // Import api dynamically to avoid circular dependencies
    const { default: api } = await import('./api');

    switch (type) {
      case 'CREATE_TASK':
        // Remove offline-specific fields
        const { id: tempId, isOffline, ...taskData } = data;
        await api.post('/tasks', taskData);
        break;

      case 'UPDATE_TASK':
        const { id: updateId, ...updateData } = data;
        // Skip if this was an offline-created task
        if (!updateId.startsWith('offline_')) {
          await api.put(`/tasks/${updateId}`, updateData);
        }
        break;

      case 'DELETE_TASK':
        const { id: deleteId } = data;
        // Skip if this was an offline-created task
        if (!deleteId.startsWith('offline_')) {
          await api.delete(`/tasks/${deleteId}`);
        }
        break;

      case 'CREATE_TIME_ENTRY':
        const { id: entryTempId, isOffline: entryOffline, ...entryData } = data;
        // Skip time entries for offline tasks
        if (!entryData.taskId.startsWith('offline_')) {
          await api.post('/tasks/time-entries', entryData);
        }
        break;

      default:
        console.warn('Unknown operation type:', type);
    }
  }

  isSyncInProgress(): boolean {
    return this.syncInProgress;
  }
}

// Create singleton instance
export const offlineManager = new OfflineManager();

// React hook for offline functionality
export function useOffline() {
  const [isOnline, setIsOnline] = React.useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = React.useState(false);

  React.useEffect(() => {
    const handleConnectionChange = (online: boolean) => {
      setIsOnline(online);
      setIsSyncing(offlineManager.isSyncInProgress());
    };

    offlineManager.onConnectionChange(handleConnectionChange);

    // Check sync status periodically
    const syncInterval = setInterval(() => {
      setIsSyncing(offlineManager.isSyncInProgress());
    }, 1000);

    return () => {
      offlineManager.removeConnectionListener(handleConnectionChange);
      clearInterval(syncInterval);
    };
  }, []);

  const createTaskOffline = (taskData: any, userId: string) => {
    return offlineManager.createTaskOffline(taskData, userId);
  };

  const getCachedData = async (userId: string) => {
    const [tasks, categories] = await Promise.all([
      offlineManager.getCachedTasks(userId),
      offlineManager.getCachedCategories(userId)
    ]);
    return { tasks, categories };
  };

  const syncNow = () => {
    if (isOnline) {
      offlineManager.syncWhenOnline();
    }
  };

  return {
    isOnline,
    isSyncing,
    createTaskOffline,
    getCachedData,
    syncNow
  };
}

// Import React at the top
import React from 'react';
