import { openDB } from 'idb';

const DB_NAME = 'offline-queue-db';
const STORE_NAME = 'actions-queue';

export async function initDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('timestamp', 'timestamp');
      }
    },
  });
}

export async function addToQueue(action: { type: string; payload: any }) {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await tx.store.add({
    ...action,
    timestamp: Date.now(),
  });
  await tx.done;
}

export async function getQueue() {
  const db = await initDB();
  return db.getAllFromIndex(STORE_NAME, 'timestamp');
}

export async function removeFromQueue(id: number) {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await tx.store.delete(id);
  await tx.done;
}

export async function clearQueue() {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  await tx.store.clear();
  await tx.done;
}
