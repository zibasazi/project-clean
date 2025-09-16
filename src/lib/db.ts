// src/lib/db.ts
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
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

let dbPromise: Promise<IDBPDatabase<NiazFinderDBSchema>> | null = null;

const getDb = () => {
    // This check ensures that IndexedDB is only accessed on the client side.
    if (typeof window === 'undefined') {
        // On the server, return a promise that never resolves.
        // This code path should not be hit in a way that matters,
        // as component logic should be client-side.
        return new Promise<IDBPDatabase<NiazFinderDBSchema>>(() => {});
    }

    if (!dbPromise) {
        dbPromise = openDB<NiazFinderDBSchema>(DB_NAME, DB_VERSION, {
            upgrade(db) {
                if (!db.objectStoreNames.contains(QUEUE_STORE_NAME)) {
                    db.createObjectStore(QUEUE_STORE_NAME, { keyPath: 'id' });
                }
            },
        });
    }
    return dbPromise;
};


export const offlineMessageQueue = {
  async add(message: Message): Promise<void> {
    const db = await getDb();
    await db.put(QUEUE_STORE_NAME, message);
  },
  async getAll(): Promise<Message[]> {
    const db = await getDb();
    return db.getAll(QUEUE_STORE_NAME);
  },
  async clear(): Promise<void> {
    const db = await getDb();
    await db.clear(QUEUE_STORE_NAME);
  },
};
