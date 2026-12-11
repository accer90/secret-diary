// IndexedDB persistence service for Dearly
// Stores only encrypted vault entries, encrypted memory metadata/images, and cryptographic profile metadata.

const DB_NAME = 'DearlyVaultDB';
const DB_VERSION = 1;

export const STORES = {
  PROFILES: 'profiles',
  ENTRIES: 'entries',
  MEMORIES: 'memories',
};

let dbPromise = null;

function isIndexedDBAvailable() {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

export function openDatabase() {
  if (!isIndexedDBAvailable()) {
    return Promise.reject(
      new Error('IndexedDB is unavailable in this browser. Dearly requires local browser storage.')
    );
  }

  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const oldVersion = event.oldVersion;

      if (oldVersion < 1) {
        if (!db.objectStoreNames.contains(STORES.PROFILES)) {
          db.createObjectStore(STORES.PROFILES, { keyPath: 'id' });
        }

        if (!db.objectStoreNames.contains(STORES.ENTRIES)) {
          const entriesStore = db.createObjectStore(STORES.ENTRIES, { keyPath: 'id' });
          entriesStore.createIndex('by_vault', 'vaultId', { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.MEMORIES)) {
          const memoriesStore = db.createObjectStore(STORES.MEMORIES, { keyPath: 'id' });
          memoriesStore.createIndex('by_vault', 'vaultId', { unique: false });
        }
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open local diary database.'));
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(new Error('Database upgrade is blocked by another open tab.'));
    };
  });

  return dbPromise;
}

function runTx(storeNames, mode, executor) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        let resultValue;
        const tx = db.transaction(storeNames, mode);

        tx.oncomplete = () => resolve(resultValue);
        tx.onerror = () => reject(tx.error || new Error('Database transaction failed.'));
        tx.onabort = () => reject(tx.error || new Error('Database transaction was aborted.'));

        try {
          const outcome = executor(tx, (val) => {
            resultValue = val;
          });
          if (outcome && typeof outcome.then === 'function') {
            outcome.catch((err) => {
              try {
                tx.abort();
              } catch {
                // ignore abort errors if tx already closed
              }
              reject(err);
            });
          }
        } catch (err) {
          try {
            tx.abort();
          } catch {
            // ignore
          }
          reject(err);
        }
      })
  );
}

function requestToPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function checkStorageStatus() {
  const idbOk = isIndexedDBAvailable();
  if (!idbOk) {
    return {
      available: false,
      usageBytes: 0,
      quotaBytes: 0,
      persisted: false,
      error: 'IndexedDB is disabled or unsupported in this browser mode.',
    };
  }

  try {
    await openDatabase();
    let usageBytes = 0;
    let quotaBytes = 0;
    let persisted = false;

    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      const estimate = await navigator.storage.estimate();
      usageBytes = estimate.usage || 0;
      quotaBytes = estimate.quota || 0;
    }
    if (navigator.storage && typeof navigator.storage.persisted === 'function') {
      persisted = await navigator.storage.persisted();
    }

    return {
      available: true,
      usageBytes,
      quotaBytes,
      persisted,
      error: null,
    };
  } catch (err) {
    return {
      available: false,
      usageBytes: 0,
      quotaBytes: 0,
      persisted: false,
      error: err.message || 'Unable to access local browser storage.',
    };
  }
}

export async function listProfiles() {
  return runTx([STORES.PROFILES], 'readonly', async (tx, setResult) => {
    const store = tx.objectStore(STORES.PROFILES);
    const all = await requestToPromise(store.getAll());
    all.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    setResult(all);
  });
}

export async function getProfile(vaultId) {
  return runTx([STORES.PROFILES], 'readonly', async (tx, setResult) => {
    const store = tx.objectStore(STORES.PROFILES);
    const profile = await requestToPromise(store.get(vaultId));
    setResult(profile || null);
  });
}

export async function saveProfile(profileRecord) {
  return runTx([STORES.PROFILES], 'readwrite', async (tx, setResult) => {
    const store = tx.objectStore(STORES.PROFILES);
    await requestToPromise(store.put(profileRecord));
    setResult(profileRecord);
  });
}

