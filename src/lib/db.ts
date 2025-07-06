// src/lib/db.ts
import { openDB, type DBSchema } from 'idb';
import type { Message } from './chat-types';

const DB_NAME = 'NiazFinderDB';
const DB_VERSION = 1;
const QUEUE_STORE_NAME = 'offline-messages-queue';

interface NiazFinderDBSchema extends DBSchema {
  [QUEUE_STORE_NAME]: {
    key: string;
    value: Message;
  };
}

const dbPromise = openDB<NiazFinderDBSchema>(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(QUEUE_STORE_NAME)) {
      db.createObjectStore(QUEUE_STORE_NAME, { keyPath: 'id' });
    }
  },
});

export const offlineMessageQueue = {
  async add(message: Message): Promise<void> {
    const db = await dbPromise;
    await db.put(QUEUE_STORE_NAME, message);
  },
  async getAll(): Promise<Message[]> {
    const db = await dbPromise;
    return db.getAll(QUEUE_STORE_NAME);
  },
  async clear(): Promise<void> {
    const db = await dbPromise;
    await db.clear(QUEUE_STORE_NAME);
  },
};
