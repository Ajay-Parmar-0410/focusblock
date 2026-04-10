export interface CustomSound {
  id: string;
  name: string;
  dataUrl: string;
  sizeBytes: number;
  createdAt: string;
}

const DB_NAME = "focusblock_sounds";
const STORE_NAME = "sounds";
const DB_VERSION = 1;
const MAX_SOUNDS = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllSounds(): Promise<CustomSound[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function addSound(sound: CustomSound): Promise<void> {
  const existing = await getAllSounds();
  if (existing.length >= MAX_SOUNDS) {
    throw new Error(`Maximum ${MAX_SOUNDS} custom sounds allowed`);
  }
  if (sound.sizeBytes > MAX_FILE_SIZE) {
    throw new Error("File size must be under 10MB");
  }

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.add(sound);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function deleteSound(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getSound(id: string): Promise<CustomSound | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export { MAX_SOUNDS, MAX_FILE_SIZE };
