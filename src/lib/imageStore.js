// 自定义壁纸存 IndexedDB（与旧版一致），不进入本地同步偏好，不随云端同步。
const DB_NAME = 'luma-images';
const STORE = 'wallpapers';
const KEY = 'custom';

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

export async function saveImage(file) {
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(file, KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export async function loadImage() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const action = tx.objectStore(STORE).get(KEY);
    tx.oncomplete = () => { db.close(); resolve(action.result || null); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}
