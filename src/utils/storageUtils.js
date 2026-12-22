// High-capacity resilient storage (IndexedDB primary + safe localStorage mirror)
// Eliminates iPhone/Safari 5MB localStorage QuotaExceededError on saves, custom photos & backups

const DB_NAME = 'EliotteMUA_Storage_v1';
const STORE_NAME = 'kv_store';

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function idbGet(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(value, key);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(key);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Loads a persisted state object from IndexedDB first, falling back cleanly to localStorage.
 */
export async function loadLargeData(key) {
  try {
    const val = await idbGet(key);
    if (val !== undefined && val !== null) {
      return val;
    }
  } catch (err) {
    console.warn('IndexedDB read fallback to localStorage:', err);
  }

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Migrate to IndexedDB silently
      idbSet(key, parsed).catch(() => {});
      return parsed;
    }
  } catch (err) {
    console.warn('localStorage read error:', err);
  }

  return null;
}

/**
 * Persists a large state object safely to IndexedDB (hundreds of MB capacity)
 * and mirrors to localStorage only if it fits without hitting quota.
 */
export async function saveLargeData(key, value) {
  let savedIdb = false;
  let savedLs = false;

  try {
    await idbSet(key, value);
    savedIdb = true;
  } catch (err) {
    console.warn('IndexedDB save failed, trying localStorage:', err);
  }

  try {
    const serialized = JSON.stringify(value);
    // Only mirror to localStorage if <= 1.8 MB so we preserve plenty of quota for auth/users/clients
    if (serialized.length <= 1_800_000) {
      localStorage.setItem(key, serialized);
      savedLs = true;
    } else if (savedIdb) {
      // Remove stale oversized mirror from localStorage so small keys never fail
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    }
  } catch (err) {
    // QuotaExceededError on localStorage is harmless when IndexedDB succeeded
    if (savedIdb) {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    } else {
      console.error('Both IndexedDB and localStorage failed:', err);
      throw err;
    }
  }

  return { ok: savedIdb || savedLs, savedIdb, savedLs };
}

/**
 * Removes a key from both IndexedDB and localStorage.
 */
export async function removeLargeData(key) {
  try {
    await idbDelete(key);
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

/**
 * Compresses a user-selected photo cleanly via canvas (max 1500px JPEG q=0.86)
 * so iPhone/DSLR uploads stay crisp (~150KB) and backups remain fast & reliable.
 */
export function compressImageFile(file, maxDim = 1500, quality = 0.86) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error leyendo archivo de imagen'));
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Formato de imagen inválido'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