export async function listVaultEntries(vaultId) {
  return runTx([STORES.ENTRIES], 'readonly', async (tx, setResult) => {
    const store = tx.objectStore(STORES.ENTRIES);
    const index = store.index('by_vault');
    const items = await requestToPromise(index.getAll(vaultId));
    setResult(items || []);
  });
}

export async function putEncryptedEntry(entryRecord) {
  return runTx([STORES.ENTRIES], 'readwrite', async (tx, setResult) => {
    const store = tx.objectStore(STORES.ENTRIES);
    await requestToPromise(store.put(entryRecord));
    setResult(entryRecord);
  });
}

export async function deleteEncryptedEntry(entryId) {
  return runTx([STORES.ENTRIES], 'readwrite', async (tx, setResult) => {
    const store = tx.objectStore(STORES.ENTRIES);
    await requestToPromise(store.delete(entryId));
    setResult(true);
  });
}

export async function listVaultMemories(vaultId) {
  return runTx([STORES.MEMORIES], 'readonly', async (tx, setResult) => {
    const store = tx.objectStore(STORES.MEMORIES);
    const index = store.index('by_vault');
    const items = await requestToPromise(index.getAll(vaultId));
    setResult(items || []);
  });
}

export async function putEncryptedMemory(memoryRecord) {
  return runTx([STORES.MEMORIES], 'readwrite', async (tx, setResult) => {
    const store = tx.objectStore(STORES.MEMORIES);
    await requestToPromise(store.put(memoryRecord));
    setResult(memoryRecord);
  });
}

export async function deleteEncryptedMemory(memoryId) {
  return runTx([STORES.MEMORIES], 'readwrite', async (tx, setResult) => {
    const store = tx.objectStore(STORES.MEMORIES);
    await requestToPromise(store.delete(memoryId));
    setResult(true);
  });
}

export async function deleteProfileAndVaultData(vaultId) {
  return runTx(
    [STORES.PROFILES, STORES.ENTRIES, STORES.MEMORIES],
    'readwrite',
    async (tx, setResult) => {
      const profilesStore = tx.objectStore(STORES.PROFILES);
      const entriesStore = tx.objectStore(STORES.ENTRIES);
      const memoriesStore = tx.objectStore(STORES.MEMORIES);

      await requestToPromise(profilesStore.delete(vaultId));

      const entryKeys = await requestToPromise(
        entriesStore.index('by_vault').getAllKeys(vaultId)
      );
      for (const key of entryKeys) {
        await requestToPromise(entriesStore.delete(key));
      }

      const memoryKeys = await requestToPromise(
        memoriesStore.index('by_vault').getAllKeys(vaultId)
      );
      for (const key of memoryKeys) {
        await requestToPromise(memoriesStore.delete(key));
      }

      setResult(true);
    }
  );
}

export async function replaceVaultRekeyedData(updatedProfile, reencryptedEntries, reencryptedMemories) {
  return runTx(
    [STORES.PROFILES, STORES.ENTRIES, STORES.MEMORIES],
    'readwrite',
    async (tx, setResult) => {
      const profilesStore = tx.objectStore(STORES.PROFILES);
      const entriesStore = tx.objectStore(STORES.ENTRIES);
      const memoriesStore = tx.objectStore(STORES.MEMORIES);

      await requestToPromise(profilesStore.put(updatedProfile));
      for (const entry of reencryptedEntries) {
        await requestToPromise(entriesStore.put(entry));
      }
      for (const memory of reencryptedMemories) {
        await requestToPromise(memoriesStore.put(memory));
      }

      setResult(true);
    }
  );
}

export async function importVaultBundle(profileRecord, encryptedEntries, encryptedMemories) {
  return runTx(
    [STORES.PROFILES, STORES.ENTRIES, STORES.MEMORIES],
    'readwrite',
    async (tx, setResult) => {
      const profilesStore = tx.objectStore(STORES.PROFILES);
      const entriesStore = tx.objectStore(STORES.ENTRIES);
      const memoriesStore = tx.objectStore(STORES.MEMORIES);

      await requestToPromise(profilesStore.put(profileRecord));
      for (const entry of encryptedEntries) {
        await requestToPromise(entriesStore.put(entry));
      }
      for (const memory of encryptedMemories) {
        await requestToPromise(memoriesStore.put(memory));
      }

      setResult(profileRecord);
    }
  );
}
